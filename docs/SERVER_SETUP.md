# Setup Ubuntu Live Server Bare-Metal — CloudNova

Panduan siap-eksekusi untuk PC server bare-metal (**6 Core · 12 GB RAM · 120 GB SSD · Ubuntu Live Server 24.04 LTS**), tanpa VirtualBox dan tanpa Docker.

> **Arsitektur:**
> `Ubuntu Live Server (Host)` → `LXD (Btrfs)` →
>
> 1. `hosting-server` (`2 vCPU · 4 GB RAM · 35 GB`) — OpenLiteSpeed, MariaDB, Pure-FTPd, PowerDNS, phpMyAdmin
> 2. `vps-*` (`1–2 vCPU · 2–3 GB RAM · 15–20 GB`) — Container VPS Linux (SSH NAT)
> 3. `cloudnova-api` (Binary Go, ~20 MB RAM) — berjalan sebagai `systemd` service di Host untuk mengendalikan LXD dan container.

---

## Langkah 1 — Persiapan Host Ubuntu Server & LXD (Btrfs)

Jalankan di Ubuntu Live Server (atau lewat SSH dari PC Windows):

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y btrfs-progs htop curl git ufw

# Install LXD (jika belum terpasang)
sudo snap install lxd
sudo usermod -aG lxd "$USER"
newgrp lxd
```

Inisialisasi LXD dengan **Btrfs** (copy-on-write, hemat SSD 120 GB — base image dibagi bersama semua container):

```bash
sudo lxd init
```

Jawaban yang disarankan saat wizard `lxd init`:

- Clustering: `no`
- Configure new storage pool: `yes`
- Storage backend: **`btrfs`**
- Create a new BTRFS pool: `yes`
- Size in GiB of the new loop device: **`75`** _(sisakan ~35–45 GB untuk OS host, log, dan binary Go)_
- Create a new local network bridge (`lxdbr0`): `yes`
- IPv4 address: `auto`, IPv6: `none`
- Available over the network: `no` _(backend Go mengakses langsung lewat Unix socket lokal)_

---

## Langkah 2 — Buat Container `hosting-server` (Shared Hosting)

```bash
lxc launch ubuntu:24.04 hosting-server
lxc config set hosting-server limits.cpu 2
lxc config set hosting-server limits.memory 4GB
lxc config device override hosting-server root size=35GB

# Cek IP internal container (contoh: 10.120.44.10)
lxc list
```

Pasang **Port Forwarding NAT** dari Host ke `hosting-server` (HTTP, HTTPS, FTP, DNS):

```bash
lxc config device add hosting-server http-nat proxy listen=tcp:0.0.0.0:80 connect=tcp:127.0.0.1:80
lxc config device add hosting-server https-nat proxy listen=tcp:0.0.0.0:443 connect=tcp:127.0.0.1:443
lxc config device add hosting-server ftp-nat proxy listen=tcp:0.0.0.0:21 connect=tcp:127.0.0.1:21
lxc config device add hosting-server dns-tcp-nat proxy listen=tcp:0.0.0.0:53 connect=tcp:127.0.0.1:53
lxc config device add hosting-server dns-udp-nat proxy listen=udp:0.0.0.0:53 connect=udp:127.0.0.1:53
```

---

## Langkah 3 — Install Stack di Dalam `hosting-server`

Masuk ke shell container:

```bash
lxc exec hosting-server -- bash
```

### 3.1 OpenLiteSpeed + PHP 8.2/8.3

```bash
apt update && apt install -y curl wget unzip ca-certificates lsb-release
wget -O - https://repo.litespeed.sh | bash
apt install -y openlitespeed lsphp82 lsphp82-mysql lsphp82-curl lsphp82-intl lsphp82-mbstring lsphp82-xml lsphp82-zip

# Pastikan service jalan
systemctl enable --now lsws
```

### 3.2 MariaDB Server

```bash
apt install -y mariadb-server
systemctl enable --now mariadb

# Buat akun admin internal untuk backend Go (ganti password!)
mariadb -e "CREATE USER 'cloudnova_admin'@'localhost' IDENTIFIED BY 'GANTI_PASSWORD_KUAT';"
mariadb -e "GRANT ALL PRIVILEGES ON *.* TO 'cloudnova_admin'@'localhost' WITH GRANT OPTION;"
mariadb -e "FLUSH PRIVILEGES;"
```

### 3.3 Pure-FTPd (Manage FTP User Terisolasi)

```bash
apt install -y pure-ftpd
echo "yes" > /etc/pure-ftpd/conf/ChrootEveryone
echo "yes" > /etc/pure-ftpd/conf/NoAnonymous
echo "30000 30050" > /etc/pure-ftpd/conf/PassivePortRange
ln -sf /etc/pure-ftpd/conf/PureDB /etc/pure-ftpd/auth/50pure
systemctl enable --now pure-ftpd
```

### 3.4 PowerDNS Authoritative (API Aktif untuk Panel DNS)

```bash
apt install -y pdns-server pdns-backend-sqlite3
# Aktifkan API di /etc/powerdns/pdns.conf:
#   api=yes
#   api-key=GANTI_PDNS_API_KEY
#   webserver=yes
#   webserver-address=0.0.0.0
#   webserver-port=8081
#   webserver-allow-from=127.0.0.1,10.0.0.0/8
systemctl enable --now pdns
```

### 3.5 Direktori Root User Shared Hosting

```bash
mkdir -p /users
chmod 755 /users
exit
```

---

## Langkah 4 — Uji Buat 1 Container VPS (`vps-test`) + SSH NAT

```bash
lxc launch ubuntu:22.04 vps-test
lxc config set vps-test limits.cpu 1
lxc config set vps-test limits.memory 2GB
lxc config device override vps-test root size=15GB
lxc config device add vps-test ssh-nat proxy listen=tcp:0.0.0.0:2201 connect=tcp:127.0.0.1:22

# Buat user sudo + aktifkan login SSH password
lxc exec vps-test -- bash -c '
  adduser --gecos "" --disabled-password user_test
  echo "user_test:GantiPass123!" | chpasswd
  usermod -aG sudo user_test
  sed -i "s/^#*PasswordAuthentication.*/PasswordAuthentication yes/" /etc/ssh/sshd_config
  if [ -f /etc/ssh/sshd_config.d/60-cloudimg-settings.conf ]; then
    sed -i "s/^PasswordAuthentication.*/PasswordAuthentication yes/" /etc/ssh/sshd_config.d/60-cloudimg-settings.conf
  fi
  systemctl restart ssh
'
```

Uji dari PC Windows:

```powershell
ssh user_test@<IP_SERVER_UBUNTU> -p 2201
```

---

## Langkah 5 — Firewall Host (`ufw`)

```bash
sudo ufw allow 22/tcp            # SSH Host Ubuntu
sudo ufw allow 80,443/tcp        # OpenLiteSpeed / Cloudflare NAT
sudo ufw allow 21/tcp            # Pure-FTPd control
sudo ufw allow 30000:30050/tcp   # Pure-FTPd passive
sudo ufw allow 53                # PowerDNS
sudo ufw allow 2201:2250/tcp     # Pool port SSH NAT untuk VPS LXD
sudo ufw allow 8080/tcp          # CloudNova Backend Go API (atau balikkan lewat reverse proxy)
sudo ufw enable
```

---

## Langkah 6 — Deploy Backend Go CloudNova sebagai `systemd` Service

Build di Ubuntu Server (atau cross-compile dari Windows dengan `GOOS=linux GOARCH=amd64 go build -o cloudnova-api ./cmd/server`):

```bash
cd /opt/cloudnova/backend
go build -o cloudnova-api ./cmd/server
cp .env.example .env
# Edit .env: set CLOUDNOVA_DRIVER=lxd, JWT_SECRET, ADMIN_PASSWORD, dan CORS_ORIGIN
```

Buat `/etc/systemd/system/cloudnova-api.service`:

```ini
[Unit]
Description=CloudNova Go Backend API (LXD & Hosting Orchestrator)
After=network.target snap.lxd.daemon.service

[Service]
Type=simple
WorkingDirectory=/opt/cloudnova/backend
EnvironmentFile=/opt/cloudnova/backend/.env
ExecStart=/opt/cloudnova/backend/cloudnova-api
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

Aktifkan service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now cloudnova-api
sudo systemctl status cloudnova-api
```

Tes kesehatan API:

```bash
curl http://localhost:8080/api/health
```

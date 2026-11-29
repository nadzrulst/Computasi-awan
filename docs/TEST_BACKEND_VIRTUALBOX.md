# Panduan Testing Backend Go & LXD di VirtualBox Windows (Sebelum Dual-Boot)

Panduan simulasi penuh **Ubuntu Server + LXD + CloudNova Backend Go** di VirtualBox Windows sebelum menyentuh partisi dual-boot fisik.

Dirancang khusus untuk spesifikasi host Windows kamu: **8 GB RAM · 8 Core / 16 Thread · 300 GB SSD kosong**.

---

## 1. Spesifikasi Minimum VM VirtualBox (Aman untuk Host 8 GB RAM)

> [!WARNING]
> **Jangan beri VM lebih dari 4 GB RAM** saat host Windows kamu 8 GB — sisakan minimal 4 GB untuk Windows + browser + `npm run dev` agar tidak lag atau crash.

| Pengaturan VirtualBox  | Nilai Disarankan                             | Catatan                                                              |
| :--------------------- | :------------------------------------------- | :------------------------------------------------------------------- |
| **OS Type / Version**  | Linux / Ubuntu (64-bit)                      | ISO Ubuntu Live Server 24.04 LTS                                     |
| **Base Memory (RAM)**  | **`3072 MB` (3 GB)** _(maks. `4096 MB`)_     | Cukup untuk Ubuntu CLI + LXD + `hosting-server` + 2 VPS tes + Go API |
| **Processors (CPU)**   | **`4 vCPU`**                                 | Aman di host 8c/16t; aktifkan _PAE/NX_                               |
| **Virtual Hard Disk**  | **`40 GB` — VDI (Dynamically Allocated)**    | Hanya makan ~3–6 GB nyata di SSD 300 GB                              |
| **Display → Graphics** | **`VBoxSVGA`**, Video Memory `16 MB`, 3D OFF | Menghilangkan pesan `vmwgfx unsupported hypervisor`                  |
| **Audio & USB**        | Nonaktifkan (_Disable_)                      | Menghemat RAM & overhead VM                                          |
| **Install Mode**       | Centang **Skip Unattended Installation**     | Agar bisa centang **Install OpenSSH Server** manual                  |

---

## 2. Konfigurasi Network VirtualBox (NAT + Port Forwarding)

Di **Settings → Network → Adapter 1**:

- **Enable Network Adapter**: Centang
- **Attached to**: **`NAT`** _(VM otomatis punya internet tanpa ubah setting router)_
- Klik **Advanced → Port Forwarding**, lalu masukkan 6 rule berikut:

| Name        | Protocol | Host IP     | Host Port | Guest IP   | Guest Port | Fungsi                                                     |
| :---------- | :------- | :---------- | :-------- | :--------- | :--------- | :--------------------------------------------------------- |
| `ssh-host`  | TCP      | `127.0.0.1` | `2222`    | _(kosong)_ | `22`       | Remote SSH ke VM Ubuntu dari Windows                       |
| `api-go`    | TCP      | `127.0.0.1` | `8080`    | _(kosong)_ | `8080`     | **CloudNova Backend Go API** (`http://localhost:8080/api`) |
| `web-http`  | TCP      | `127.0.0.1` | `8088`    | _(kosong)_ | `80`       | Tes web OpenLiteSpeed (`http://localhost:8088`)            |
| `ftp-ctrl`  | TCP      | `127.0.0.1` | `2121`    | _(kosong)_ | `21`       | Tes Pure-FTPd                                              |
| `vps-ssh-1` | TCP      | `127.0.0.1` | `2201`    | _(kosong)_ | `2201`     | Tes SSH ke container VPS #1 (dibuat oleh Backend Go)       |
| `vps-ssh-2` | TCP      | `127.0.0.1` | `2202`    | _(kosong)_ | `2202`     | Tes SSH ke container VPS #2                                |

_(Tips: jika butuh banyak port sekaligus tanpa mengetik satu per satu di Port Forwarding, alternatifnya ganti Adapter 1 ke **Bridged Adapter** agar VM dapat IP LAN langsung seperti `192.168.1.x` — tapi untuk laptop yang sering pindah WiFi, **NAT + Port Forwarding** di atas paling stabil.)_

---

## 3. Instalasi Ubuntu Server di VM & Snapshot Awal

1. Start VM → install **Ubuntu Live Server 24.04 LTS** pakai **`Use an entire disk`** _(aman, ini cuma disk virtual 40 GB)_.
2. **Server name**: `ubuntu-server-01`, buat user misal `adminserver`.
3. **WAJIB centang `Install OpenSSH server`** saat instalasi.
4. Selesai install → Reboot → login sekali untuk memastikan lancar → lalu di VirtualBox klik menu **Machine → Take Snapshot…** (beri nama `01-fresh-ubuntu`).
   _(Kalau konfigurasi LXD/server nanti ada yang salah, kamu tinggal **Restore Snapshot** dalam 5 detik!)_

Remote dari PowerShell Windows:

```powershell
ssh adminserver@127.0.0.1 -p 2222
```

---

## 4. Setup LXD Ringan & `hosting-server` di Dalam VM

Karena RAM VM hanya 3–4 GB dan disk 40 GB, pakai ukuran pool & limit yang hemat:

```bash
sudo apt update && sudo apt install -y btrfs-progs curl git htop
sudo snap install lxd
sudo snap install go --classic
sudo usermod -aG lxd "$USER"
newgrp lxd

# Init LXD dengan Btrfs 25 GiB (hemat ruang di VDI 40 GB)
sudo lxd init
# Jawab: storage backend = btrfs, create new pool = yes, size = 25 GiB, IPv6 = none
```

Buat container `hosting-server` versi hemat untuk testing:

```bash
lxc launch ubuntu:26.04 hosting-server
lxc config set hosting-server limits.cpu 2
lxc config set hosting-server limits.memory 1500MB
lxc config device override hosting-server root size=12GB

# Forward port 80 & 21 dari VM ke container hosting-server
lxc config device add hosting-server http-nat proxy listen=tcp:0.0.0.0:80 connect=tcp:127.0.0.1:80
lxc config device add hosting-server ftp-nat proxy listen=tcp:0.0.0.0:21 connect=tcp:127.0.0.1:21

# Install OpenLiteSpeed + MariaDB + Pure-FTPd di dalam hosting-server
lxc exec hosting-server -- bash -c '
  apt update && apt install -y curl wget mariadb-server pure-ftpd
  wget -O - https://repo.litespeed.sh | bash
  apt install -y openlitespeed lsphp82 lsphp82-mysql
  mkdir -p /users && chmod 755 /users
  systemctl enable --now lsws mariadb pure-ftpd
'
```

_(Disarankan ambil Snapshot kedua `02-lxd-ready` di VirtualBox setelah tahap ini.)_

---

## 5. Kirim & Jalankan Backend Go CloudNova di VM

### Opsi A — Salin folder `backend/` dari Windows lewat `scp` (paling cepat)

Jalankan di PowerShell Windows dari folder project `frontend`:

```powershell
scp -P 2222 -r .\backend adminserver@127.0.0.1:~/cloudnova-backend
```

### Opsi B — Clone langsung dari GitHub repo kamu di dalam VM

```bash
git clone https://github.com/nadzrulst/Computasi-awan.git
cd Computasi-awan/backend
```

### Jalankan Unit Test & Server Go Mode `lxd`

Di dalam SSH VM Ubuntu:

```bash
cd ~/cloudnova-backend   # atau cd ~/Computasi-awan/backend
cp .env.example .env
```

Edit `.env` agar mode nyata **LXD** aktif (`nano .env`):

```env
PORT=8080
CLOUDNOVA_DRIVER=lxd
JWT_SECRET=rahasia-testing-virtualbox-minimal-32-karakter
ADMIN_EMAIL=admin@cloudnova.id
ADMIN_PASSWORD=AdminCloudNova2026!
CORS_ORIGIN=http://localhost:3000
HOSTING_CONTAINER=hosting-server
PUBLIC_NAT_IP=127.0.0.1
DATA_FILE=data/state.json
```

Jalankan unit test dulu, lalu jalankan server:

```bash
go test -v ./...
go run ./cmd/server
```

Output sukses:
`CloudNova Go API berjalan di :8080 (driver=lxd, cors=http://localhost:3000)`

---

## 6. Pengujian End-to-End dari Windows (Backend Go → LXD Nyata!)

Buka **PowerShell baru di Windows** dan jalankan tes berurutan ini:

### 6.1 Cek Health API

```powershell
Invoke-RestMethod http://localhost:8080/api/health
```

Harus mengembalikan `status: ok` dan `driver: lxd`.

### 6.2 Login Admin & Ambil Token JWT

```powershell
$login = Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/auth/login `
  -ContentType "application/json" `
  -Body '{"email":"admin@cloudnova.id","password":"AdminCloudNova2026!"}'
$token = $login.token
$headers = @{ Authorization = "Bearer $token" }
```

### 6.3 Tes Buat Container VPS LXD Nyata Lewat API Go!

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/admin/vps-instances `
  -Headers $headers -ContentType "application/json" `
  -Body '{
    "containerName": "vps-test01",
    "osImage": "Ubuntu 22.04 LTS",
    "customerName": "Budi Test",
    "customerEmail": "budi@example.com",
    "customerWhatsapp": "081398765402",
    "vcpuLimit": 1,
    "ramGbLimit": 1,
    "diskGbLimit": 5,
    "natPort": 2201,
    "username": "user_budi",
    "password": "TestPassword123!",
    "periodMonths": 1
  }'
```

### 6.4 Buktikan Container Benar-Benar Hidup & Bisa Di-SSH dari Windows!

```powershell
# 1. Langsung login SSH ke container vps-test01 yang baru dibuat Backend Go!
ssh user_budi@127.0.0.1 -p 2201
# Masukkan password: TestPassword123!
```

Di dalam SSH container `vps-test01`, jalankan `lscpu` dan `free -h` — kamu akan melihat limit `1 vCPU` dan `1 GB RAM` langsung berlaku.

### 6.5 Tes Provision Shared Hosting Lewat API Go

```powershell
# Catat order WA (lunas -> siap provision)
$order = Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/admin/hosting-orders `
  -Headers $headers -ContentType "application/json" `
  -Body '{
    "customerName": "Siti Test",
    "customerEmail": "siti@example.com",
    "customerWhatsapp": "081234567801",
    "domain": "tokositi.my.id",
    "packageName": "Bisnis",
    "periodMonths": 1,
    "total": 35000,
    "isPaid": true
  }'

# Jalankan Provision (buat user Linux, /users/cn_369522/public_html, database MariaDB)
Invoke-RestMethod -Method Post -Uri "http://localhost:8080/api/admin/hosting-orders/$($order.id)/provision" `
  -Headers $headers -ContentType "application/json" `
  -Body '{"panelUsername":"cn_369522","panelPassword":"HostPass123!","clientAreaPassword":"ClientPass123!"}'
```

Verifikasi di VM Ubuntu:

```bash
lxc exec hosting-server -- ls -la /users/cn_369522/public_html
lxc exec hosting-server -- mariadb -e "SHOW DATABASES LIKE 'cn_369522%';"
```

---

## 7. Sambungkan ke Frontend Next.js di Windows

Di folder `frontend/` Windows:

1. Salin `.env.example` → `.env.local`
2. Pastikan isi `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8080/api
   AUTH_GUARD_ENABLED=false
   ```
3. Jalankan `npm run dev` — frontend Next.js di `http://localhost:3000` kini bisa berkomunikasi langsung dengan Backend Go di VM VirtualBox lewat `http://localhost:8080/api`!

Jika semua tes di VirtualBox ini sudah berjalan mulus, kamu siap pindah ke PC fisik mengikuti [docs/PERSIAPAN_UBUNTU_LIVE_SERVER.md](./PERSIAPAN_UBUNTU_LIVE_SERVER.md) dan [docs/SERVER_SETUP.md](./SERVER_SETUP.md).

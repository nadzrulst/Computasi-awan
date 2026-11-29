# API Contract — CloudNova Frontend ↔ Backend Go

Sumber tipe TypeScript: [`src/types/index.ts`](../src/types/index.ts).
Client HTTP tunggal: [`src/lib/api.ts`](../src/lib/api.ts) (`NEXT_PUBLIC_API_URL`).

## 1. Autentikasi, Cookie & Auth Guard (`src/middleware.ts`)

| Endpoint             | Method | Fungsi                                                                                                     |
| :------------------- | :----- | :--------------------------------------------------------------------------------------------------------- |
| `/api/auth/login`    | `POST` | Login 1 pintu (`admin` / `client`), set cookie `cn_token` (HttpOnly JWT) + `cn_role` (`admin` \| `client`) |
| `/api/auth/register` | `POST` | Daftar akun pelanggan baru                                                                                 |
| `/api/auth/logout`   | `POST` | Hapus cookie sesi                                                                                          |
| `/api/auth/me`       | `GET`  | Profil user login saat ini (`User`)                                                                        |
| `/api/panel/sso`     | `POST` | Terbitkan one-time ticket `?sst=...` dari Client Area → ditukar jadi cookie `cn_panel_token` di `/panel`   |

- Aktifkan guard di frontend via `.env.local`: `AUTH_GUARD_ENABLED=true`.
- Saat `AUTH_GUARD_ENABLED=false` (default demo UI), semua route dapat diakses tanpa backend.

---

## 2. Admin — Pesanan Hosting (WA) & Akun Hosting

| Endpoint                                  | Method        | Aksi di Ubuntu Server (`hosting-server`)                                                                                                           |
| :---------------------------------------- | :------------ | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/admin/hosting-orders`               | `GET`, `POST` | List & catat pesanan masuk dari WhatsApp (`AdminHostingOrder`)                                                                                     |
| `/api/admin/hosting-orders/:id/verify-wa` | `POST`        | Tandai bukti transfer WA valid (`waiting_provision`)                                                                                               |
| `/api/admin/hosting-orders/:id/provision` | `POST`        | Provision otomatis: `/users/<user>/public_html` → MariaDB DB/User → `pure-pw useradd` → vhost OpenLiteSpeed → PowerDNS zone + Cloudflare NAT → SSL |
| `/api/admin/hosting-orders/:id/cancel`    | `POST`        | Batalkan pesanan + simpan alasan                                                                                                                   |
| `/api/admin/hosting`                      | `GET`, `POST` | Kelola akun Shared Hosting aktif (`AdminHostingAccount`)                                                                                           |
| `/api/admin/hosting/:id/extend`           | `POST`        | Perpanjang masa aktif                                                                                                                              |
| `/api/admin/hosting/:id/suspend`          | `POST`        | Nonaktifkan vhost & FTP                                                                                                                            |

---

## 3. Admin — Instance VPS (LXD) & IP Pool NAT

| Endpoint                                      | Method            | Aksi di Ubuntu Server Host (LXD API / `lxc`)                                                                       |
| :-------------------------------------------- | :---------------- | :----------------------------------------------------------------------------------------------------------------- |
| `/api/admin/vps-instances`                    | `GET`, `POST`     | `lxc list` / `lxc launch` + `limits.cpu` + `limits.memory` + `root size` + `proxy` NAT port + `adduser`/`chpasswd` |
| `/api/admin/vps-instances/:id/power`          | `POST`            | `lxc start <name>` atau `lxc stop <name>`                                                                          |
| `/api/admin/vps-instances/:id/restart`        | `POST`            | `lxc restart <name>`                                                                                               |
| `/api/admin/vps-instances/:id/extend`         | `POST`            | Perpanjang jatuh tempo + unsuspend bila diminta                                                                    |
| `/api/admin/vps-instances/:id/suspend`        | `POST`            | `lxc stop <name>` + kunci status                                                                                   |
| `/api/admin/vps-instances/:id/unsuspend`      | `POST`            | `lxc start <name>` + buka status                                                                                   |
| `/api/admin/vps-instances/:id/reset-password` | `POST`            | `lxc exec <name> -- chpasswd`                                                                                      |
| `/api/admin/vps-instances/:id`                | `DELETE`          | `lxc delete --force <name>` + bebaskan port NAT                                                                    |
| `/api/admin/ip-pool`                          | `GET`             | Daftar slot port NAT (`AdminIpPortPoolEntry`)                                                                      |
| `/api/admin/ip-pool/batch`                    | `POST`            | Tambah rentang port NAT                                                                                            |
| `/api/admin/ip-pool/:id`                      | `PATCH`, `DELETE` | Tandai bermasalah / hapus slot                                                                                     |
| `/api/admin/ip-pool/:id/release`              | `POST`            | Bebaskan port kembali ke `available`                                                                               |

---

## 4. Admin — Monitoring Server, Service & Pengaturan

| Endpoint                                  | Method            | Aksi di Ubuntu Server                                                                                           |
| :---------------------------------------- | :---------------- | :-------------------------------------------------------------------------------------------------------------- |
| `/api/admin/servers/telemetry`            | `GET`             | Baca CPU, RAM (`/proc/meminfo`), Disk (`statfs`), uptime host & status container LXD (`AdminServerMonitorData`) |
| `/api/admin/servers/services/:id/restart` | `POST`            | Restart `openlitespeed` / `mariadb` / `pure-ftpd` / `pdns` / `lxd`                                              |
| `/api/admin/servers/cloudflare-sync`      | `POST`            | Sinkronisasi IP publik NAT ke Cloudflare DNS API                                                                |
| `/api/admin/servers/maintenance`          | `PATCH`           | Toggle mode maintenance host                                                                                    |
| `/api/admin/servers/nat-rules`            | `POST`            | Tambah rule `lxc config device add ... proxy`                                                                   |
| `/api/admin/servers/nat-rules/:id`        | `PATCH`, `DELETE` | Toggle / hapus rule NAT                                                                                         |
| `/api/admin/settings`                     | `GET`, `PUT`      | Simpan konfigurasi WA, rekening bank, `ns1`/`ns2`, PowerDNS/Cloudflare API, template WA (`AdminSystemSettings`) |

---

## 5. Client Area (`/client/*`)

| Endpoint                              | Method         | Fungsi                                                     |
| :------------------------------------ | :------------- | :--------------------------------------------------------- |
| `/api/client/profile`                 | `GET`, `PATCH` | Data profil, nomor WA, alamat faktur (`ClientProfileData`) |
| `/api/client/profile/change-password` | `POST`         | Ganti password awal dari WA                                |
| `/api/client/profile/2fa`             | `PATCH`        | Aktifkan/matikan 2FA                                       |
| `/api/client/profile/notifications`   | `PATCH`        | Toggle pengingat jatuh tempo WA                            |
| `/api/client/profile/sessions/:id`    | `DELETE`       | Keluarkan sesi perangkat lain                              |
| `/api/client/vps/:id/power`           | `POST`         | Start / Stop container LXD milik client                    |
| `/api/client/vps/:id/restart`         | `POST`         | Restart container LXD milik client                         |
| `/api/client/invoices`                | `GET`          | Daftar & detail tagihan (`ClientInvoiceDetail`)            |

---

## 6. CloudNova Panel (`/panel/*`)

| Endpoint                                              | Method               | Aksi di `hosting-server`                                                 |
| :---------------------------------------------------- | :------------------- | :----------------------------------------------------------------------- |
| `/api/panel/databases`                                | `GET`, `POST`        | List & `CREATE DATABASE <prefix>_<name>` di MariaDB (`PanelMariaDbData`) |
| `/api/panel/databases/:name`                          | `DELETE`             | `DROP DATABASE` (wajib cek kepemilikan prefix akun)                      |
| `/api/panel/databases/users`                          | `POST`               | `CREATE USER` + `GRANT` privileges + `FLUSH PRIVILEGES`                  |
| `/api/panel/databases/users/:username/reset-password` | `POST`               | `ALTER USER ... IDENTIFIED BY`                                           |
| `/api/panel/databases/users/:username`                | `DELETE`             | `DROP USER`                                                              |
| `/api/panel/dns/:domain/records`                      | `GET`, `POST`, `PUT` | Kelola record di PowerDNS API + sync Cloudflare (`PanelDnsZone`)         |
| `/api/panel/dns/:domain/records/:id`                  | `DELETE`             | Hapus record DNS                                                         |
| `/api/panel/dns/:domain/sync`                         | `POST`               | Paksa sync zona PowerDNS ↔ Cloudflare                                    |
| `/api/panel/cron`                                     | `GET`, `POST`        | List & tambah entry crontab user Linux (`PanelCronJob`)                  |
| `/api/panel/cron/:id`                                 | `PATCH`, `DELETE`    | Toggle / hapus cron job                                                  |
| `/api/panel/cron/:id/run`                             | `POST`               | Eksekusi manual perintah cron di sandbox user                            |

---

## 7. Format Error Standar

```json
{
  "message": "Pesan error singkat dalam Bahasa Indonesia"
}
```

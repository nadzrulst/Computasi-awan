# Persiapan & Instalasi Dual-Boot Ubuntu Live Server (Partisi 120 GB dari Disk C:)

Panduan lengkap langkah demi langkah untuk:

1. Memotong **120 GB** dari Disk `C:` Windows (yang saat ini tersisa 130 GB).
2. Menginstal **Ubuntu Live Server** dari flashdisk Rufus ke partisi 120 GB tersebut **tanpa menghapus Windows**.
3. Mengembalikan **120 GB** tersebut ke Disk `C:` Windows lagi (beserta pembersihan GRUB) kapan pun tidak lagi dipakai.

> [!WARNING]
> **Perhatian soal sisa ruang Disk `C:`!**
> Jika Disk `C:` saat ini tersisa **130 GB** lalu kamu potong **120 GB**, sisa ruang kosong di Windows hanya tinggal **~10 GB**. Windows 10/11 dengan ruang bebas < 15–20 GB bisa melambat atau gagal Windows Update.
>
> - Jika tetap ingin **120 GB** (`122880 MB`), pastikan tidak menaruh file besar baru di Windows.
> - Alternatif lebih aman: ambil **100 GB (`102400 MB`)** agar Windows masih lega 30 GB (dan untuk LXD Btrfs CloudNova, 100 GB tetap sangat cukup).

---

## Bagian 1 — Persiapan Wajib di Windows (Sebelum Membagi Partisi)

Jangan lewatkan 4 hal ini agar Windows tidak terkunci atau rusak saat dual-boot:

1. **Backup data penting** (dokumen/project ke flashdisk lain atau cloud).
2. **Cek & matikan BitLocker / Device Encryption** (jika aktif):
   - Buka **Settings → Privacy & security → Device encryption** (atau cari _Manage BitLocker_).
   - Jika aktif, matikan (_Turn off_) dan tunggu dekripsi selesai. Jika dibiarkan aktif, Windows bisa meminta _BitLocker Recovery Key_ saat boot dual-boot.
3. **Matikan Fast Startup Windows**:
   - Buka **Control Panel → Power Options → Choose what the power buttons do**.
   - Klik **Change settings that are currently unavailable** → hilangkan centang **Turn on fast startup (recommended)** → **Save changes**.
4. **Pastikan mode boot Windows adalah UEFI (GPT)**:
   - Tekan `Win + R` → ketik `msinfo32` → Enter → cek baris **BIOS Mode** (umumnya **UEFI**).
   - Pastikan saat membuat flashdisk di Rufus tadi, Partition scheme adalah **GPT** dan Target system adalah **UEFI (non CSM)** agar cocok dengan Windows.

---

## Bagian 2 — Membagi Partisi 120 GB dari Disk `C:`

1. Tekan **`Win + X`** → pilih **Disk Management** (atau `Win + R` → ketik `diskmgmt.msc` → Enter).
2. Klik kanan pada partisi **Local Disk (C:)** → pilih **Shrink Volume…** _(tunggu beberapa detik saat Windows menghitung batas shrink)_.
3. Pada kolom **Enter the amount of space to shrink in MB**, masukkan:
   - **`122880`** untuk **120 GB** (`120 × 1024 MB`), atau
   - **`102400`** jika memilih opsi lebih aman **100 GB**.
4. Klik **Shrink**.
5. Akan muncul blok berwarna hitam bertuliskan **`Unallocated`** (~120 GB) tepat di sebelah kanan `C:`.
   - **PENTING:** **JANGAN** klik _New Simple Volume_ dan **JANGAN** diformat. Biarkan tetap berstatus **Unallocated**.

> [!TIP]
> **Jika angka maksimal shrink Windows lebih kecil dari 120 GB** (padahal ruang kosong 130 GB):
> Penyebabnya file sistem tak bisa dipindah (_hiberfil.sys_ / _pagefile.sys_). Buka **PowerShell (Run as Administrator)** lalu jalankan `powercfg -h off` untuk mematikan file hibernasi sementara, restart Windows, lalu ulangi Shrink Volume.

---

## Bagian 3 — Boot dari Flashdisk Rufus & Instalasi Ubuntu Live Server

### 3.1 Masuk Boot Menu dari Flashdisk

1. Colokkan flashdisk Ubuntu Live Server.
2. Restart PC/laptop dan tekan tombol **Boot Menu** berulang kali saat logo merek muncul (umumnya `F12`, `F8`, `F2`, `Esc`, atau `F11` tergantung merek).
3. Pilih flashdisk yang berawalan **`UEFI: <Nama Flashdisk>`** → tekan **Enter**.
4. Pilih **`Try or Install Ubuntu Server`** → **Enter**.

### 3.2 Konfigurasi Awal Installer (Subiquity)

- **Language**: `English`
- **Installer update**: pilih `Continue without updating` (lebih cepat) atau `Update to the new installer` (jika ada internet).
- **Keyboard layout**: `English (US)` → **Done**.
- **Choose type of install**: **`Ubuntu Server`** → **Done**.
- **Network connections**: sambungkan kabel LAN (paling disarankan untuk server) atau konfigurasi WiFi → pastikan mendapat IP → **Done**.
- **Configure proxy**: kosongkan → **Done**.
- **Configure Ubuntu archive mirror**: biarkan default → **Done**.

### 3.3 TAHAP PALING KRITIS — Partisi di Ruang 120 GB (`Custom storage layout`)

> [!CAUTION]
> **JANGAN PERNAH** memilih **`Use an entire disk`** — pilihan tersebut akan **menghapus seluruh Windows dan semua data di Disk `C:`**!

1. Di layar **Guided storage configuration**, pilih **`Custom storage layout`** (tekan tombol panah bawah lalu `Space`), lalu pilih **Done**.
2. Di layar **Storage configuration**, perhatikan daftar partisi pada disk utama kamu:
   - **Partisi NTFS besar (`C:`)**, **MSR**, dan **Windows Recovery** → **JANGAN DISENTUH / JANGAN DIEDIT**.
   - **Partisi `EFI System Partition`** (~100–500 MB, format `fat32`) → arahkan kursor ke partisi ini, tekan **Enter**, lalu pilih **`Use As Boot Device`**.
     - Pastikan statusnya ter-mount di `/boot/efi` dan **TIDAK bertanda format/reformat** (file boot Windows tetap aman, GRUB hanya menambah folder `/EFI/ubuntu`).
   - **Baris `free space` (~120 GB)** → arahkan kursor ke sini, tekan **Enter**, lalu pilih **`Add GPT Partition`**.
3. Isi pengaturan partisi baru di ruang 120 GB:
   - **Size**: kosongkan _(otomatis memakai seluruh ruang free space ~120 GB)_.
   - **Format**: **`ext4`**
   - **Mount**: **`/`**
   - _(Tidak perlu membuat partisi swap terpisah — Ubuntu Server 24.04 otomatis membuat `swap.img` sehingga jauh lebih mudah saat ingin menghapus/mengembalikan partisi nanti.)_
   - Pilih **Create**.
4. **Cek Ulang File System Summary** sebelum lanjut:
   - Pastikan HANYA partisi `/` (`ext4`, ~120 GB) yang berstatus _new/formatted_.
   - Pastikan `/boot/efi` tetap `fat32` **tanpa** format ulang.
   - Pastikan semua partisi NTFS Windows tetap utuh.
5. Pilih **Done** → pilih **Continue** pada dialog konfirmasi penulisan disk.

### 3.4 Akun, SSH & Penyelesaian

1. **Profile configuration**:
   - Your name: isi nama kamu
   - Your server's name: **`ubuntu-server-01`**
   - Pick a username: misal `adminserver`
   - Choose a password: buat password kuat
2. **Upgrade to Ubuntu Pro**: pilih `Skip for now` → **Continue**.
3. **SSH configuration**:
   - ✅ **WAJIB centang `Install OpenSSH server`** (tekan `Space`) agar kamu bisa mengendalikan server dari PC lain lewat SSH!
   - Pilih **Done**.
4. **Featured Server Snaps**: kosongkan dulu → **Done** _(LXD & stack server akan dipasang bersih mengikuti [docs/SERVER_SETUP.md](./SERVER_SETUP.md))_.
5. Tunggu hingga proses instalasi & update keamanan selesai → pilih **`Reboot Now`**.
6. Saat layar meminta melepas media instalasi (_Please remove the installation medium, then press ENTER_), **cabut flashdisk** lalu tekan **Enter**.

### 3.5 Hasil Setelah Restart (Menu Dual-Boot GRUB)

Saat PC menyala, akan muncul menu **GRUB**:

- Pilih **`Ubuntu`** → masuk ke **Ubuntu Live Server** (layar login teks/CLI).
- Pilih **`Windows Boot Manager`** → masuk ke **Windows** seperti biasa.

Cek cepat setelah login di Ubuntu Live Server:

```bash
lsblk          # memastikan partisi / (~120G) terpasang rapi
ip a           # melihat alamat IP lokal Ubuntu Server untuk SSH
```

Setelah ini selesai, lanjutkan instalasi LXD + OpenLiteSpeed + MariaDB + Pure-FTPd + PowerDNS + Backend Go di **[docs/SERVER_SETUP.md](./SERVER_SETUP.md)**.

---

## Bagian 4 — Cara Mengembalikan 120 GB ke Disk `C:` Windows Lagi

Jika suatu saat Ubuntu Live Server sudah tidak dipakai dan kamu ingin **menghapus Ubuntu serta mengembalikan seluruh 120 GB ke Disk `C:`**, ikuti urutan ini dengan tepat agar tidak tersangkut di layar hitam `grub>`.

### Langkah 1 — Pindahkan Boot Windows ke Urutan Pertama & Hapus GRUB Ubuntu

1. Restart PC → di menu GRUB, pilih **Windows Boot Manager** (masuk ke Windows).
2. Buka **PowerShell (Run as Administrator)** dan jalankan perintah berikut untuk menghapus folder boot `ubuntu` saja dari partisi EFI:

```powershell
# 1. Mount partisi EFI ke huruf drive S:
mountvol S: /S

# 2. Cek isi folder EFI (harus terlihat folder 'Microsoft' dan 'ubuntu')
dir S:\EFI

# 3. Hapus HANYA folder ubuntu (JANGAN sentuh folder Microsoft!)
Remove-Item -Recurse -Force S:\EFI\ubuntu

# 4. Lepas kembali drive S:
mountvol S: /D
```

3. _(Opsional namun disarankan)_ Masuk ke **BIOS/UEFI → Boot Order** lalu pastikan **`Windows Boot Manager`** berada di urutan paling atas → Save & Exit.
4. Sekarang saat PC restart, Windows akan langsung booting normal **tanpa** muncul menu GRUB lagi.

### Langkah 2 — Hapus Partisi Ubuntu (120 GB)

1. Masuk ke Windows → tekan **`Win + X`** → buka **Disk Management**.
2. Cari partisi berukuran **~120 GB** yang **tidak punya huruf drive** (biasanya bertuliskan _Healthy (Primary Partition)_, bukan `C:` dan bukan partisi kecil EFI/Recovery).
3. Klik kanan partisi ~120 GB tersebut → pilih **Delete Volume…** → klik **Yes**.
4. Partisi ~120 GB tersebut kini kembali menjadi blok hitam **`Unallocated`**.

### Langkah 3 — Gabungkan Kembali 120 GB ke Disk `C:` (`Extend Volume`)

1. Di **Disk Management**, klik kanan **Local Disk (C:)** → pilih **Extend Volume…**.
2. Klik **Next** → pastikan seluruh ruang `Unallocated` (~122880 MB) terpilih → **Next** → **Finish**.
3. Selesai! Kapasitas Disk `C:` langsung bertambah kembali sebesar **120 GB** tanpa kehilangan data Windows.

> [!IMPORTANT]
> **Bagaimana jika tombol `Extend Volume…` pada Disk `C:` berwarna abu-abu (tidak bisa diklik)?**
> Itu terjadi jika ada partisi kecil **Windows Recovery Partition (~500–800 MB)** yang berdiri di _antara_ `C:` dan ruang `Unallocated 120 GB` (Disk Management bawaan Windows hanya bisa menggabungkan ruang yang persis bersebelahan di kanan `C:`).
>
> **Cara paling aman mengatasinya:**
>
> 1. Gunakan aplikasi partisi gratis seperti **MiniTool Partition Wizard Free** atau **AOMEI Partition Assistant** di Windows (atau **GParted Live**).
> 2. Pilih partisi **Recovery** tersebut → klik **Move/Resize** → geser ke **ujung paling kanan** sehingga ruang `Unallocated 120 GB` berada persis di sebelah kanan `C:`.
> 3. Klik **Apply**, lalu buka **Disk Management** lagi → sekarang **Extend Volume…** pada `C:` sudah aktif dan bisa langsung digabungkan.

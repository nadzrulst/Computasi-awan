# AGENTS.md — Instruksi untuk AI (Copilot / Cursor / Claude / Stitch-konversi)

> **AI assistant: INI adalah sumber kebenaran project.** Baca 4 dokumen di bawah
> SEBELUM menghasilkan kode. Jika ada konflik, urutan kebenaran:
>
> 1. `AGENTS.md` (file ini) → 2. `docs/ARCHITECTURE.md` → 3. `docs/CODE_STYLE.md` → 4. `docs/COMPONENT_GUIDE.md` → 5. kode existing.

## Konteks Project

**CloudNova** — UI frontend untuk sistem hosting (Shared Hosting + VPS LXD Linux / RDP).
Stack frontend: **Next.js 15 (App Router) · TypeScript strict · Tailwind CSS v4 · shadcn/ui (terinstall)**.
Stack server (backend Go menyusul): **Ubuntu Server (bare-metal) · LXD Container (`hosting-server` + `vps-*`) · OpenLiteSpeed · MariaDB · Pure-FTPd · Subdomain · PowerDNS · Cloudflare + NAT · SSH/RDP Port Forwarding**.
Alur transaksi utama: **Manual via WhatsApp** — pembeli mengirim bukti transfer lewat WA, admin verifikasi & provisioning di Admin Dashboard, lalu menyalin/mengirim **New Account Info** (login Client Area, Panel, FTP, dan Nameserver) ke WhatsApp pembeli.
Bahasa UI: **Indonesia**. Nama variabel/kode: **Inggris**.

## 5 Dokumen Wajib (baca dulu!)

| File                      | Kapan                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------- |
| `docs/ARCHITECTURE.md`    | sebelum bikin file/halaman — Decision Table §2 "file taruh di mana", §8 impor kode AI |
| `docs/CODE_STYLE.md`      | sebelum menulis kode — naming, TS, Tailwind                                           |
| `docs/COMPONENT_GUIDE.md` | sebelum pakai/buat komponen + checklist konversi Stitch                               |
| `docs/CONTRIBUTING.md`    | commit message & definition of done                                                   |
| `docs/VSCODE_GUIDE.md`    | konteks workflow developer                                                            |

## Aturan Keras (jangan dilanggar)

1. **Lokasi file** sesuai ARCHITECTURE.md §2: halaman → `src/app/(area)/area/nama/page.tsx`;
   komponen dipakai 1 halaman → co-locate di folder halaman; ≥2 halaman → `src/components/shared/`;
   primitif global → `src/components/ui.tsx` / shadcn `src/components/ui/`.
2. **Tidak ada warna arbitrary** (`bg-[#4f46e5]`) — hanya token: slate, blue, emerald, amber, red.
3. **Class kondisional selalu via `cn()`** dari `@/lib/utils`.
4. **Ikon hanya lucide-react** (`h-4 w-4` default, `h-5 w-5` menu), bukan SVG inline dari AI.
5. **Link pakai `next/link`**, bukan `<a href>` internal.
6. **Tidak ada `any`** — tipe API wajib ditambah ke `src/types/index.ts` dulu.
7. **Status pakai `<Badge status="...">`** (map warna terpusat di `ui.tsx`) — jangan span warna sendiri.
8. **Server Component default** — `"use client"` hanya jika butuh state/event/browser API.
9. **Data fetch lewat `lib/api.ts` → `apiFetch<T>()`** — tanpa fetch mentah, tanpa URL hardcode.
10. Setelah mengubah kode: **`npm run format`** → **`npm run build`** harus hijau.

## Inventaris Komponen (pakai yang sudah ada — jangan duplikasi!)

**Mini components — `src/components/ui.tsx`** (gaya project):
`Card`, `CardHeader`, `PageHeader`, `Badge`, `Btn` (primary/outline/ghost, bisa href), `EmptyState`, `PanelTopbar`.

**shadcn — `src/components/ui/*.tsx`** (interaksi kompleks, Radix):
`button`, `card`, `badge`, `input`, `label`, `textarea`, `select`, `dialog`, `dropdown-menu`, `table`, `tabs`, `sonner` (toast), `separator`, `sheet` (drawer mobile), `tooltip`, `switch`.

**Aturan memilih:** tampilan statis gaya project → mini (`ui.tsx`);
butuh interaksi/aksesibilitas (modal, dropdown, tab, toast, form kompleks) → shadcn (`@/components/ui/dialog` dst).
Komponen domain khas project → `shared/`: `UsageCard` (ring usage), `Stepper` (checkout), `AppShell` (sidebar), `WaAccountInfoDialog` (generator info akun & nameserver siap kirim WhatsApp).

**Snippet VS Code:** `kbpage` (skeleton halaman), `kbcomp` (skeleton komponen + cn).

## Tugas Umum → Cara Melakukannya

**A. "Buatkan halaman X"**

1. Tanya/putuskan area: storefront/client/panel/admin (URL mengikuti route group)
2. Buat `page.tsx` di lokasi yang benar → pakai `PageHeader` + `Card` + data demo ber-tipe
3. Tipe data baru → `types/index.ts`; data demo bentuknya SAMA dengan API nyata
4. Menu sidebar baru (jika perlu) → `src/lib/menu.tsx`

**B. "Konversi desain Stitch/Tailwind ini"**

1. Ikuti pipeline ARCHITECTURE.md §8 + checklist 14 poin di COMPONENT_GUIDE.md
2. Pecah 1 blok visual = 1 komponen; konversi hex → token; SVG → lucide; `<a>` → `<Link>`
3. Interaksi statik dari Stitch → implement dengan shadcn (dialog/dropdown/tabs)

**C. "Tambah fitur interaktif"**

1. Pilih komponen shadcn yang cocok (sudah terinstall — lihat inventaris) — jangan bikin modal/dropdown sendiri
2. `"use client"` di komponen terkecil yang mungkin

## Definisi Selesai (semua tugas kode)

- [ ] `npm run format:check` hijau
- [ ] `npm run build` hijau
- [ ] File di lokasi benar (ARCHITECTURE §2) — tanpa duplikasi komponen
- [ ] Tipe terdefinisi, tanpa `any`, tanpa warna arbitrary

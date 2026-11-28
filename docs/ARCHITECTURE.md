# 🏛️ ARCHITECTURE.md — Aturan Struktur Kode Frontend

> Tujuan: siapa pun (termasuk kamu 6 bulan dari sekarang) langsung tahu
> **"file ini taruhnya di mana"** dan **"data mengalir dari mana ke mana"**.

## 1. Aturan Layer (satu arah, tidak bolak-balik)

```
src/app/*        → ROUTES ONLY: page.tsx, layout.tsx, loading.tsx
                    Komponen besar TIDAK ditulis di sini, hanya disusun (compose).
src/components/  → Komponen React. Boleh pakai lib/, TIDAK boleh tahu route.
src/lib/         → Logika non-UI: api.ts, utils.ts, konstanta, menu.
src/types/       → Kontrak tipe API. TIDAK boleh import dari components/app.
```

Aliran data **satu arah**:

```
src/types (kontrak)  ←  src/lib/api.ts (fetch)  ←  src/app/page.tsx (fetch & compose)
                                                    └── src/components/* (render, menerima props)
```

Komponen **TIDAK BOLEH** memanggil fetch sendiri — data dikirim via props atau
di-fetch oleh komponen "use client" paling dekat dengan halaman.

## 2. Decision Table — "File Baru Taruh di Mana?"

| Kamu mau bikin...                                   | Taruh di                                         | Contoh                     |
| --------------------------------------------------- | ------------------------------------------------ | -------------------------- |
| Halaman baru                                        | `src/app/(area)/area/halaman/page.tsx`           | panel/snapshots/page.tsx   |
| Komponen primitif kecil (dipakai lintas area)       | `src/components/ui.tsx` → nanti `components/ui/` | Badge, Btn                 |
| Komponen shell/sidebar (pola layout)                | `src/components/layout/`                         | app-shell.tsx              |
| Komponen domain khusus 1 fitur (dipakai ≥2 halaman) | `src/components/shared/`                         | usage-card.tsx             |
| Komponen yang hanya dipakai 1 halaman               | co-locate: folder halaman tsb                    | panel/files/file-table.tsx |
| Fungsi util non-UI                                  | `src/lib/utils.ts` (kecil) atau `lib/` file baru | formatRupiah               |
| Tipe dari response API baru                         | `src/types/index.ts`                             | interface Service          |
| Konstanta/menu/konfigurasi UI                       | `src/lib/menu.tsx` / `lib/`                      | clientMenu                 |

**Uji komponen:** kalau kamu ragu shared vs co-locate → mulai co-locate.
Pindah ke `shared/` saat dipakai halaman ke-2. _Rule of two._

## 3. Route Groups = Area Bisnis

```
(storefront)  publik, SEO-friendly      → tidak ada guard
(auth)        login/register            → guard: kalau sudah login → redirect
(client)      Client Area (role client) → guard: wajib login
(panel)       CodeByte Panel (SSO per service) → guard: token service
(admin)       Admin (role admin)        → guard: wajib role admin
```

Aturan: layout route group = satu-satunya tempat AppShell/sidebar dipasang.
Guard diimplementasi nanti via `middleware.ts` (JWT dari cookie) — **bukan**
di tiap halaman.

## 4. Server vs Client Component

Default: **Server Component** (tanpa `"use client"`). Tambah `"use client"`
HANYA jika komponen butuh: `useState/useEffect`, event handler `onClick`,
browser API, atau library client (chart, xterm).

Gejala salah: `"use client"` di `layout.tsx` area, atau di komponen statik
seperti `Badge`. Data demo/hardcoded boleh di server; data live nanti pakai
TanStack Query di client component terkecil yang mungkin.

## 5. State Management (urutan pilihan)

1. **URL state** — filter/tabs/pagination → `searchParams` (shareable, back button jalan)
2. **React state lokal** — form, dialog open/close
3. **TanStack Query** — cache data server (nanti, saat API live)
4. ❌ Redux/Zustand **tidak dibutuhkan** — coba hindari sampai benar-benar perlu.

## 6. Konvensi Path Alias

Selalu `@/components/...`, `@/lib/...`, `@/types` — tidak pernah `../../`.

## 7. Integrasi Backend (jalan pintas anti-berantakan)

- Satu pintu fetch: `lib/api.ts` → `apiFetch<T>(path, init)`.
- Tipe response **harus** ada di `types/` — kalau belum ada, tambahkan dulu.
- Error handling: `apiFetch` throw → ditangkap di level page/query, UI pakai `<Badge>`/toast.
- URL backend hanya dari `NEXT_PUBLIC_API_URL` — tidak ada URL hardcode di halaman.

## 8. Mengimpor Kode UI dari AI (Stitch AI / v0 / lainnya)

Boleh (bahkan dianjurkan) pakai Stitch AI untuk mempercepat desain —
tapi posisinya benar: **Stitch = mesin desain, bukan penulis kode project.**
Kode hasil export itu bahan mentah. Pipeline wajib:

```
Stitch: prompt (+ design brief project, lihat COMPONENT_GUIDE.md)
   ↓
Export kode (Tailwind / React)
   ↓
KONVERSI → checklist di COMPONENT_GUIDE.md §"Konversi Desain Stitch"
   ↓
Tempatkan file sesuai Decision Table (§2 di atas)
   ↓
npm run format → npm run build → commit (DoD CONTRIBUTING.md)
```

Larangan keras:

- ❌ **DILARANG** menempel HTML/JSX mentah hasil Stitch langsung ke `page.tsx`.
- ❌ **DILARANG** mempertahankan warna arbitrary hasil AI (`bg-[#4F46E5]`) —
  wajib dikonversi ke token project (slate/blue/emerald/amber/red) supaya
  tema konsisten dan dark mode bisa jalan nanti.
- ❌ **DILARANG** menambah style inline atau class baru di luar pola project
  (Card/Badge/Btn) kalau fungsinya sudah ada.
- ✅ WAJIB: pecah jadi komponen (1 blok visual = 1 file), ikon → lucide-react,
  `<a>` → `<Link>`, dropdown/modal → komponen shadcn, class kondisional → `cn()`,
  status → `<Badge>`, lalu `npm run format`.

Kalau hasil Stitch butuh perubahan struktur besar saat konversi, itu tanda
normal — gunakan hasilnya sebagai **referensi visual + utilitas class**, bukan
sebagai arsitektur.

# 🧩 COMPONENT_GUIDE.md — Cara Menambah Komponen

## Urutan Mencari Komponen (jangan tulis dari 0 kalau sudah ada!)

1. **shadcn/ui resmi** — `npx shadcn@latest add <nama>` (button, table, dialog, dropdown-menu, sheet, tabs, sonner/toast...)
2. **Origin UI** (600+ komponen gaya shadcn, Tailwind v4) — salin file .tsx-nya
3. **Tulis sendiri** di `src/components/` mengikuti pola project

> ✅ **shadcn sudah terinstall di project ini** (`npx shadcn init` telah dijalankan):
> primitif ada di `src/components/ui/*.tsx` (button, card, badge, input, select, dialog,
> dropdown-menu, table, tabs, sonner, sheet, tooltip, switch, ...).
> File `components/ui.tsx` tetap ada sebagai **komponen domain gaya project**
> (Card/PageHeader/Badge/Btn/EmptyState) — bukan pengganti shadcn.
>
> **Aturan memilih:** statis gaya project → `ui.tsx`; interaksi kompleks
> (modal/dropdown/tab/toast/form) → shadcn `@/components/ui/<nama>`.
> **PENTING:** `lib/utils.ts` memakai style baru (`export { cn } from "cn"`),
> dan fungsi project (`formatRupiah`, `formatTanggal`) HARUS tetap ada di file itu —
> jangan sampai ditimpa lagi oleh tool AI.

## Pola Komponen Wajib di Project Ini

```tsx
// 1. className selalu digabung via cn() — caller bisa override
export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white shadow-sm", className)}>
      {children}
    </div>
  );
}

// 2. Variant via parameter + map terpusat (lihat Badge & badgeVariants di ui.tsx)
// 3. Composition untuk blok kompleks (lihat CardHeader dengan props title/desc/right)
// 4. Ikon selalu lucide-react, ukuran h-4 w-4 (default) / h-5 w-5 (menu)
// 5. Empty state pakai <EmptyState icon={...} /> — jangan bikin manual per halaman
```

## Rekomendasi Instalasi per Kebutuhan Project

| Kebutuhan                                | Pakai                             | Catatan                                   |
| ---------------------------------------- | --------------------------------- | ----------------------------------------- |
| Dark mode (panel gelap)                  | `next-themes`                     | toggle di topbar, persist di localStorage |
| Toast hasil aksi (provisioning OK/gagal) | shadcn + `sonner`                 | panggil di page-level                     |
| Form (buat DB, tambah domain, login)     | `react-hook-form` + `zod`         | validasi zod schema per form              |
| Tabel dengan sorting/filter/pagination   | TanStack Table + shadcn DataTable | referensi: shadcn-table repo              |
| Command palette admin (⌘K)               | `cmdk`                            | lompat cepat antar menu                   |
| Drawer mobile (sidebar client area)      | `vaul`                            | jangan bikin sendiri                      |
| Chart usage CPU/RAM                      | shadcn Charts (recharts)          | ganti ring manual di UsageCard nanti      |

## Konversi Desain Stitch AI → Komponen Project

Stitch (stitch.withgoogle.com, gratis 350 generasi/bulan) export Tailwind/React,
tapi kodenya statik & gayanya beda. Ikuti pipeline ARCHITECTURE.md §8.

### 1. Design brief untuk prompt Stitch (copy-paste awal prompt-mu)

Biar hasil Stitch langsung mirip gaya project — tempel ini di awal prompt:

```
Modern SaaS hosting dashboard UI, Tailwind CSS.
Palette: background slate-50, cards white rounded-xl border border-slate-200
shadow-sm, primary blue-600 (hover blue-700), success emerald-500,
warning amber-500, danger red-500, dark sidebar slate-900.
Typography: system sans, headings font-bold, labels uppercase text-[11px]
tracking-wide text-slate-400. Icons: line style (lucide-like).
Labels dalam Bahasa Indonesia.
```

### 2. Checklist konversi (WAJIB semua sebelum commit)

- [ ] HTML → TSX: `class` → `className`, `<img>` → `<img />` self-close, `style="..."` → dihapus/dikonversi
- [ ] **Pecah**: 1 blok visual = 1 komponen (max ±150 baris/file); jangan 1 file raksasa
- [ ] **Lokasi file** sesuai ARCHITECTURE.md §2: dipakai 1 halaman → co-locate di folder halaman; ≥2 halaman → `components/shared/`; primitif → `components/ui.tsx`
- [ ] Warna arbitrary `bg-[#xxx]` → token: slate/blue/emerald/amber/red (hard rule §8)
- [ ] Pola card: `rounded-xl border border-slate-200 bg-white shadow-sm` → pakai `<Card>`
- [ ] Status chip → `<Badge status="...">` (warna dari map, bukan span baru)
- [ ] Ikon SVG inline → lucide-react (`h-4 w-4` / `h-5 w-5`)
- [ ] `<a href>` → `<Link href>` dari next/link; tombol → `<Btn>`; modal/dropdown → shadcn
- [ ] Class kondisional → `cn()` (CODE_STYLE.md §4)
- [ ] Responsive: Stitch default desktop — perbaiki 375px (mobile), 768px, 1280px
- [ ] Gambar placeholder eksternal → ganti SVG lokal atau hapus (preview sandbox tidak load jaringan)
- [ ] Interaksi: hasil Stitch statik — form → react-hook-form + zod; state → `useState` di client component terkecil
- [ ] Tailwind v4: kalau class hasil Stitch tidak berlaku (versi v3), cek build warning & ganti
- [ ] `npm run format` → `format:check` hijau → `npm run build` hijau

### 3. Contoh nyata

Input Stitch (HTML statik):

```html
<div class="flex items-center gap-4 rounded-xl border bg-white p-4" style="border-color:#e2e8f0">
  <div class="h-14 w-14 rounded-full" style="background:#10b981"></div>
  <div>
    <p class="text-xs" style="color:#94a3b8">CPU USAGE</p>
    <p class="text-lg font-bold" style="color:#1e293b">12% / 100%</p>
  </div>
</div>
```

Output project (TSX, komponen asli dipakai ulang):

```tsx
import { UsageCard } from "@/components/shared/usage-card";

export function ServerStats() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UsageCard label="CPU Usage" value="12% / 100%" sub="2 vCore" percent={12} />
    </div>
  );
}
```

Perhatikan: struktur Stitch cuma **inspirasi** — komponen UsageCard yang sudah ada
lebih baik dan sudah konsisten. Jangan duplikasi.

### 4. Kapan pakai Stitch vs v0

| Situasi                                           | Pakai                                                          |
| ------------------------------------------------- | -------------------------------------------------------------- |
| Explorasi visual cepat, desain halaman baru       | **Stitch** (design-first)                                      |
| Butuh kode komponen React+shadcn siap serap       | **v0** (code-first, output-nya paling dekat dengan stack kita) |
| Komponen interaktif standar (table, dialog, form) | Langsung shadcn/Origin UI — tanpa AI                           |

## Checklist Sebelum Commit Komponen Baru

- [ ] Pakai `cn()`, tidak ada class warna status baru di luar map
- [ ] Icon dari lucide, konsisten ukuran
- [ ] Jalan di 3 lebar: mobile (375px), tablet, desktop
- [ ] Ada empty state + loading state (kalau fetch)
- [ ] Tipe props terdefinisi, tanpa `any`

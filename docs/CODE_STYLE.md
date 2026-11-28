# ✍️ CODE_STYLE.md — Konsistensi Penulisan Kode

## 1. Naming

| Hal                         | Konvensi                     | Contoh                            |
| --------------------------- | ---------------------------- | --------------------------------- |
| File & folder komponen      | kebab-case                   | `usage-card.tsx`, `app-shell.tsx` |
| File route Next.js          | persis konvensi Next         | `page.tsx`, `layout.tsx`          |
| Nama komponen di dalam file | PascalCase                   | `export function UsageCard`       |
| Hook custom                 | `use` + PascalCase           | `useServiceList`                  |
| Type/Interface              | PascalCase tanpa huruf depan | `Service`, bukan `IService`       |
| Konstanta global            | UPPER_SNAKE                  | `const API_URL`                   |
| Variabel & fungsi           | camelCase                    | `formatRupiah`                    |
| Boolean                     | awalan is/has/can            | `isActive`, `hasSSL`              |

## 2. Urutan Import (otomatis rapi via Prettier plugin)

1. react / next
2. library eksternal (lucide-react, tanstack, ...)
3. `@/components`, `@/lib`, `@/types`
4. relative `./` (jarang — lebih baik alias)

## 3. TypeScript

- ❌ `any` — kalau API belum tahu bentuknya, definisikan minimal di `types/`.
- Status pakai **union type**, bukan string bebas:
  ```ts
  type OrderStatus = "pending" | "paid" | "provisioning" | "active" | "expired";
  ```
- Map warna/status terpusat — sudah ada `badgeVariants` di `ui.tsx`; jangan
  menulis class warna status baru di halaman.
- Props interface per komponen inline; export type kalau dipakai lintas file.

## 4. Tailwind CSS

- **Wajib** `cn()` dari `lib/utils.ts` untuk merge class kondisional:
  ```tsx
  <div className={cn("rounded-xl border", active && "border-blue-500")} />
  ```
- Urutan class otomatis dirapikan oleh `prettier-plugin-tailwindcss` → `npm run format`.
- Warna dari token Tailwind (slate/blue/emerald...), **bukan** hex/arbitrary `[#0f172a]`.
- Class layout milik parent, class tampilan milik komponen (komponen tidak set `margin` luar).
- Ukuran spacing grid-4: `p-4`, `gap-4`, `py-2.5` — konsisten, bukan asal angka.

## 5. Server/Client hygiene

- `"use client"` hanya di leaf component yang butuh interaksi.
- Jangan pernah `localStorage` di Server Component — pakai guard
  `typeof window !== "undefined"` (sudah ada polanya di `lib/api.ts`).

## 6. Umum

- Satu komponen = satu tugas. Kalau sudah >150 baris / >1 level nesting UI → pecah.
- Tidak ada magic string ulang: teks/angka yang muncul 2× jadikan konstanta.
- Komentar hanya untuk "kenapa", bukan "apa".
- Bahasa UI: Indonesia (sesuai target user); kode & nama variabel: Inggris.

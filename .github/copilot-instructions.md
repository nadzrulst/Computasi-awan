# Instruksi GitHub Copilot — KodeBit CloudApps

Baca dan ikuti **`AGENTS.md`** di root repo (sumber kebenaran utama) beserta
`docs/ARCHITECTURE.md`, `docs/CODE_STYLE.md`, dan `docs/COMPONENT_GUIDE.md`.

Ringkasan aturan paling keras:

1. Lokasi file sesuai Decision Table di ARCHITECTURE.md §2 — jangan pernah
   menaruh komponen besar di dalam `page.tsx`.
2. Dilarang warna Tailwind arbitrary (`bg-[#hex]`) — hanya token slate/blue/emerald/amber/red.
3. Class kondisional selalu via `cn()` dari `@/lib/utils`.
4. Ikon: lucide-react saja. Link internal: `next/link`.
5. Status → `<Badge status="...">`. Komponen interaktif → shadcn di `@/components/ui/*`.
6. Tanpa `any`; tipe API baru ditambahkan ke `src/types/index.ts` lebih dulu.
7. UI dalam Bahasa Indonesia; kode/variabel dalam Inggris.

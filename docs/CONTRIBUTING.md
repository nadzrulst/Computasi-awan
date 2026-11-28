# 🤝 CONTRIBUTING.md — Workflow Kerja (walau solo developer)

Solo developer pun butuh disiplin — ini yang bikin repo tetap bersih bulan ke-6.

## 1. Branch

```
main            → selalu bisa di-build, selalu deployable
feat/<fitur>    → feat/panel-file-manager, feat/client-invoices
fix/<bug>       → fix/login-redirect-admin
chore/<tooling> → chore/prettier-setup
```

Aturan: 1 branch = 1 fitur kecil yang selesai ≤ 2 hari. Jangan branch raksasa.

## 2. Commit — Conventional Commits

```
feat(panel): halaman file manager dengan tabel file
fix(auth): redirect admin ke /admin setelah login
style(client): rapikan class tabel hosting (prettier)
chore(deps): tambah next-themes
docs(arch): tambah decision table di ARCHITECTURE.md
```

## 3. Definition of Done (fitur UI)

- [ ] `npm run build` lulus tanpa error
- [ ] `npm run format:check` lulus (class Tailwind terurut)
- [ ] Responsif mobile + desktop
- [ ] Mengikuti ARCHITECTURE.md (file di tempat yang benar)
- [ ] Tipe API ada di `src/types/`
- [ ] Commit mengikuti konvensi di atas

## 4. Ritual Harian (5 menit)

1. Mulai kerja: `git pull origin main` → branch baru
2. Selesai: commit kecil-kecil (bukan 1 commit raksasa), push, merge ke main
3. Push ke GitHub **tiap hari** — backup = asuransi laptop rusak

## 5. Struktur Dokumentasi

| File                        | Isinya                                   |
| --------------------------- | ---------------------------------------- |
| README.md                   | Cara install & peta halaman              |
| docs/ARCHITECTURE.md        | Aturan struktur & aliran data            |
| docs/CODE_STYLE.md          | Naming, TypeScript, Tailwind             |
| docs/COMPONENT_GUIDE.md     | Cara menambah komponen + rekomendasi lib |
| ROADMAP.md (di luar folder) | Fase 0–7 keseluruhan project             |

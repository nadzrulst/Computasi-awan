# 🖥️ VSCODE_GUIDE.md — Tahapan Bekerja di VS Code

> From zero → workflow harian yang rapi: ekstensi, format otomatis,
> snippet, alur nambah halaman/komponen, alur konversi Stitch, dan Git.

---

## FASE A — Install (sekali saja, Windows)

Buka **PowerShell**:

```powershell
# 1. VS Code
winget install Microsoft.VisualStudioCode

# 2. Node.js + Git (kalau belum)
winget install OpenJS.NodeJS.LTS
winget install Git.Git

# 3. Masuk folder project (setelah frontend.zip di-extract, mis. ke C:\projects\kodebit\frontend)
cd C:\projects\kodebit\frontend
npm install        # pasang dependensi
code .             # buka folder ini di VS Code
```

---

## FASE B — Ekstensi Wajib

Saat pertama buka folder ini, VS Code akan menawarkan
**"This workspace has extension recommendations"** → klik **Install**.
(Repo sudah berisi `.vscode/extensions.json` — daftar terkurasi.)

Kalau prompt tidak muncul: `Ctrl+Shift+X` → cari & install manual:

| Ekstensi                  | ID                                   | Fungsi                                                                          |
| ------------------------- | ------------------------------------ | ------------------------------------------------------------------------------- |
| Tailwind CSS IntelliSense | `bradlc.vscode-tailwindcss`          | Autocomplete class + preview warna (juga di dalam `cn()` — sudah dikonfigurasi) |
| Prettier                  | `esbenp.prettier-vscode`             | Format otomatis + urutkan class Tailwind saat save                              |
| ESLint                    | `dbaeumer.vscode-eslint`             | Merahkan bug JS/TS umum (aktif penuh nanti, lihat Fase G)                       |
| Error Lens                | `usernamehw.errorlens`               | Error tampil langsung di baris, tidak perlu hover                               |
| GitLens                   | `eamodio.gitlens`                    | Siapa mengubah baris ini, riwayat commit                                        |
| Auto Rename Tag           | `formulahendry.auto-rename-tag`      | Edit tag pembuka = tag penutup ikut                                             |
| Path Intellisense         | `christian-kohler.path-intellisense` | Autocomplete path import                                                        |

---

## FASE C — Pastikan Format Otomatis Bekerja (uji 1 menit)

Setting sudah terpasang via `.vscode/settings.json` (format-on-save + formatter Prettier).
Uji:

1. Buka `src/components/ui.tsx`
2. Di salah satu `className`, acak urutan class-nya (mis. `bg-white rounded-xl border shadow-sm`)
3. `Ctrl+S` → class otomatis terurut kembali, import juga dirapikan

Kalau tidak terjadi apa-apa → troubleshooting di Fase F.

---

## FASE D — Workflow Harian (urutan yang benar)

### D1. Mulai kerja

```
VS Code → Ctrl+` (buka terminal di dalam VS Code) → npm run dev
→ browser: http://localhost:3000  (hot-reload tiap save)
```

### D2. Nambah halaman baru

1. Tentukan lokasi dari **ARCHITECTURE.md §2** (Decision Table)
   - halaman → `src/app/(area)/area/nama/page.tsx`
2. Buat file → ketik snippet **`kbpage`** → Tab → skeleton jadi
3. Isi konten — komponen kecil yang cuma dipakai 1 halaman co-locate
   di folder halaman yang sama (`nama/tabel-user.tsx`)
4. `Ctrl+S` (format otomatis) → cek browser (hot reload)

### D3. Nambah komponen

1. Cek **COMPONENT_GUIDE.md** dulu: shadcn → Origin UI → tulis sendiri
2. Tulis sendiri? pakai snippet **`kbcomp`** (skeleton + `cn()`)
3. Komponen primitif global → `src/components/ui.tsx`;
   domain ≥2 halaman → `src/components/shared/`

### D4. Konversi desain Stitch

1. Di Stitch: gunakan design brief (COMPONENT_GUIDE §Konversi) → export Tailwind
2. VS Code: buat file komponen tujuan (D2/D3) → **paste export Stitch**
3. Ikuti **checklist konversi 14 poin** (COMPONENT_GUIDE):
   `class→className`, pecah blok, warna hex→token, ikon→lucide, `<a>`→`<Link>`,
   status→`<Badge>`, card→`<Card>`, kondisional→`cn()`
4. `Ctrl+S` → terminal: `npm run build` → hijau → baru lanjut fitur lain

### D5. Commit (Git di VS Code)

1. `Ctrl+Shift+G` (Source Control panel)
2. Stage file (jangan satu pun file tak sengaja — cek diff dulu)
3. Pesan commit konvensi: `feat(panel): tabel file manager` (CONTRIBUTING.md)
4. **Commit** → **Sync/Push** — push ke GitHub tiap hari

---

## FASE E — Shortcut yang Wajib Diuasakan

| Shortcut       | Fungsi                                                         |
| -------------- | -------------------------------------------------------------- |
| `Ctrl+P`       | Buka file cepat (ketik nama file)                              |
| `Ctrl+Shift+F` | Cari teks di seluruh project                                   |
| `Ctrl+\``      | Terminal di dalam VS Code                                      |
| `Ctrl+B`       | Buka/tutup sidebar                                             |
| `Ctrl+Shift+G` | Panel Git                                                      |
| `F2`           | Rename simbol (nama komponen/variabel ikut semua referensinya) |
| `Ctrl+.`       | Quick fix (auto-import, perbaikan TS)                          |
| `Ctrl+D`       | Pilih kata sama berikutnya (edit massal)                       |
| `Ctrl+Shift+P` | Command palette (semua perintah)                               |

---

## FASE F — Troubleshooting Cepat

| Masalah                                                   | Solusi                                                                                                                                  |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Save tidak memformat                                      | `Ctrl+Shift+P` → "Format Document" → pilih Prettier → "Configure Default Formatter"; pastikan ekstensi Prettier terinstall              |
| Autocomplete Tailwind tidak muncul di `cn(...)`           | Sudah diset via `tailwindCSS.experimental.classRegex` di settings.json — pastikan ekstensi Tailwind IntelliSense aktif; restart VS Code |
| Error TS merah tapi kode benar setelah pull/branch switch | `Ctrl+Shift+P` → **TypeScript: Restart TS Server**                                                                                      |
| Port 3000 dipakai                                         | `npm run dev -- -p 3001`                                                                                                                |
| Prompt ekstensi tidak muncul                              | `Ctrl+Shift+P` → "Extensions: Show Recommended Extensions"                                                                              |
| `npm run format` mengubah banyak file                     | Normal di commit pertama — commit sekali khusus format (`style: prettier`)                                                              |

---

## FASE G — Level Berikutnya (opsional, setelah seminggu nyaman)

- **ESLint penuh**: `npm i -D eslint eslint-config-next` → buat `eslint.config.mjs`
  (setup Next.js flat config) → lint berjalan saat save + `npm run lint`
- **shadcn init**: `npx shadcn@latest init` → komponen `ui.tsx` dimigrasi ke `components/ui/*`
- **Sync settings**: VS Code Settings Sync (akun GitHub) — biar setup tidak hilang saat install ulang

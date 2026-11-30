# MasakYuk Frontend

Antarmuka React + Vite + Tailwind CSS untuk MasakYuk. Mengonsumsi REST API backend melalui layer `src/services/api.js`.

## Teknologi

- React 18 + React Router 7
- Vite 5
- Tailwind CSS 3
- lucide-react (ikon), canvas-confetti (animasi)

## Struktur

```
frontend/
├── src/
│   ├── components/    # Navbar, Footer, RecipeCard, SearchBar
│   ├── data/          # Fallback lokal: recipes.js, articles.js, aiMock.js
│   ├── pages/         # Home, Recipes, RecipeDetail, Ai, Articles, Bookmarks, Test
│   ├── services/      # api.js (HTTP layer + fallback lokal)
│   ├── App.jsx        # Router & state utama
│   ├── index.css
│   └── main.jsx
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── package.json
```

## Halaman

| Route                | Halaman                         |
| -------------------- | ------------------------------- |
| `/`                  | Beranda                         |
| `/recipes`           | Daftar resep & filter           |
| `/recipes/:idOrSlug` | Detail resep                    |
| `/ai`                | MasakYuk AI                     |
| `/articles`          | Tips & artikel                  |
| `/bookmarks`         | Resep tersimpan                 |
| `/test`              | Skenario uji fungsional         |

## Konfigurasi API

Base URL diambil dari `VITE_API_URL`, default `/api`.

- Mode dev: Vite mem-proxy `/api` ke `http://localhost:5001` (lihat `vite.config.js`).
- Mode produksi: atur `VITE_API_URL` bila backend berada di domain berbeda, misal `https://api.contoh.com/api`.

Jika backend tidak dapat diakses, halaman memakai data fallback lokal (`src/data`) agar tetap tampil.

## MasakYuk AI (`/ai`)

- Input bahan via chip + text input.
- Preferensi: porsi, kesulitan, waktu maksimal, selera/diet.
- Mengirim `POST /api/recommend` ke backend.
- Menangani respons:
  - `source: gemini-live` → tampilkan 3 resep dari Gemini.
  - `source: fallback` atau `smart-fallback` → tampilkan resep cadangan lokal.
  - `reason: off_topic` → tampilkan pesan penolakan sopan, tanpa memaksa resep.
  - `400` / network error → tampilkan pesan error umum.
- Fallback lokal (`src/data/aiMock.js`) mematuhi constraint bahan: bahan utama hanya dari input user, bahan tambahan hanya bumbu dasar.
- Tombol simpan resep AI ke favorit & katalog backend.

## Script

```bash
npm run dev      # server dev (http://localhost:5173)
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
```

## Pengujian

Buka `/test` lalu klik "Jalankan Semua Uji". Halaman menguji endpoint resep, kategori, statistik, detail, pencarian, artikel, dan AI (termasuk fallback).

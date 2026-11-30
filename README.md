# MasakYuk - Platform Resep Masakan & AI Asisten Kuliner

<img width="2476" height="1416" alt="Screenshot 2026-11-29 051011" src="https://github.com/user-attachments/assets/72ac1fd1-dbd8-4aac-b554-b31959bd5f90" />
<img width="2560" height="1440" alt="Screenshot 2026-11-29 051239" src="https://github.com/user-attachments/assets/b9fcfcec-8704-41fe-9c85-0942590a2649" />
<img width="2560" height="1440" alt="Screenshot 2026-11-29 051313" src="https://github.com/user-attachments/assets/e829258a-ab50-43a4-a17f-b4fd6fa562d4" />
<img width="2560" height="1440" alt="Screenshot 2026-11-29 051334" src="https://github.com/user-attachments/assets/47e072fa-5a9c-4e14-b5b6-1e0895503ffd" />
<img width="2560" height="1440" alt="Screenshot 2026-11-29 051414" src="https://github.com/user-attachments/assets/4185d414-b963-4c80-bc01-341ed2f24983" />

MasakYuk adalah platform inspirasi memasak harian keluarga Indonesia. Menyediakan resep teruji, tips dapur, dan asisten kuliner berbasis AI (Google Gemini) yang meracik menu hanya dari bahan yang benar-benar tersedia di kulkas pengguna.

Proyek ini dibangun mengikuti arahan visual mockup (palet sage green, warm cream, gaya editorial) dan spesifikasi modul pengembangan Sprint 1-5.

## Teknologi

| Bagian    | Teknologi                                              |
| --------- | ------------------------------------------------------ |
| Frontend  | React 18, Vite 5, Tailwind CSS 3, React Router 7       |
| Backend   | Node.js, Express 4, better-sqlite3, Zod, express-rate-limit |
| AI        | Google Gemini API (`@google/genai`) dengan fallback lokal |
| Deployment| Vercel (frontend statis + serverless function di `api/`) |

## Fitur

### Beranda
- Hero, pencarian cepat, dan keunggulan MasakYuk.
- Resep populer & pilihan keluarga dengan tab kategori.
- Banner ajakan MasakYuk AI.
- Preview artikel tips dapur (diambil dari API).
- Statistik jumlah resep & rata-rata waktu masak dari API.

### Resep & Kategori
- Filter kategori, tingkat kesulitan, dan waktu masak.
- Pengurutan: populer, rating, tercepat, kalori terendah.
- Pencarian berdasarkan judul, subjudul, tag, dan bahan.

### Detail Resep
- Kalkulator porsi dinamis (takaran menyesuaikan otomatis).
- Checklist bahan interaktif.
- Langkah memasak bertahap dengan penanda selesai dan confetti.
- Timer memasak (play/pause/reset) dan tips chef.
- Simpan favorit dan bagikan tautan.

### MasakYuk AI
- Input bahan fleksibel + chip bahan populer.
- Preferensi porsi, kesulitan, waktu maksimal, dan selera/diet.
- Hasil 3 variasi resep dari `POST /api/recommend`.
- **Constraint bahan ketat**: AI hanya menggunakan bahan yang diinput pengguna; bahan tambahan hanya bumbu dasar dapur (air, garam, gula, minyak goreng, merica, lada, kaldu).
- Verifikasi mandiri di prompt dan filter server-side menghapus bahan asing.
- Guardrail tema memastikan input non-makanan ditolak dengan pesan terstruktur.
- Fallback generator lokal saat API key kosong, rate-limit, timeout, atau offline.
- Simpan resep AI ke katalog SQLite sekaligus ke favorit.
- Riwayat rekomendasi AI dari server.

### Tips & Artikel
- Daftar artikel dari API dengan filter kategori dan pencarian.
- Modal pembaca artikel lengkap dengan poin tips.

### Resep Tersimpan
- Favorit disimpan di `localStorage` browser.

### Pengujian Fungsional
- Halaman `/test` menjalankan skenario uji end-to-end frontend ke backend (resep, kategori, statistik, detail, pencarian, artikel, AI).

## Struktur Folder

```
MasakYuk-Project/
├── api/
│   └── index.js              # Adapter serverless Vercel -> backend/src/server.js
├── backend/
│   ├── src/
│   │   ├── config/           # env.js, database.js (SQLite), gemini.js
│   │   ├── controllers/      # recipe, article, ai
│   │   ├── data/             # seed & akses data resep, artikel, riwayat AI, guardrail AI
│   │   ├── middleware/       # validate.js (Zod), rateLimiter.js
│   │   ├── routes/           # recipe.routes, article.routes, ai.routes
│   │   ├── scripts/          # initDb.js (seed manual)
│   │   └── server.js         # Entry point Express
│   ├── data/                 # File SQLite (dibuat otomatis, tidak di-commit)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Navbar, Footer, RecipeCard, SearchBar
│   │   ├── data/             # fallback lokal: recipes.js, articles.js, aiMock.js
│   │   ├── pages/            # Home, Recipes, RecipeDetail, Ai, Articles, Bookmarks, Test
│   │   ├── services/         # api.js (layer HTTP ke backend)
│   │   ├── App.jsx           # Router & state utama
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js        # Proxy /api -> http://localhost:5001
│   └── package.json
├── docs/
│   └── MASAKYUK.pdf          # Dokumen kebutuhan proyek
├── package.json              # Script monorepo (install:all, dev, build)
├── vercel.json
├── .env.example
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint                    | Keterangan                          |
| ------ | --------------------------- | ----------------------------------- |
| GET    | `/api/health`               | Status server & konfigurasi Gemini  |
| GET    | `/api/recipes`              | Daftar resep (filter & pencarian)   |
| GET    | `/api/recipes/categories`   | Kategori beserta jumlah resep       |
| GET    | `/api/recipes/stats`        | Total resep & rata-rata waktu masak |
| GET    | `/api/recipes/:id`          | Detail resep berdasarkan id/slug    |
| POST   | `/api/recipes`              | Tambah resep (validasi Zod)         |
| GET    | `/api/articles`             | Daftar artikel                      |
| GET    | `/api/articles/:id`         | Detail artikel berdasarkan id/slug  |
| POST   | `/api/recommend`            | Rekomendasi resep AI (rate limited) |
| GET    | `/api/recommend/history`    | Riwayat rekomendasi AI              |

Query `GET /api/recipes`: `category`, `search`, `difficulty`, `time` (`all|under20|20to40|over40`), `sortBy` (`popular|rating|fastest|calories`).

## Konfigurasi Environment

Backend membaca environment dari `.env` di root project. Salin template:

```bash
cp .env.example .env
```

Isi variabel berikut di `.env`:

| Variabel         | Default                   | Keterangan                                  |
| ---------------- | ------------------------- | ------------------------------------------- |
| `GEMINI_API_KEY` | -                         | API key Google AI Studio (wajib untuk AI live) |
| `GEMINI_MODEL`   | `gemini-3.5-flash-lite`   | Model Gemini yang dipakai                   |
| `PORT`           | `5001`                    | Port server backend                         |
| `FRONTEND_URL`   | `http://localhost:5173`   | Origin yang diizinkan CORS (boleh dipisah koma) |
| `DB_PATH`        | `backend/data/masakyuk.db`| Lokasi file SQLite (opsional)               |

Tanpa `GEMINI_API_KEY`, fitur AI tetap berjalan memakai generator cadangan lokal.

### Pemilihan Model Gemini

Model default yang digunakan adalah `gemini-3.5-flash-lite` karena stabil dan cepat untuk key project ini. Jika ingin mengganti model:

1. Pastikan model tersedia untuk API key Anda dengan SDK `@google/genai`.
2. Update `GEMINI_MODEL` di `.env`, misalnya:
   - `gemini-3.5-flash`
   - `gemini-3.6-flash`
   - `gemini-3.7-flash`
   - `gemini-3.1-flash-lite`

Model `gemini-2.5-flash` dan `gemini-2.0-flash` kemungkinan mengembalikan 404 untuk key baru.

## Menjalankan Proyek

Prasyarat: Node.js 18+ dan npm.

```bash
npm run install:all
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5001/api/health

Script lain:

```bash
npm run dev:backend     # backend saja
npm run dev:frontend    # frontend saja
npm run build           # build frontend ke frontend/dist
npm run start           # jalankan backend produksi
```

Seed database manual (opsional, otomatis saat server start):

```bash
npm --prefix backend run db:init
```

## Pengujian

Buka `http://localhost:5173/test`, lalu klik "Jalankan Semua Uji". Halaman ini memverifikasi koneksi frontend ke seluruh endpoint backend, termasuk fallback AI.

Untuk pengujian cepat via terminal:

```bash
# Test AI dengan bahan spesifik
curl -X POST http://localhost:5001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"ingredients":"telur, tomat","servings":"2-3 porsi","difficulty":"Mudah","maxTime":"20 menit","dietary":"Umum"}'

# Test off-topic
curl -X POST http://localhost:5001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"ingredients":"komputer, laptop, hp"}'
```

## Deployment ke Vercel

1. Hubungkan repository ke Vercel.
2. Tambahkan Environment Variable: `GEMINI_API_KEY` (dan opsional `GEMINI_MODEL`, `FRONTEND_URL`).
3. `vercel.json` sudah mengatur build frontend (`frontend/dist`) dan meneruskan `/api/*` ke serverless function di `api/index.js`.

Catatan: pada Vercel, SQLite memakai `/tmp` yang bersifat sementara dan akan di-seed ulang saat cold start. Untuk data persisten jangka panjang, gunakan database eksternal.

## Batasan & Guardrail AI

- AI **hanya** boleh memakai bahan yang diinput pengguna di `bahanUtama`.
- Bahan tambahan (`bahanTambahan`) dibatasi hanya: air, garam, gula, minyak goreng, merica, lada, kaldu bubuk/kaldu.
- Input non-makanan, gibberish, atau off-topic akan ditolak dengan `reason: off_topic` dan pesan sopan.
- Jika respons AI berisi bahan asing, filter server-side akan menghapusnya sebelum dikirim ke frontend.
- Jika Gemini gagal (timeout, rate limit, model tidak tersedia, dsb.), sistem otomatis beralih ke fallback lokal yang juga mematuhi constraint bahan.

## Dokumentasi Tambahan

- [`backend/README.md`](backend/README.md) - detail API, environment, dan database.
- [`frontend/README.md`](frontend/README.md) - halaman, konfigurasi API, dan pengujian.

## Tim Pengembang

| Peran             | Nama                          |
| ----------------- | ----------------------------- |
| Project Manager   | Ahmad Rouf Fachrul Rozi       |
| UI/UX Designer    | Rafi'i Arif Nugroho           |
| Frontend Developer| Azizah Aulia R Hamid          |
| Backend Developer | March Dillo Kemal Hakim       |
| AI/API Developer  | Bilkis Aqilatusshakila        |
| Tester & Deployment | Deni Lestari                |
<br/>
#Dokumentasi Hasil pengujian menggunakan vites:
<br/>
<img width="1920" height="1200" alt="image" src="https://github.com/user-attachments/assets/46a02365-d66b-4afa-b055-a8275bdd3d24" />
<br/>
<br/>
npm run test:run
<br/>
<img width="1920" height="1200" alt="image" src="https://github.com/user-attachments/assets/29e6753c-a762-4cf5-8c9f-ea806e5e88c8" />
<br/>
Hasil tes : ke-22 tes dari 3 file yang berbeda LULUS SEMUA, dan tidak ada satu pun yang error (merah).
<br/>
npm run test:coverage
<br/>
<img width="1920" height="1200" alt="image" src="https://github.com/user-attachments/assets/aabc4764-60c2-4987-980d-77f83787cfab" />
<br/>
<img width="1920" height="1200" alt="image" src="https://github.com/user-attachments/assets/2b7d253b-0e00-4637-8e4a-26a3feef9d1d" />




# MasakYuk Backend

REST API Express untuk MasakYuk. Menyajikan data resep dan artikel dari SQLite, serta rekomendasi resep dari Google Gemini dengan fallback lokal.

## Teknologi

- Node.js + Express 4
- better-sqlite3 (database file lokal, otomatis di-seed)
- Zod (validasi input)
- express-rate-limit (proteksi endpoint AI)
- @google/genai (Gemini)

## Struktur

```
backend/
├── src/
│   ├── config/
│   │   ├── env.js         # Memuat backend/.env lalu root .env
│   │   ├── database.js    # Koneksi SQLite + skema + seeding
│   │   └── gemini.js      # Inisialisasi klien Gemini
│   ├── controllers/       # recipe, article, ai
│   ├── data/              # seed & akses data (recipes, articles, history, aiGuard, aiFallback)
│   ├── middleware/        # validate.js (Zod), rateLimiter.js
│   ├── routes/            # recipe.routes, article.routes, ai.routes
│   ├── scripts/initDb.js  # Seed manual
│   └── server.js          # Entry point
├── data/                  # File SQLite (dibuat otomatis, tidak di-commit)
├── .env.example
└── package.json
```

## Environment

Salin `.env.example` menjadi `.env` di root proyek (backend juga membaca `backend/.env` jika ada):

| Variabel         | Default                    | Keterangan                                  |
| ---------------- | -------------------------- | ------------------------------------------- |
| `GEMINI_API_KEY` | -                          | API key Google AI Studio (wajib untuk AI live) |
| `GEMINI_MODEL`   | `gemini-3.5-flash-lite`    | Model Gemini                                |
| `PORT`           | `5001`                     | Port server                                 |
| `FRONTEND_URL`   | `http://localhost:5173`    | Origin CORS (boleh dipisah koma)            |
| `DB_PATH`        | `backend/data/masakyuk.db` | Lokasi file SQLite (opsional)               |

Tanpa `GEMINI_API_KEY`, endpoint `/api/recommend` memakai generator cadangan lokal (`source: "fallback"`) yang tetap mematuhi constraint bahan.

Server memakai `trust proxy` (1 hop) agar rate limit membaca IP klien di belakang proxy Vercel/NGINX. Origin `*.vercel.app` dan `VERCEL_URL` otomatis diizinkan CORS, selain nilai `FRONTEND_URL`.

### Pemilihan Model Gemini

Model default adalah `gemini-3.5-flash-lite` karena stabil dan responsif untuk key project ini. Alternatif yang bisa dicoba:

- `gemini-3.5-flash`
- `gemini-3.6-flash`
- `gemini-3.7-flash`
- `gemini-3.1-flash-lite`

Model `gemini-2.5-flash` dan `gemini-2.0-flash` sering mengembalikan 404 untuk key baru.

## Script

```bash
npm run dev      # node --watch src/server.js
npm start        # node src/server.js
npm run db:init  # seed database manual
```

## Endpoint

| Method | Endpoint                    | Keterangan                          |
| ------ | --------------------------- | ----------------------------------- |
| GET    | `/api/health`               | Status server & konfigurasi Gemini  |
| GET    | `/api/recipes`              | Daftar resep (filter & pencarian)   |
| GET    | `/api/recipes/categories`   | Kategori + jumlah resep             |
| GET    | `/api/recipes/stats`        | Total resep & rata-rata waktu masak |
| GET    | `/api/recipes/:id`          | Detail resep (id atau slug)         |
| POST   | `/api/recipes`              | Tambah resep (validasi Zod)         |
| GET    | `/api/articles`             | Daftar artikel                      |
| GET    | `/api/articles/:id`         | Detail artikel (id atau slug)       |
| POST   | `/api/recommend`            | Rekomendasi AI (rate limit 10/menit)|
| GET    | `/api/recommend/history`    | Riwayat rekomendasi AI              |

Query `GET /api/recipes`: `category`, `search`, `difficulty`, `time` (`all|under20|20to40|over40`), `sortBy` (`popular|rating|fastest|calories`).

### Kontrak Output AI

`POST /api/recommend` dibatasi agar selalu bertema kuliner MasakYuk:

- System instruction menolak topik di luar memasak dan mengabaikan upaya mengubah peran/format.
- **Constraint bahan (sangat ketat)**:
  - `bahanUtama` hanya boleh berasal dari input user.
  - `bahanTambahan` hanya bumbu dasar: air, garam, gula, minyak goreng, merica, lada, kaldu bubuk/kaldu.
  - Server memverifikasi ulang dan membuang bahan asing sebelum respons dikirim (anti-halusinasi).
  - Langkah memasak juga disaring agar tidak menyebut bahan di luar input/bumbu dasar.
- Output dinormalisasi ke field tetap: `id, nama, deskripsi, waktu, porsi, kesulitan, kalori, cocokUntuk, bahanUtama, bahanTambahan, langkah, tipsChef`.
- Hasil tidak valid (tanpa nama/langkah/bahan dari input) dibuang.
- Input di luar konteks makanan/memasak → `422` `{ reason: "off_topic", message, recipes: [] }`.
- Input tidak valid (kosong/karakter aneh) → `400` dari validasi Zod.
- Bila Gemini gagal/timeout (30 detik), server memakai generator cadangan kuliner dan membalas `200` `source: "fallback"` dengan 3 resep valid.
- Suhu model `0.4` untuk hasil lebih konsisten.
- Log diagnostik `[Gemini Diagnostic]` muncul di terminal saat Gemini gagal, memudahkan deteksi 404/429/TIMEOUT.

## Catatan Database

- Skema dibuat otomatis saat server start. Resep dan artikel di-seed hanya jika tabel masih kosong.
- File SQLite memakai mode WAL (`masakyuk.db`, `masakyuk.db-wal`, `masakyuk.db-shm`), semuanya diabaikan Git.
- Pada Vercel, database memakai `/tmp` sehingga bersifat sementara dan di-seed ulang saat cold start.

## Uji Manual

```bash
curl http://localhost:5001/api/health
curl http://localhost:5001/api/recipes/stats
curl "http://localhost:5001/api/recipes?search=ayam"

# Input bahan spesifik
curl -X POST http://localhost:5001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"ingredients":"telur, tomat","servings":"2-3 porsi","difficulty":"Mudah","maxTime":"20 menit","dietary":"Umum"}'

# Input off-topic
curl -X POST http://localhost:5001/api/recommend \
  -H "Content-Type: application/json" \
  -d '{"ingredients":"komputer, laptop, hp"}'
```

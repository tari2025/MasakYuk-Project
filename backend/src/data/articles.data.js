import { getPool, initDatabase } from "../config/database.js";
import { RECIPES_DATA } from "./recipes.data.js";

export const ARTICLES_DATA = [
  {
    id: "artikel-1",
    slug: "tips-menyimpan-sayuran-tetap-segar-2-minggu",
    category: "Penyimpanan Bahan",
    title: "Rahasia Menyimpan Sayuran di Kulkas Tetap Segar & Garing Hingga 2 Minggu",
    author: "Chef Azizah",
    date: "12 Des 2026",
    readTime: "4 menit baca",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80",
    summary: "Sering mendapati sayuran layu dan membusuk setelah 3 hari di kulkas? Simak teknik pembungkusan dan pengaturan kelembapan wadah yang benar.",
    content: `
Menyimpan sayuran agar tetap segar, renyah, dan tidak cepat membusuk ternyata memiliki trik tersendiri. Kulkas rumah tangga sering kali mengalami fluktuasi kelembapan yang membuat sayuran berdaun cepat berlendir atau justru mengering.

### 1. Jangan Cuci Sayuran Daun Sebelum Masuk Kulkas
Air yang tertinggal pada sela-sela daun bayam, kangkung, atau sawi adalah pemicu utama pertumbuhan bakteri pembusuk. Biarkan sayuran kering. Jika sangat kotor, lap perlahan atau pastikan kering sempurna menggunakan salad spinner sebelum disimpan.

### 2. Gunakan Tisu Dapur (Paper Towel)
Bungkus sayuran hijau dengan kertas tisu dapur sebelum dimasukkan ke dalam kantong ziplock atau wadah kedap udara (food container). Tisu berfungsi menyerap kelembapan berlebih sekaligus menjaga daun tidak mengering karena udara dingin kulkas.

### 3. Tips Khusus untuk Wortel, Brokoli, & Daun Bawang
- **Wortel & Seledri**: Potong ujungnya, rendam dalam wadah berisi air bersih di kulkas, ganti air setiap 3 hari. Wortel akan tetap crunchy selama 3 minggu!
- **Daun Bawang & Seledri**: Letakkan tegak di gelas kaca dengan air setinggi 2 cm di bagian akarnya seperti bunga hias.
- **Cabai**: Buang tangkai cabai sebelum disimpan, alasi wadah dengan tisu kering, masukkan 1 siung bawang putih kupas sebagai anti-jamur alami.
    `,
    tips: [
      "Simpan cabai bersama 1 siung bawang putih kupas untuk mencegah jamur.",
      "Gunakan wadah kedap udara dengan alas tisu kering untuk sayuran daun.",
      "Pisahkan buah penghasil gas etilen (seperti pisang & apel) dari sayuran hijau."
    ]
  },
  {
    id: "artikel-2",
    slug: "teknik-menumis-sayur-tetap-hijau-cerah-dan-kriuk",
    category: "Tips Memasak",
    title: "Trik Menumis Sayur Restoran: Tetap Hijau Segar, Harum & Renyah 'Kriuk'",
    author: "Dillo Kuliner",
    date: "10 Des 2026",
    readTime: "5 menit baca",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=80",
    summary: "Pernah heran kenapa tumis kangkung atau brokoli di restoran warnanya tetap hijau menyala dan tidak lembek? Ini rahasia kompor dan waktunya.",
    content: `
Kunci utama dari tumisan yang menggugah selera adalah warna yang segar dan tekstur yang tidak layu berlebihan. Di restoran Chinese food atau seafood, teknik ini dikenal dengan pemanfaatan panas tinggi (stir-fry).

### 1. Panaskan Wajan Sampai Benar-benar Siap
Wajan harus panas sebelum minyak dimasukkan. Saat bumbu aromatik (bawang putih dan cabai) masuk, harus langsung mendesis harum. Jangan tumis bumbu terlalu lama dengan api kecil karena akan membuat minyak menyerap terlalu banyak.

### 2. Gunakan Api Besar dan Waktu Singkat
Sayuran seperti kangkung, sawi hijau, pokcoy, atau taoge hanya butuh waktu 1 hingga 2 menit di atas wajan berapi besar. Panas tinggi mengunci klorofil pada dinding sel daun sehingga warnanya tetap hijau terang.

### 3. Tambahkan Garam atau Sedikit Gula di Awal Menumis
Menaburkan sedikit garam saat menumis bawang membantu mengeluarkan aroma minyak atsiri dan menjaga klorofil daun tidak terurai oleh panas asam.
    `,
    tips: [
      "Potong sayuran dengan ukuran seragam agar tingkat kematangan merata.",
      "Jangan beri air terlalu banyak; uap dari sayuran segar sudah cukup melayukan daun.",
      "Angkat tumisan selagi masih 90% matang, sisa panas wajan akan mematangkan sempurna di piring saji."
    ]
  },
  {
    id: "artikel-3",
    slug: "panduan-dasar-bumbu-dapur-nusantara",
    category: "Info Kuliner",
    title: "Mengenal 'Bumbu Dasar' Masakan Indonesia: Putih, Merah, & Kuning",
    author: "Chef Azizah",
    date: "08 Des 2026",
    readTime: "6 menit baca",
    image: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80",
    summary: "Stok 3 bumbu dasar ini di kulkas, kamu bisa memasak puluhan masakan Nusantara dalam waktu kurang dari 15 menit setiap hari!",
    content: `
Salah satu rahasia dapur hemat waktu bagi para koki rumahan dan anak kos adalah menyiapkan **bumbu dasar** di awal minggu (meal prep).

### 1. Bumbu Dasar Putih
- **Komposisi**: Bawang merah, bawang putih, kemiri sangrai, sedikit ketumbar, garam, dan minyak.
- **Cocok Untuk**: Sayur lodeh putih, opor ayam, rawon putih, semur, tumisan sayur, mie goreng, dan bacem.

### 2. Bumbu Dasar Merah
- **Komposisi**: Bumbu dasar putih + cabai merah keriting, cabai rawit, dan tomat matang.
- **Cocok Untuk**: Balado telur/terong, sambal goreng ati, rica-rica, bumbu rujak, nasi goreng pedas, dan tumisan pedas.

### 3. Bumbu Dasar Kuning
- **Komposisi**: Bumbu dasar putih + kunyit bakar, jahe, dan lengkuas.
- **Cocok Untuk**: Soto ayam/daging, pesmol ikan, ayam ungkep goreng berempah, sayur asem kuning, dan gulai gurih.
    `,
    tips: [
      "Tumis bumbu halus dengan minyak hingga matang tanak sebelum disimpan di toples kaca.",
      "Gunakan sendok bersih kering saat mengambil bumbu agar tahan hingga 1 bulan di chiller.",
      "Tambahkan daun salam dan serai segar saat memasak makanan utama untuk aroma terbaik."
    ]
  },
  {
    id: "artikel-4",
    slug: "cara-menyimpan-daging-dan-ikan-higienis-di-freezer",
    category: "Penyimpanan Bahan",
    title: "Cara Tepat Menyimpan Daging & Ikan di Freezer Tanpa Freezer Burn",
    author: "Rafi'i",
    date: "05 Des 2026",
    readTime: "4 menit baca",
    image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=1000&q=80",
    summary: "Daging berubah warna pucat dan berbau aneh di freezer? Pelajari porsi meal-prep dan teknik pembungkusan kedap udara.",
    content: `
Membekukan bahan hewani seperti ayam, sapi, dan ikan laut merupakan cara efektif memperpanjang umur bahan makanan. Namun jika salah metode, bahan akan mengalami *freezer burn* (kehilangan cairan seluler dan mengering).

### 1. Bagi Berdasarkan Porsi Sekali Masak (Single Serving)
Jangan pernah membekukan 1 kilogram daging utuh jika Anda hanya akan memasak 200 gram. Daging yang dicairkan (*thawing*) lalu dibekukan kembali akan kehilangan sari daging dan rentan terkontaminasi kuman.

### 2. Jangan Cuci Daging Sapi Sebelum Masuk Freezer
Daging sapi segar tidak perlu dicuci air karena bakteri pada air mentah justru akan terperangkap. Cukup lap dengan kitchen towel bersih jika ada kotoran luar. Sebaliknya, ikan harus disiangi (buang insang dan isi perut) serta dicuci bersih lalu ditiriskan kering.

### 3. Teknik Pembungkus Dobel (Plastic Wrap + Ziplock)
Keluarkan udara sebanyak mungkin dari kantong sebelum ditutup rapat. Udara yang terjebak di dalam wadah adalah biang terbentuknya kristal es perusak tekstur daging.
    `,
    tips: [
      "Beri label tanggal penyimpanan pada setiap wadah beku.",
      "Cairkan daging di kulkas bawah (chiller) semalam sebelumnya, hindari merendam air panas langsung.",
      "Ikan segar yang dibekukan dengan benar tahan lezat hingga 2 bulan di suhu -18°C."
    ]
  }
];

function parseTips(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      return JSON.parse(val);
    } catch {
      return [];
    }
  }
  return [];
}

async function ensureArticlesInitialized() {
  await initDatabase(RECIPES_DATA, ARTICLES_DATA);
  return getPool();
}

function mapRowToArticle(row) {
  if (!row) return null;
  return {
    ...row,
    tips: parseTips(row.tips),
  };
}

export async function getAllArticles() {
  await ensureArticlesInitialized();
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM articles ORDER BY id ASC");
  if (rows.length === 0) return ARTICLES_DATA;
  return rows.map(mapRowToArticle);
}

export async function findArticleByIdOrSlug(idOrSlug) {
  await ensureArticlesInitialized();
  const pool = getPool();
  const q = String(idOrSlug).trim().toLowerCase();
  const { rows } = await pool.query(
    "SELECT * FROM articles WHERE LOWER(id) = $1 OR LOWER(slug) = $1 LIMIT 1",
    [q]
  );
  if (rows[0]) return mapRowToArticle(rows[0]);
  return ARTICLES_DATA.find(
    (a) =>
      (a.id && a.id.toLowerCase() === q) ||
      (a.slug && a.slug.toLowerCase() === q)
  );
}

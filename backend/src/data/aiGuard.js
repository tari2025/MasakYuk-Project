// Guardrail tema kuliner & constraint bahan untuk MasakYuk AI.

// Bumbu dasar yang boleh muncul di bahanTambahan walau tidak diinput user.
export const BASIC_SEASONINGS = [
  "air",
  "garam",
  "gula",
  "minyak",
  "minyak goreng",
  "merica",
  "lada",
  "kaldu",
  "kaldu bubuk",
];

// Kata kunci bahan/makanan (dicocokkan per kata utuh, bukan substring).
const FOOD_KEYWORDS = [
  "nasi",
  "beras",
  "mie",
  "bihun",
  "kwetiau",
  "telur",
  "ayam",
  "bebek",
  "daging",
  "sapi",
  "kambing",
  "ikan",
  "udang",
  "cumi",
  "kerang",
  "kepiting",
  "tahu",
  "tempe",
  "oncom",
  "sayur",
  "bayam",
  "kangkung",
  "sawi",
  "pakcoy",
  "pokcoy",
  "wortel",
  "kentang",
  "tomat",
  "terong",
  "terung",
  "labu",
  "jagung",
  "buncis",
  "kacang",
  "kol",
  "kubis",
  "brokoli",
  "jamur",
  "seledri",
  "bawang",
  "cabai",
  "cabe",
  "lombok",
  "jahe",
  "kunyit",
  "lengkuas",
  "serai",
  "daun",
  "kemangi",
  "ketumbar",
  "merica",
  "lada",
  "pala",
  "cengkeh",
  "santan",
  "kelapa",
  "susu",
  "keju",
  "mentega",
  "margarin",
  "tepung",
  "gula",
  "garam",
  "minyak",
  "kecap",
  "saus",
  "sambal",
  "pasta",
  "roti",
  "buah",
  "apel",
  "pisang",
  "jeruk",
  "mangga",
  "alpukat",
  "pepaya",
  "semangka",
  "melon",
  "anggur",
  "stroberi",
  "nanas",
  "salak",
  "duku",
  "rambutan",
  "durian",
  "taoge",
  "toge",
  "tauge",
  "petai",
  "jengkol",
  "pare",
  "oyong",
  "gambas",
  "nangka",
  "singkong",
  "ubi",
  "talas",
  "sagu",
  "maizena",
  "agar",
  "cokelat",
  "vanili",
  "ragi",
  "sosis",
  "bakso",
  "nugget",
  "kornet",
  "bumbu",
  "kaldu",
  "penyedap",
  "air",
  "teh",
  "kopi",
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasWholeWord(text, keyword) {
  return new RegExp(`(^|[^a-z])${escapeRegex(keyword)}([^a-z]|$)`).test(text);
}

/**
 * Apakah input mengandung minimal satu bahan/makanan yang dikenal?
 * Dipakai untuk menolak input acak / non-makanan saat AI tidak tersedia.
 */
export function isCulinaryInput(text) {
  const normalized = String(text || "").toLowerCase();
  if (!normalized.trim()) return false;
  return FOOD_KEYWORDS.some((keyword) => hasWholeWord(normalized, keyword));
}

/** Pecah daftar bahan user menjadi array bersih. */
export function splitIngredientList(text) {
  return String(text || "")
    .split(/[,+\n;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Bahan dianggap bumbu dasar bila memuat salah satu kata kunci bumbu dasar. */
export function isBasicSeasoning(name) {
  const normalized = String(name || "").toLowerCase();
  return BASIC_SEASONINGS.some((keyword) => normalized.includes(keyword));
}

/**
 * Bersihkan item bahan dari kata penjelas (mis. "2 butir telur" -> "telur").
 * Mengembalikan array pasangan [rawItem, normalizedItem].
 */
export function normalizeIngredientItems(text) {
  return splitIngredientList(text).map((raw) => {
    const normalized = raw
      .toLowerCase()
      .replace(/\b\d+\s*(gram|kg|ons|butir|siung|sendok|sdm|sdt|cup|mangkuk|piring|buah|lembar|potong|iris)\b/gi, "")
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return { raw, normalized };
  });
}

/**
 * Cocokkan nama bahan output AI dengan daftar input user.
 * Lebih longgar dari exact match, tapi tetap mengharuskan minimal satu kata inti input muncul.
 */
export function matchesInput(name, inputList) {
  const normalizedName = String(name || "").toLowerCase().trim();
  if (normalizedName.length < 2) return false;

  const normalizedInputs = normalizeIngredientItems(inputList.join(", "));

  return normalizedInputs.some(({ raw, normalized }) => {
    const input = String(raw || "").toLowerCase().trim();
    const inputNorm = normalized.toLowerCase().trim();
    if (input.length < 2 && inputNorm.length < 2) return false;

    // Exact atau substring sederhana.
    if (
      normalizedName === input ||
      normalizedName.includes(input) ||
      input.includes(normalizedName)
    )
      return true;

    // Cocokkan berdasarkan kata inti yang dinormalisasi.
    const nameWords = normalizedName.split(/\s+/).filter((w) => w.length >= 3);
    const inputWords = inputNorm.split(/\s+/).filter((w) => w.length >= 3);
    return inputWords.some((iw) =>
      nameWords.some((nw) => nw === iw || nw.includes(iw) || iw.includes(nw))
    );
  });
}

/**
 * Periksa apakah input mengandung karakter aneh/tidak masuk akal yang jelas bukan bahan.
 * Hanya penandaan kasar; validasi ketat tetap di controller.
 */
export function isGibberishInput(text) {
  const normalized = String(text || "").trim();
  if (!normalized) return true;
  // Terlalu banyak karakter non-huruf/non-angka (kecuali pemisah umum) dianggap tidak valid.
  const invalidCharCount = (normalized.match(/[^a-zA-Z0-9\u00C0-\u024F\s,;+\-]/g) || []).length;
  const totalCharCount = normalized.replace(/\s/g, "").length;
  if (totalCharCount > 0 && invalidCharCount / totalCharCount > 0.5) return true;
  // Terlalu panjang tanpa spasi/koma (kemungkinan spam).
  if (normalized.length > 60 && !/[\s,;]/g.test(normalized)) return true;
  return false;
}

/**
 * Deteksi input di luar konteks memasak dengan daftar kata non-makanan umum.
 */
const NON_FOOD_KEYWORDS = [
  "komputer",
  "laptop",
  "hp",
  "handphone",
  "mobil",
  "motor",
  "sepeda",
  "baju",
  "celana",
  "sepatu",
  "tas",
  "kertas",
  "plastik",
  "besi",
  "kayu",
  "batu",
  "pasir",
  "semen",
  "cat",
  "oli",
  "baterai",
  "kabel",
  "monitor",
  "tv",
  "televisi",
  "meja",
  "kursi",
  "pintu",
  "jendela",
  "rumah",
  "gedung",
  "jalan",
  "sungai",
  "gunung",
  "pantai",
  "politik",
  "ekonomi",
  "saham",
  "crypto",
  "bitcoin",
  "pemilu",
  "presiden",
  "virus",
  "malware",
  "hack",
  "coding",
  "program",
  "database",
];

export function isNonCulinaryInput(text) {
  const normalized = String(text || "").toLowerCase();
  if (!normalized.trim()) return true;
  return NON_FOOD_KEYWORDS.some((keyword) => hasWholeWord(normalized, keyword));
}

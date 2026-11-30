import { CATEGORIES_DATA } from '../data/recipes';
import { ARTICLES_DATA } from '../data/articles';
import { generateSmartAiRecipe } from '../data/aiMock';

// Menggunakan proxy Vite (/api -> http://localhost:5001) saat dev, atau VITE_API_URL jika diatur
const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Mengambil daftar kategori resep dari REST API backend (SQLite).
 */
export async function getCategories() {
  try {
    const res = await fetch(`${API_BASE}/recipes/categories`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || CATEGORIES_DATA;
  } catch (err) {
    console.warn('API getCategories gagal, menggunakan kategori default:', err.message);
    return CATEGORIES_DATA;
  }
}

/**
 * Mengambil statistik resep (jumlah & rata-rata waktu masak) dari backend.
 */
export async function getRecipeStats() {
  try {
    const res = await fetch(`${API_BASE}/recipes/stats`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || { total: 0, avgMinutes: 0 };
  } catch (err) {
    console.warn('API getRecipeStats gagal:', err.message);
    return { total: 0, avgMinutes: 0 };
  }
}

/**
 * Mengambil daftar resep dari REST API backend (SQLite).
 */
export async function getRecipes(params = {}) {
  try {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'all') query.set('category', params.category);
    if (params.search) query.set('search', params.search);
    if (params.difficulty && params.difficulty !== 'all') query.set('difficulty', params.difficulty);
    if (params.time && params.time !== 'all') query.set('time', params.time);
    if (params.sortBy) query.set('sortBy', params.sortBy);

    const qs = query.toString();
    const res = await fetch(`${API_BASE}/recipes${qs ? `?${qs}` : ''}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.warn('API getRecipes gagal:', err.message);
    return [];
  }
}

/**
 * Mengambil detail resep berdasarkan ID atau slug dari backend (SQLite).
 */
export async function getRecipeById(idOrSlug) {
  try {
    const res = await fetch(`${API_BASE}/recipes/${encodeURIComponent(idOrSlug)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.warn(`API getRecipeById(${idOrSlug}) gagal:`, err.message);
    return null;
  }
}

/**
 * Mengambil detail artikel berdasarkan ID atau slug.
 */
export async function getArticleById(idOrSlug) {
  try {
    const res = await fetch(`${API_BASE}/articles/${encodeURIComponent(idOrSlug)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || null;
  } catch (err) {
    console.warn(`API getArticleById(${idOrSlug}) gagal:`, err.message);
    return null;
  }
}

/**
 * Menambahkan resep baru ke backend (tersimpan persisten di SQLite).
 */
export async function createRecipe(recipeData) {
  const res = await fetch(`${API_BASE}/recipes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recipeData)
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || `HTTP ${res.status}`);
  }
  return json;
}

/**
 * Mengambil daftar artikel dari backend.
 */
export async function getArticles() {
  try {
    const res = await fetch(`${API_BASE}/articles`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || ARTICLES_DATA;
  } catch (err) {
    console.warn('API getArticles gagal, menggunakan fallback lokal:', err.message);
    return ARTICLES_DATA;
  }
}

/**
 * Meminta rekomendasi resep dari Gemini AI melalui backend.
 */
export async function getAiRecommendations(payload) {
  let res;
  try {
    res = await fetch(`${API_BASE}/recommend`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('Network issue ke backend AI, beralih ke generator cerdas:', err.message);
    return {
      source: 'smart-fallback',
      recipes: generateSmartAiRecipe(payload.ingredients, payload),
      message: 'Backend tidak terjangkau, memakai generator lokal.'
    };
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  // Input di luar konteks: jangan paksakan resep, tampilkan pesan sopan.
  if (data && data.reason === 'off_topic') {
    return {
      source: 'off_topic',
      offTopic: true,
      recipes: [],
      message: data.message || 'Input di luar konteks memasak.'
    };
  }

  // Input tidak valid (mis. kosong/karakter aneh) dari validasi backend.
  if (res.status === 400) {
    return {
      source: 'invalid',
      invalid: true,
      recipes: [],
      message: data?.message || 'Input tidak valid. Silakan periksa bahan yang dimasukkan.'
    };
  }

  if (res.ok && data && Array.isArray(data.recipes) && data.recipes.length > 0) {
    return {
      source: data.source || 'gemini-live',
      recipes: data.recipes,
      message: data.message
    };
  }

  // Error server / respons kosong: generator lokal bertema kuliner.
  console.warn('Backend AI tidak mengembalikan resep, memakai generator lokal:', data?.message);
  return {
    source: 'smart-fallback',
    recipes: generateSmartAiRecipe(payload.ingredients, payload),
    message: data?.message || 'Memakai generator lokal.'
  };
}

/**
 * Mengambil riwayat rekomendasi AI yang tersimpan di SQLite backend.
 */
export async function getAiHistory(limit = 20) {
  try {
    const res = await fetch(`${API_BASE}/recommend/history?limit=${limit}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    return json.data || [];
  } catch (err) {
    console.warn('API getAiHistory gagal:', err.message);
    return [];
  }
}

import React, { useState } from 'react';
import { CheckCircle2, XCircle, Loader2, PlayCircle, FlaskConical } from 'lucide-react';
import {
  getRecipes,
  getCategories,
  getRecipeStats,
  getRecipeById,
  getArticles,
  getArticleById,
  getAiRecommendations,
} from '../services/api';

const STATUS = {
  idle: 'idle',
  running: 'running',
  pass: 'pass',
  fail: 'fail',
};

function buildInitialCases() {
  return [
    {
      id: 'recipes',
      name: 'Ambil daftar resep (GET /api/recipes)',
      run: async () => {
        const data = await getRecipes();
        if (!Array.isArray(data) || data.length === 0) throw new Error('Daftar resep kosong.');
        return `${data.length} resep diterima.`;
      },
    },
    {
      id: 'categories',
      name: 'Ambil kategori (GET /api/recipes/categories)',
      run: async () => {
        const data = await getCategories();
        if (!Array.isArray(data) || data.length === 0) throw new Error('Kategori kosong.');
        return `${data.length} kategori diterima.`;
      },
    },
    {
      id: 'stats',
      name: 'Statistik resep (GET /api/recipes/stats)',
      run: async () => {
        const data = await getRecipeStats();
        if (!data || !data.total) throw new Error('Statistik tidak valid.');
        return `${data.total} resep, rata-rata ${data.avgMinutes} menit.`;
      },
    },
    {
      id: 'detail',
      name: 'Detail resep (GET /api/recipes/:id)',
      run: async () => {
        const list = await getRecipes();
        const first = list[0];
        if (!first) throw new Error('Tidak ada resep untuk diuji.');
        const data = await getRecipeById(first.slug || first.id);
        if (!data || !Array.isArray(data.steps) || data.steps.length === 0) {
          throw new Error('Detail resep tidak lengkap.');
        }
        return `Detail "${data.title}" dengan ${data.steps.length} langkah.`;
      },
    },
    {
      id: 'search',
      name: 'Pencarian & filter resep (query)',
      run: async () => {
        const data = await getRecipes({ search: 'ayam' });
        if (!Array.isArray(data)) throw new Error('Respon pencarian tidak valid.');
        return `${data.length} resep cocok untuk kata kunci "ayam".`;
      },
    },
    {
      id: 'articles',
      name: 'Ambil artikel (GET /api/articles)',
      run: async () => {
        const data = await getArticles();
        if (!Array.isArray(data) || data.length === 0) throw new Error('Artikel kosong.');
        return `${data.length} artikel diterima.`;
      },
    },
    {
      id: 'article-detail',
      name: 'Detail artikel (GET /api/articles/:id)',
      run: async () => {
        const list = await getArticles();
        const first = list[0];
        if (!first) throw new Error('Tidak ada artikel untuk diuji.');
        const data = await getArticleById(first.slug || first.id);
        if (!data || !data.content) throw new Error('Konten artikel tidak lengkap.');
        return `Artikel "${data.title}" memiliki konten.`;
      },
    },
    {
      id: 'ai',
      name: 'Rekomendasi AI (POST /api/recommend, fallback aman)',
      run: async () => {
        const res = await getAiRecommendations({
          ingredients: 'telur, bawang merah, cabai',
          servings: '2-3 porsi',
          difficulty: 'Mudah',
          maxTime: '20 menit',
          dietary: 'Semua',
        });
        if (!res || !Array.isArray(res.recipes) || res.recipes.length === 0) {
          throw new Error('Tidak ada rekomendasi AI.');
        }
        const label = res.source === 'gemini-live' ? 'Gemini' : 'cadangan lokal';
        return `${res.recipes.length} resep dari ${label}.`;
      },
    },
    {
      id: 'ai-offtopic',
      name: 'Tolak input di luar konteks (POST /api/recommend)',
      run: async () => {
        const res = await getAiRecommendations({
          ingredients: 'asdf qwerty 123',
          servings: '2-3 porsi',
        });
        if (!res || !res.offTopic) {
          throw new Error('Input acak tidak ditolak sebagai di luar konteks.');
        }
        return res.message || 'Input acak ditolak dengan pesan sopan.';
      },
    },
    {
      id: 'ai-invalid',
      name: 'Tolak input tidak valid (karakter aneh)',
      run: async () => {
        const res = await getAiRecommendations({
          ingredients: '!!!@@@',
          servings: '2-3 porsi',
        });
        if (!res || (!res.invalid && !res.offTopic)) {
          throw new Error('Input tidak valid tidak ditolak dengan benar.');
        }
        return res.message || 'Input tidak valid ditolak dengan pesan.';
      },
    },
  ];
}

export default function TestPage() {
  const [results, setResults] = useState({});
  const [runningAll, setRunningAll] = useState(false);
  const cases = buildInitialCases();

  const runCase = async (testCase) => {
    setResults((prev) => ({
      ...prev,
      [testCase.id]: { status: STATUS.running, message: 'Menjalankan...' },
    }));
    try {
      const message = await testCase.run();
      setResults((prev) => ({
        ...prev,
        [testCase.id]: { status: STATUS.pass, message },
      }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [testCase.id]: { status: STATUS.fail, message: err.message || 'Gagal.' },
      }));
    }
  };

  const runAll = async () => {
    setRunningAll(true);
    for (const testCase of cases) {
      await runCase(testCase);
    }
    setRunningAll(false);
  };

  const passed = cases.filter((c) => results[c.id]?.status === STATUS.pass).length;
  const failed = cases.filter((c) => results[c.id]?.status === STATUS.fail).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF4EC] text-[#264436] text-xs font-bold border border-[#CDDCCD]">
          <FlaskConical className="w-3.5 h-3.5 text-[#4A7C59]" />
          <span>Skenario Uji</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#1E352A]">
          Pengujian Fungsional
        </h1>
        <p className="text-sm sm:text-base text-[#547154] leading-relaxed">
          Jalankan skenario uji untuk memastikan frontend dan backend saling terhubung dengan benar.
        </p>
      </div>

      <div className="bg-[#FAF8F2] rounded-3xl p-6 sm:p-8 border border-[#DDE7DC] shadow-soft space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#547154]">
            Lulus: <strong className="text-[#264436]">{passed}</strong> · Gagal:{' '}
            <strong className="text-[#E75A47]">{failed}</strong> · Total: {cases.length}
          </div>
          <button
            onClick={runAll}
            disabled={runningAll}
            className={`inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm transition-all ${
              runningAll
                ? 'bg-[#CDDCCD] text-[#6C8C6C] cursor-not-allowed'
                : 'bg-[#264436] text-white hover:bg-[#1E352A] active:scale-95'
            }`}
          >
            {runningAll ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <PlayCircle className="w-4 h-4 text-[#A8C5A8]" />
            )}
            <span>{runningAll ? 'Menjalankan...' : 'Jalankan Semua Uji'}</span>
          </button>
        </div>

        <div className="space-y-3">
          {cases.map((testCase) => {
            const result = results[testCase.id] || { status: STATUS.idle };
            return (
              <div
                key={testCase.id}
                className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-white border border-[#E5EDE5]"
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {result.status === STATUS.pass && (
                      <CheckCircle2 className="w-5 h-5 text-[#4A7C59]" />
                    )}
                    {result.status === STATUS.fail && (
                      <XCircle className="w-5 h-5 text-[#E75A47]" />
                    )}
                    {result.status === STATUS.running && (
                      <Loader2 className="w-5 h-5 text-[#264436] animate-spin" />
                    )}
                    {result.status === STATUS.idle && (
                      <div className="w-5 h-5 rounded-full border-2 border-[#CDDCCD]" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1E352A]">{testCase.name}</p>
                    {result.message && (
                      <p
                        className={`text-xs mt-0.5 ${
                          result.status === STATUS.fail ? 'text-[#E75A47]' : 'text-[#547154]'
                        }`}
                      >
                        {result.message}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => runCase(testCase)}
                  className="px-3 py-1.5 rounded-full bg-[#EBF4EC] text-[#264436] text-xs font-bold hover:bg-[#CDDCCD] transition-colors"
                >
                  Jalankan
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

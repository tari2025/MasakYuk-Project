import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation, useParams } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import RecipesPage from './pages/RecipesPage';
import RecipeDetailPage from './pages/RecipeDetailPage';
import AiPage from './pages/AiPage';
import ArticlesPage from './pages/ArticlesPage';
import BookmarksPage from './pages/BookmarksPage';
import TestPage from './pages/TestPage';
import { getRecipes, getRecipeById } from './services/api';
import { Search, X, Sparkles } from 'lucide-react';

const PAGE_ROUTES = {
  home: '/',
  recipes: '/recipes',
  ai: '/ai',
  articles: '/articles',
  bookmarks: '/bookmarks',
  test: '/test',
};

function RecipeDetailRoute({
  recipes,
  selectedRecipe,
  bookmarks,
  onBack,
  onToggleBookmark,
  onShowToast,
}) {
  const { idOrSlug } = useParams();
  const [resolvedRecipe, setResolvedRecipe] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setResolvedRecipe(null);
    setNotFound(false);
  }, [idOrSlug]);

  useEffect(() => {
    const fromState =
      (selectedRecipe &&
        (selectedRecipe.id === idOrSlug || selectedRecipe.slug === idOrSlug) &&
        selectedRecipe) ||
      recipes.find((r) => r.id === idOrSlug || r.slug === idOrSlug) ||
      bookmarks.find((r) => r.id === idOrSlug || r.slug === idOrSlug);

    if (fromState) {
      setResolvedRecipe(fromState);
      setNotFound(false);
      return;
    }

    let isMounted = true;
    getRecipeById(idOrSlug).then((data) => {
      if (!isMounted) return;
      if (data) {
        setResolvedRecipe(data);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [idOrSlug, selectedRecipe, recipes, bookmarks]);

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#1E352A]">
          Resep Tidak Ditemukan
        </h1>
        <p className="text-sm text-[#547154]">
          Resep yang kamu cari tidak tersedia atau sudah dihapus.
        </p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-full bg-[#264436] text-white text-xs font-bold hover:bg-[#1E352A]"
        >
          Kembali ke Daftar Resep
        </button>
      </div>
    );
  }

  if (!resolvedRecipe) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center text-sm text-[#547154]">
        Memuat resep...
      </div>
    );
  }

  return (
    <RecipeDetailPage
      recipe={resolvedRecipe}
      onBack={onBack}
      isBookmarked={bookmarks.some((b) => b.id === resolvedRecipe.id)}
      onToggleBookmark={onToggleBookmark}
      onShowToast={onShowToast}
    />
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [articleToOpen, setArticleToOpen] = useState(null);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [modalSearchQuery, setModalSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null);

  // Persistent bookmarks from localStorage
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('masakyuk_bookmarks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Load recipes from SQLite backend (Single Source of Truth)
  useEffect(() => {
    let isMounted = true;
    getRecipes().then((data) => {
      if (isMounted && Array.isArray(data)) {
        setRecipes(data);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('masakyuk_bookmarks', JSON.stringify(bookmarks));
    } catch (e) {
      console.warn('Could not save to localStorage', e);
    }
  }, [bookmarks]);

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/') return 'home';
    if (path === '/recipes') return 'recipes';
    if (path.startsWith('/recipes/')) return 'detail';
    if (path === '/ai') return 'ai';
    if (path === '/articles') return 'articles';
    if (path === '/bookmarks') return 'bookmarks';
    if (path === '/test') return 'test';
    return 'home';
  };

  const currentPage = getCurrentPage();

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleNavigate = (page, options = {}) => {
    if (options.category) {
      setCategoryFilter(options.category);
    } else if (page === 'recipes') {
      setCategoryFilter('all');
    }
    if (options.articleId) {
      setArticleToOpen(options.articleId);
    }
    const targetPath = PAGE_ROUTES[page] || '/';
    navigate(targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecipe = (recipe) => {
    setSelectedRecipe(recipe);
    const identifier = recipe.slug || recipe.id;
    navigate(`/recipes/${encodeURIComponent(identifier)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleBookmark = (recipe) => {
    const exists = bookmarks.some((b) => b.id === recipe.id);
    if (exists) {
      setBookmarks(bookmarks.filter((b) => b.id !== recipe.id));
      showToast(`Resep "${recipe.title || recipe.nama}" dihapus dari favorit.`);
    } else {
      setBookmarks([...bookmarks, recipe]);
      showToast(`Resep "${recipe.title || recipe.nama}" ditambahkan ke favorit!`);
    }
  };

  // Quick modal search filter (menggunakan data dari API backend)
  const modalSearchResults = recipes
    .filter((r) => {
      if (!modalSearchQuery.trim()) return false;
      const q = modalSearchQuery.toLowerCase();
      const titleMatch = r.title?.toLowerCase().includes(q);
      const subMatch = (r.subtitle || '').toLowerCase().includes(q);
      const ingMatch = (r.ingredients || []).some((ing) =>
        ing.name?.toLowerCase().includes(q)
      );
      return titleMatch || subMatch || ingMatch;
    })
    .slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#1E352A] selection:bg-[#CDDCCD] selection:text-[#1E352A]">
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#264436] text-[#FAF8F2] px-5 py-3 rounded-2xl shadow-float border border-[#4A7C59] flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-slideUp">
          <Sparkles className="w-4 h-4 text-[#A8C5A8]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Navbar */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        favoritesCount={bookmarks.length}
        onOpenSearch={() => setSearchModalOpen(true)}
      />

      {/* Main Pages Content (React Router) */}
      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                recipes={recipes}
                onNavigate={handleNavigate}
                onSelectRecipe={handleSelectRecipe}
                bookmarks={bookmarks}
                onToggleBookmark={toggleBookmark}
              />
            }
          />
          <Route
            path="/recipes"
            element={
              <RecipesPage
                onSelectRecipe={handleSelectRecipe}
                bookmarks={bookmarks}
                onToggleBookmark={toggleBookmark}
                onNavigate={handleNavigate}
                initialCategory={categoryFilter}
              />
            }
          />
          <Route
            path="/recipes/:idOrSlug"
            element={
              <RecipeDetailRoute
                recipes={recipes}
                selectedRecipe={selectedRecipe}
                bookmarks={bookmarks}
                onBack={() => handleNavigate('recipes')}
                onToggleBookmark={toggleBookmark}
                onShowToast={showToast}
              />
            }
          />
          <Route
            path="/ai"
            element={
              <AiPage
                onSelectRecipe={handleSelectRecipe}
                onSaveCustomRecipe={(r) => {
                  setBookmarks((prev) =>
                    prev.some((b) => b.id === r.id) ? prev : [r, ...prev]
                  );
                  setRecipes((prev) =>
                    prev.some((x) => x.id === r.id) ? prev : [r, ...prev]
                  );
                }}
                onShowToast={showToast}
              />
            }
          />
          <Route
            path="/articles"
            element={
              <ArticlesPage
                initialArticleId={articleToOpen}
                onShowToast={showToast}
              />
            }
          />
          <Route
            path="/bookmarks"
            element={
              <BookmarksPage
                bookmarks={bookmarks}
                onSelectRecipe={handleSelectRecipe}
                onToggleBookmark={toggleBookmark}
                onNavigate={handleNavigate}
              />
            }
          />
          <Route path="/test" element={<TestPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Global Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Global Quick Search Modal */}
      {searchModalOpen && (
        <div
          onClick={() => setSearchModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 sm:pt-28 p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FAF8F2] rounded-3xl max-w-2xl w-full border border-[#CDDCCD] shadow-float p-5 sm:p-6 space-y-4 animate-scaleIn"
          >
            <div className="flex items-center gap-3 border-b border-[#E5EDE5] pb-3">
              <Search className="w-5 h-5 text-[#4A7C59]" />
              <input
                type="text"
                autoFocus
                value={modalSearchQuery}
                onChange={(e) => setModalSearchQuery(e.target.value)}
                placeholder="Ketik nama masakan atau bahan..."
                className="w-full bg-transparent outline-none text-base text-[#1E352A] placeholder:text-[#8FAA8F] font-medium"
              />
              <button
                onClick={() => setSearchModalOpen(false)}
                className="p-1 rounded-full text-[#6C8C6C] hover:text-[#1E352A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results in Modal */}
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {modalSearchResults.length > 0 ? (
                modalSearchResults.map((rec) => (
                  <div
                    key={rec.id}
                    onClick={() => {
                      handleSelectRecipe(rec);
                      setSearchModalOpen(false);
                      setModalSearchQuery('');
                    }}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[#EBF4EC] cursor-pointer transition-colors"
                  >
                    <img
                      src={rec.image}
                      alt={rec.title}
                      className="w-12 h-12 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-[#1E352A]">{rec.title}</h4>
                      <p className="text-xs text-[#547154] line-clamp-1">{rec.subtitle}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#4A7C59] bg-white px-2.5 py-1 rounded-full border border-[#CDDCCD]">
                      {rec.category}
                    </span>
                  </div>
                ))
              ) : modalSearchQuery.trim() ? (
                <div className="text-center py-8 text-xs text-[#6C8C6C]">
                  Tidak ada resep ditemukan untuk "{modalSearchQuery}".
                </div>
              ) : (
                <div className="text-xs text-[#547154] py-2">
                  <span className="font-semibold block mb-2">Pencarian Populer:</span>
                  <div className="flex flex-wrap gap-2">
                    {['Nasi Goreng', 'Ayam Bakar', 'Tumis Kangkung', 'Sayur Asem', 'Omelet'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => setModalSearchQuery(tag)}
                        className="px-3 py-1 rounded-full bg-[#EBF4EC] text-[#264436] font-medium hover:bg-[#CDDCCD]"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-[#E5EDE5] flex items-center justify-between text-xs text-[#6C8C6C]">
              <span>Tekan Esc atau klik di luar untuk menutup</span>
              <button
                onClick={() => {
                  setSearchModalOpen(false);
                  handleNavigate('ai');
                }}
                className="text-[#264436] font-bold hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#4A7C59]" />
                <span>Cari resep dengan AI</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

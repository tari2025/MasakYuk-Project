import {
  getAllRecipes,
  findRecipeByIdOrSlug,
  addRecipe,
  getCategoriesWithCounts,
  getRecipeStats,
} from "../data/recipes.data.js";

export async function getStats(req, res, next) {
  try {
    const stats = await getRecipeStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCategories(req, res, next) {
  try {
    const categories = await getCategoriesWithCounts();
    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAll(req, res, next) {
  try {
    const { category, search, difficulty, time, sortBy } = req.query;
    let list = await getAllRecipes();

    if (category && category !== "all") {
      list = list.filter(
        (r) => r.category && r.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (difficulty && difficulty !== "all") {
      list = list.filter(
        (r) => r.difficulty && r.difficulty.toLowerCase().includes(difficulty.toLowerCase())
      );
    }

    if (time && time !== "all") {
      if (time === "under20") list = list.filter((r) => r.totalMinutes <= 20);
      else if (time === "20to40")
        list = list.filter((r) => r.totalMinutes > 20 && r.totalMinutes <= 40);
      else if (time === "over40") list = list.filter((r) => r.totalMinutes > 40);
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((r) => {
        const titleMatch = r.title && r.title.toLowerCase().includes(q);
        const subMatch = r.subtitle && r.subtitle.toLowerCase().includes(q);
        const tagMatch = (r.tags || []).some((t) => t.toLowerCase().includes(q));
        const ingMatch = (r.ingredients || []).some(
          (i) => i.name && i.name.toLowerCase().includes(q)
        );
        return titleMatch || subMatch || tagMatch || ingMatch;
      });
    }

    if (sortBy === "rating") {
      list = [...list].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "fastest") {
      list = [...list].sort((a, b) => (a.totalMinutes || 0) - (b.totalMinutes || 0));
    } else if (sortBy === "calories") {
      list = [...list].sort(
        (a, b) => parseInt(a.calories || 0, 10) - parseInt(b.calories || 0, 10)
      );
    } else {
      list = [...list].sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0));
    }

    res.json({
      success: true,
      count: list.length,
      data: list,
    });
  } catch (error) {
    next(error);
  }
}

export async function getById(req, res, next) {
  try {
    const { id } = req.params;
    const recipe = await findRecipeByIdOrSlug(id);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: `Resep dengan id atau slug "${id}" tidak ditemukan.`,
      });
    }

    res.json({
      success: true,
      data: recipe,
    });
  } catch (error) {
    next(error);
  }
}

export async function create(req, res, next) {
  try {
    const { title, category, ingredients, steps } = req.body;

    const normalizedIngredients = ingredients.map((item) =>
      typeof item === "string"
        ? { name: item, amount: 1, unit: "secukupnya", note: "" }
        : item
    );

    const normalizedSteps = steps.map((item, idx) =>
      typeof item === "string"
        ? { step: idx + 1, title: `Langkah ${idx + 1}`, instruction: item, timeMinutes: 5 }
        : {
            step: item.step || idx + 1,
            title: item.title || `Langkah ${idx + 1}`,
            instruction: item.instruction,
            timeMinutes: item.timeMinutes ?? 5,
          }
    );

    const created = await addRecipe({
      ...req.body,
      title,
      ingredients: normalizedIngredients,
      steps: normalizedSteps,
      image:
        req.body.image ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=80",
      category: category || "Kreasi Pengguna",
      categoryLabel: category || "Kreasi Pengguna",
      prepTime: req.body.prepTime || "10 menit",
      cookTime: req.body.cookTime || "15 menit",
      totalMinutes: Number(req.body.totalMinutes) || 25,
      servings: Number(req.body.servings) || 2,
      difficulty: req.body.difficulty || "Mudah",
      calories: req.body.calories || "300 kkal",
    });

    res.status(201).json({
      success: true,
      message: "Resep berhasil ditambahkan!",
      data: created,
    });
  } catch (error) {
    next(error);
  }
}

import { describe, it, expect, vi, beforeEach } from "vitest";

const mocks = vi.hoisted(() => ({
  getAllRecipes: vi.fn(),
  findRecipeByIdOrSlug: vi.fn(),
  addRecipe: vi.fn(),
  getCategoriesWithCounts: vi.fn(),
  getRecipeStats: vi.fn(),
}));

vi.mock("../../src/data/recipes.data.js", () => mocks);

import {
  getStats,
  getCategories,
  getAll,
  getById,
  create,
} from "../../src/controllers/recipe.controller.js";

import { mockRecipes } from "../fixtures/recipes.js";

function mockResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res;
}

describe("Recipe Controller", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    vi.clearAllMocks();

    req = {
      query: {},
      params: {},
      body: {},
    };

    res = mockResponse();
    next = vi.fn();

    mocks.getAllRecipes.mockResolvedValue(mockRecipes);
    mocks.getRecipeStats.mockResolvedValue({ total: 2, avgMinutes: 25 });
    mocks.getCategoriesWithCounts.mockResolvedValue([
      { name: "Makanan Utama", count: 1 },
    ]);
  });

  describe("getStats", () => {
    it("berhasil mengambil statistik resep", async () => {
      await getStats(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { total: 2, avgMinutes: 25 },
      });
    });

    it("meneruskan error ke next", async () => {
      const error = new Error("Database error");
      mocks.getRecipeStats.mockRejectedValue(error);

      await getStats(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getCategories", () => {
    it("berhasil mengambil kategori resep", async () => {
      await getCategories(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: [{ name: "Makanan Utama", count: 1 }],
      });
    });
  });

  describe("getAll", () => {
    it("berhasil mengambil semua resep", async () => {
      await getAll(req, res, next);

      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          count: 2,
          data: expect.any(Array),
        })
      );
    });

    it("memfilter berdasarkan kategori", async () => {
      req.query.category = "Lauk";

      await getAll(req, res, next);

      expect(res.json.mock.calls[0][0].data).toHaveLength(1);
      expect(res.json.mock.calls[0][0].data[0].title).toBe("Ayam Bakar");
    });

    it("memfilter berdasarkan kesulitan", async () => {
      req.query.difficulty = "mudah";

      await getAll(req, res, next);

      expect(res.json.mock.calls[0][0].data).toHaveLength(1);
    });

    it("memfilter resep kurang dari 20 menit", async () => {
      req.query.time = "under20";

      await getAll(req, res, next);

      expect(res.json.mock.calls[0][0].data).toHaveLength(1);
    });

    it("mencari resep berdasarkan judul", async () => {
      req.query.search = "nasi";

      await getAll(req, res, next);

      expect(res.json.mock.calls[0][0].data[0].title).toBe("Nasi Goreng");
    });

    it("mengurutkan berdasarkan rating tertinggi", async () => {
      req.query.sortBy = "rating";

      await getAll(req, res, next);

      expect(res.json.mock.calls[0][0].data[0].title).toBe("Ayam Bakar");
    });

    it("mengurutkan berdasarkan waktu tercepat", async () => {
      req.query.sortBy = "fastest";

      await getAll(req, res, next);

      expect(res.json.mock.calls[0][0].data[0].title).toBe("Nasi Goreng");
    });

    it("meneruskan error ke next", async () => {
      const error = new Error("Failed");
      mocks.getAllRecipes.mockRejectedValue(error);

      await getAll(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("getById", () => {
    it("berhasil menemukan resep", async () => {
      req.params.id = "1";
      mocks.findRecipeByIdOrSlug.mockResolvedValue(mockRecipes[0]);

      await getById(req, res, next);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockRecipes[0],
      });
    });

    it("mengembalikan 404 jika resep tidak ditemukan", async () => {
      req.params.id = "999";
      mocks.findRecipeByIdOrSlug.mockResolvedValue(null);

      await getById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
        })
      );
    });
  });

  describe("create", () => {
    it("berhasil menambahkan resep baru", async () => {
      req.body = {
        title: "Sup Sayur",
        category: "Sayuran",
        ingredients: ["Wortel", "Kentang"],
        steps: ["Potong sayuran", "Rebus hingga matang"],
      };

      mocks.addRecipe.mockImplementation(async (recipe) => ({
        id: "3",
        ...recipe,
      }));

      await create(req, res, next);

      expect(mocks.addRecipe).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);

      const savedRecipe = mocks.addRecipe.mock.calls[0][0];

      expect(savedRecipe.ingredients[0]).toEqual({
        name: "Wortel",
        amount: 1,
        unit: "secukupnya",
        note: "",
      });

      expect(savedRecipe.steps[0]).toEqual({
        step: 1,
        title: "Langkah 1",
        instruction: "Potong sayuran",
        timeMinutes: 5,
      });
    });

    it("meneruskan error ke next", async () => {
      const error = new Error("Insert failed");

      req.body = {
        title: "Sup",
        ingredients: [],
        steps: [],
      };

      mocks.addRecipe.mockRejectedValue(error);

      await create(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});

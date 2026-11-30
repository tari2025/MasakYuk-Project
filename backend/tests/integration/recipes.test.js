
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/server.js";

describe("Recipe API Integration Testing", () => {
  describe("GET /api/recipes", () => {
    it("berhasil mengambil semua resep", async () => {
      const response = await request(app)
        .get("/api/recipes");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBeTypeOf("number");
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it("berhasil melakukan pencarian resep", async () => {
      const response = await request(app)
        .get("/api/recipes")
        .query({ search: "ayam" });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });

  describe("GET /api/recipes/categories", () => {
    it("berhasil mengambil kategori resep", async () => {
      const response = await request(app)
        .get("/api/recipes/categories");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });

  describe("GET /api/recipes/stats", () => {
    it("berhasil mengambil statistik resep", async () => {
      const response = await request(app)
        .get("/api/recipes/stats");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });
  });

  describe("GET /api/recipes/:id", () => {
    it("mengembalikan 404 jika resep tidak ditemukan", async () => {
      const response = await request(app)
        .get("/api/recipes/id-resep-tidak-ada-999999");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe("404 Handler", () => {
    it("mengembalikan 404 untuk endpoint yang tidak tersedia", async () => {
      const response = await request(app)
        .get("/api/endpoint-tidak-tersedia");

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });
});

import { z } from "zod";

export const recipeQuerySchema = z.object({
  category: z.string().trim().max(60).optional(),
  search: z.string().trim().max(100).optional(),
  difficulty: z.string().trim().max(40).optional(),
  time: z.enum(["all", "under20", "20to40", "over40"]).optional(),
  sortBy: z.enum(["popular", "rating", "fastest", "calories"]).optional(),
});

export const idParamSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "ID atau slug wajib diisi.")
    .max(120, "ID atau slug terlalu panjang.")
    .regex(/^[a-zA-Z0-9_-]+$/, "Format ID atau slug tidak valid."),
});

const ingredientItemSchema = z.union([
  z.object({
    name: z.string().trim().min(1, "Nama bahan wajib diisi.").max(120),
    amount: z.coerce.number().min(0).max(10000).default(1),
    unit: z.string().trim().max(40).default("secukupnya"),
    note: z.string().trim().max(120).optional(),
  }),
  z.string().trim().min(1).max(120),
]);

const stepItemSchema = z.union([
  z.object({
    step: z.coerce.number().int().min(1).max(100).optional(),
    title: z.string().trim().max(120).optional(),
    instruction: z.string().trim().min(3, "Instruksi langkah minimal 3 karakter.").max(1000),
    timeMinutes: z.coerce.number().min(0).max(600).optional(),
  }),
  z.string().trim().min(3).max(1000),
]);

export const createRecipeSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Judul resep minimal 3 karakter.")
    .max(120, "Judul resep maksimal 120 karakter."),
  subtitle: z.string().trim().max(240).optional(),
  category: z.string().trim().min(2).max(60).optional(),
  description: z.string().trim().max(2000).optional(),
  prepTime: z.string().trim().max(40).optional(),
  cookTime: z.string().trim().max(40).optional(),
  totalMinutes: z.coerce.number().int().min(1).max(600).optional(),
  servings: z.coerce.number().int().min(1).max(50).optional(),
  difficulty: z.string().trim().max(40).optional(),
  calories: z.string().trim().max(40).optional(),
  image: z
    .string()
    .trim()
    .url("Format URL gambar tidak valid.")
    .max(500)
    .optional()
    .or(z.literal("")),
  tags: z.array(z.string().trim().min(1).max(40)).max(15).optional(),
  ingredients: z
    .array(ingredientItemSchema)
    .min(1, "Minimal 1 bahan harus diisi.")
    .max(50, "Maksimal 50 bahan."),
  steps: z
    .array(stepItemSchema)
    .min(1, "Minimal 1 langkah memasak harus diisi.")
    .max(40, "Maksimal 40 langkah."),
  chefTips: z.string().trim().max(500).optional(),
});

export const aiRecommendSchema = z.object({
  ingredients: z
    .string()
    .trim()
    .min(2, "Masukkan minimal 1 bahan terlebih dahulu (minimal 2 karakter).")
    .max(500, "Daftar bahan maksimal 500 karakter.")
    .refine(
      (val) => /[a-zA-Z0-9\u00C0-\u024F]/.test(val),
      "Bahan harus mengandung huruf atau angka yang valid."
    ),
  servings: z.string().trim().max(40).optional(),
  difficulty: z.string().trim().max(40).optional(),
  maxTime: z.string().trim().max(40).optional(),
  dietary: z.string().trim().max(60).optional(),
});

export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => {
        const field = issue.path.join(".") || source;
        let message = issue.message;
        if (
          issue.code === "invalid_type" ||
          /expected .* received/i.test(message)
        ) {
          message = `Field "${field}" wajib diisi dengan format yang benar.`;
        }
        return { field, message };
      });
      return res.status(400).json({
        success: false,
        message: errors[0]?.message || "Validasi input gagal.",
        errors,
      });
    }
    req[source] = result.data;
    return next();
  };
}

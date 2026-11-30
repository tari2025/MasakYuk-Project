import { getPool } from "../config/database.js";
import { ensureRecipesInitialized } from "./recipes.data.js";

function parseRecipes(val) {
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

export async function saveAiHistory({
  ingredients,
  servings = "2-3 porsi",
  difficulty = "Mudah",
  maxTime = "25 menit",
  dietary = "Semua",
  source = "gemini-live",
  recipes = [],
}) {
  await ensureRecipesInitialized();
  const pool = getPool();
  const createdAt = new Date().toISOString();

  const { rows } = await pool.query(
    `INSERT INTO ai_history (ingredients, servings, difficulty, "maxTime", dietary, source, recipes, "createdAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
     RETURNING *`,
    [
      ingredients,
      servings,
      difficulty,
      maxTime,
      dietary,
      source,
      JSON.stringify(recipes),
      createdAt,
    ]
  );

  const inserted = rows[0];
  return {
    ...inserted,
    recipes: parseRecipes(inserted?.recipes ?? recipes),
    createdAt:
      inserted?.createdAt instanceof Date
        ? inserted.createdAt.toISOString()
        : inserted?.createdAt || createdAt,
  };
}

export async function getAiHistory(limit = 20) {
  await ensureRecipesInitialized();
  const pool = getPool();
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);
  const { rows } = await pool.query(
    "SELECT * FROM ai_history ORDER BY id DESC LIMIT $1",
    [safeLimit]
  );

  return rows.map((row) => ({
    ...row,
    recipes: parseRecipes(row.recipes),
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : row.createdAt,
  }));
}

import pg from "pg";
import { loadEnv } from "./env.js";

loadEnv();

const { Pool } = pg;

function createPool() {
  const connectionString =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi! Tambahkan DATABASE_URL PostgreSQL di .env atau Vercel Environment Variables."
    );
  }

  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");

  return new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: process.env.VERCEL ? 3 : 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
}

export function getPool() {
  if (!globalThis.__masakyukPgPool) {
    globalThis.__masakyukPgPool = createPool();
  }
  return globalThis.__masakyukPgPool;
}

export async function query(text, params = []) {
  const pool = getPool();
  return pool.query(text, params);
}

let initPromise = null;

export async function initDatabase(seedRecipes = [], seedArticles = []) {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const pool = getPool();
    const client = await pool.connect();

    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS recipes (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          title TEXT NOT NULL,
          subtitle TEXT DEFAULT '',
          category TEXT NOT NULL,
          "categoryLabel" TEXT DEFAULT '',
          "prepTime" TEXT DEFAULT '10 menit',
          "cookTime" TEXT DEFAULT '15 menit',
          "totalMinutes" INTEGER DEFAULT 25,
          servings INTEGER DEFAULT 2,
          difficulty TEXT DEFAULT 'Mudah',
          calories TEXT DEFAULT '300 kkal',
          rating DOUBLE PRECISION DEFAULT 5.0,
          "reviewsCount" INTEGER DEFAULT 1,
          image TEXT DEFAULT '',
          "isPopular" BOOLEAN DEFAULT FALSE,
          "isFeatured" BOOLEAN DEFAULT FALSE,
          description TEXT DEFAULT '',
          tags JSONB DEFAULT '[]'::jsonb,
          ingredients JSONB NOT NULL DEFAULT '[]'::jsonb,
          steps JSONB NOT NULL DEFAULT '[]'::jsonb,
          "chefTips" TEXT DEFAULT '',
          "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS articles (
          id TEXT PRIMARY KEY,
          slug TEXT UNIQUE NOT NULL,
          category TEXT NOT NULL,
          title TEXT NOT NULL,
          author TEXT DEFAULT '',
          date TEXT DEFAULT '',
          "readTime" TEXT DEFAULT '',
          image TEXT DEFAULT '',
          summary TEXT DEFAULT '',
          content TEXT DEFAULT '',
          tips JSONB DEFAULT '[]'::jsonb
        );

        CREATE TABLE IF NOT EXISTS ai_history (
          id SERIAL PRIMARY KEY,
          ingredients TEXT NOT NULL,
          servings TEXT DEFAULT '2-3 porsi',
          difficulty TEXT DEFAULT 'Mudah',
          "maxTime" TEXT DEFAULT '25 menit',
          dietary TEXT DEFAULT 'Semua',
          source TEXT NOT NULL,
          recipes JSONB NOT NULL DEFAULT '[]'::jsonb,
          "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      const countRes = await client.query("SELECT COUNT(*)::int AS count FROM recipes");
      if (countRes.rows[0].count === 0 && Array.isArray(seedRecipes) && seedRecipes.length > 0) {
        await client.query("BEGIN");
        try {
          for (const item of seedRecipes) {
            await client.query(
              `INSERT INTO recipes (
                id, slug, title, subtitle, category, "categoryLabel",
                "prepTime", "cookTime", "totalMinutes", servings, difficulty,
                calories, rating, "reviewsCount", image, "isPopular", "isFeatured",
                description, tags, ingredients, steps, "chefTips", "createdAt"
              ) VALUES (
                $1, $2, $3, $4, $5, $6,
                $7, $8, $9, $10, $11,
                $12, $13, $14, $15, $16, $17,
                $18, $19::jsonb, $20::jsonb, $21::jsonb, $22, $23
              ) ON CONFLICT (id) DO NOTHING`,
              [
                item.id,
                item.slug,
                item.title,
                item.subtitle || "",
                item.category,
                item.categoryLabel || item.category,
                item.prepTime || "10 menit",
                item.cookTime || "15 menit",
                Number(item.totalMinutes) || 25,
                Number(item.servings) || 2,
                item.difficulty || "Mudah",
                item.calories || "300 kkal",
                Number(item.rating) || 5.0,
                Number(item.reviewsCount) || 1,
                item.image || "",
                Boolean(item.isPopular),
                Boolean(item.isFeatured),
                item.description || "",
                JSON.stringify(item.tags || []),
                JSON.stringify(item.ingredients || []),
                JSON.stringify(item.steps || []),
                item.chefTips || "",
                item.createdAt || new Date().toISOString(),
              ]
            );
          }
          await client.query("COMMIT");
          console.log(`✅ PostgreSQL diinisialisasi & auto-seed ${seedRecipes.length} resep awal.`);
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        }
      }

      const articleCountRes = await client.query("SELECT COUNT(*)::int AS count FROM articles");
      if (articleCountRes.rows[0].count === 0 && Array.isArray(seedArticles) && seedArticles.length > 0) {
        await client.query("BEGIN");
        try {
          for (const item of seedArticles) {
            await client.query(
              `INSERT INTO articles (
                id, slug, category, title, author, date, "readTime", image, summary, content, tips
              ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb
              ) ON CONFLICT (id) DO NOTHING`,
              [
                item.id,
                item.slug,
                item.category,
                item.title,
                item.author || "",
                item.date || "",
                item.readTime || "",
                item.image || "",
                item.summary || "",
                item.content || "",
                JSON.stringify(item.tips || []),
              ]
            );
          }
          await client.query("COMMIT");
          console.log(`✅ PostgreSQL auto-seed ${seedArticles.length} artikel awal.`);
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        }
      }
    } catch (err) {
      initPromise = null;
      throw err;
    } finally {
      client.release();
    }
  })();

  return initPromise;
}

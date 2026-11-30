import { loadEnv } from "../config/env.js";
import { initDatabase, getPool } from "../config/database.js";
import { RECIPES_DATA } from "../data/recipes.data.js";
import { ARTICLES_DATA } from "../data/articles.data.js";

loadEnv();

async function run() {
  try {
    await initDatabase(RECIPES_DATA, ARTICLES_DATA);
    console.log("✅ Inisialisasi tabel PostgreSQL & seeding selesai.");
  } catch (err) {
    console.error("❌ Gagal menginisialisasi PostgreSQL:", err);
    process.exitCode = 1;
  } finally {
    await getPool().end();
  }
}

run();

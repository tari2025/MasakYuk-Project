import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let loaded = false;

/**
 * Memuat environment variable dari backend/.env lalu root .env.
 * File yang lebih spesifik (backend/.env) diprioritaskan.
 * Di Vercel, variabel sudah tersedia dari dashboard sehingga file .env boleh tidak ada.
 */
export function loadEnv() {
  if (loaded) return;
  loaded = true;

  const candidates = [
    path.resolve(__dirname, "../../.env"), // backend/.env
    path.resolve(__dirname, "../../../.env"), // root .env
  ];

  for (const envPath of candidates) {
    if (fs.existsSync(envPath)) {
      dotenv.config({ path: envPath });
    }
  }
}

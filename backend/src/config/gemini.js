import { GoogleGenAI } from "@google/genai";
import { loadEnv } from "./env.js";

loadEnv();

let aiInstance = null;

export function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

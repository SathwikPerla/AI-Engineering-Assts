import "dotenv/config";
import { GoogleGenAI } from "@google/genai";
import { createApp } from "./app.js";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
}

// One reusable client for every request.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { timeout: 30_000 },
});
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const port = process.env.PORT || 3001;
createApp({ ai, model }).listen(port, () => console.log(`Customer support API on http://localhost:${port}`));

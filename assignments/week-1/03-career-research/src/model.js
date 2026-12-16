import { ChatGoogle } from "@langchain/google";

/** Creates the Gemini chat model used through LangChain. */
export function createModel() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY. Copy .env.example to .env and add your key.");
  }
  return new ChatGoogle({
    model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.2,
    maxOutputTokens: 2048,
    maxRetries: 2,
  });
}

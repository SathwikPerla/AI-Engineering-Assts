import { TavilySearch } from "@langchain/tavily";
import { tool } from "langchain";
import { z } from "zod";

/** Creates the Tavily client used for live web search. */
export function createSearch() {
  if (!process.env.TAVILY_API_KEY) {
    throw new Error("Missing TAVILY_API_KEY. Copy .env.example to .env and add your key.");
  }
  return new TavilySearch({ maxResults: 5, topic: "general" });
}

/**
 * Wraps Tavily so that failures reach the model as data instead of crashing the
 * request, and records which URLs were really retrieved.
 */
export function createSearchTool(search, record) {
  return tool(
    async ({ query }) => {
      console.log(`[tool] web_search ${JSON.stringify({ query })}`);
      record.attempts += 1;
      try {
        const output = await search.invoke({ query });
        if (!output?.results?.length) throw new Error(output?.error ?? "No results");
        const results = output.results.map(({ title, url, content }) => {
          record.urls.add(url);
          return { title, url, content: String(content ?? "").slice(0, 1500) };
        });
        return JSON.stringify({ results });
      } catch (error) {
        console.error("[tool] web_search failed:", error.message);
        return JSON.stringify({ error: "search_failed", results: [] });
      }
    },
    {
      name: "web_search",
      description: "Search the web for current external information. Returns titles, URLs and snippets.",
      schema: z.object({ query: z.string().min(1).describe("Focused search query") }),
    },
  );
}

/** Removes any link in the answer that the search tool did not actually return. */
export function removeUnretrievedUrls(text, urls) {
  const normalise = (url) => url.replace(/\/+$/, "");
  const known = new Set([...urls].map(normalise));
  return text.replace(/https?:\/\/[^\s<>()\[\]"'`]+/g, (match) => {
    const url = match.replace(/[.,;:!?*_]+$/, "");
    const tail = match.slice(url.length);
    return known.has(normalise(url)) ? match : `[unverified link removed]${tail}`;
  });
}

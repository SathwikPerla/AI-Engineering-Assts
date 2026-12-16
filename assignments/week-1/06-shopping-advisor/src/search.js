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

const URL_PATTERN = /https?:\/\/[^\s<>\[\]"'`]+/g;
const count = (text, char) => text.split(char).length - 1;
/** Compares links regardless of trailing slashes or percent-encoding. */
function normalise(url) {
  let decoded = url;
  try {
    decoded = decodeURI(url);
  } catch {
    // Not valid percent-encoding: compare as written.
  }
  return decoded.replace(/\/+$/, "");
}

/** Splits trailing punctuation, and brackets that belong to the sentence, off a matched link. */
function trimUrl(match) {
  let url = match;
  while (/[.,;:!?*_]$/.test(url) || (url.endsWith(")") && count(url, ")") > count(url, "("))) {
    url = url.slice(0, -1);
  }
  return url;
}

/** Removes any link in the answer that the search tool did not actually return. */
export function removeUnretrievedUrls(text, urls) {
  const known = new Set([...urls].map(normalise));
  const marked = text.replace(URL_PATTERN, (match) => {
    const url = trimUrl(match);
    return known.has(normalise(url)) ? match : `[unverified link removed]${match.slice(url.length)}`;
  });
  // A markdown link whose target was removed becomes plain text.
  return marked.replace(/\[([^\]]+)\]\(\[unverified link removed\]\)/g, "$1 (unverified link removed)");
}

/** Appends the retrieved links when the answer cites none of them. */
export function ensureSources(text, urls) {
  const cited = new Set((text.match(URL_PATTERN) ?? []).map((match) => normalise(trimUrl(match))));
  if (!urls.size || [...urls].some((url) => cited.has(normalise(url)))) return text;
  return `${text}\n\nSources retrieved by search:\n${[...urls].map((url) => `- ${url}`).join("\n")}`;
}

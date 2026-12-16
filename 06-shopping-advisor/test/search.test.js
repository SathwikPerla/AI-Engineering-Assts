import assert from "node:assert/strict";
import { test } from "node:test";
import { createSearch, createSearchTool } from "../src/search.js";

// Uses the real Tavily client; only the network call is replaced.
async function runSearch(t, status, payload) {
  t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify(payload), { status }));
  process.env.TAVILY_API_KEY = "test-key";
  const record = { attempts: 0, urls: new Set() };
  const output = JSON.parse(await createSearchTool(createSearch(), record).invoke({ query: "x" }));
  return { output, urls: [...record.urls] };
}

test("reads results from the real client", async (t) => {
  const { output, urls } = await runSearch(t, 200, { results: [{ title: "t", url: "https://a.b", content: "c" }] });
  assert.equal(output.results.length, 1);
  assert.deepEqual(urls, ["https://a.b"]);
});

test("reports a rejected key as a failed search", async (t) => {
  const { output, urls } = await runSearch(t, 401, { detail: { error: "bad key" } });
  assert.equal(output.error, "search_failed");
  assert.deepEqual(urls, []);
});

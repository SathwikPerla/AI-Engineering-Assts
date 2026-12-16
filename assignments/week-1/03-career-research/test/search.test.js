import assert from "node:assert/strict";
import { test } from "node:test";
import { createSearch, createSearchTool, ensureSources, removeUnretrievedUrls } from "../src/search.js";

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

test("keeps retrieved links that contain brackets", () => {
  const url = "https://a.io/wiki/Closure_(programming)";
  assert.equal(removeUnretrievedUrls(`See (${url}).`, [url]), `See (${url}).`);
});

test("adds sources only when the answer cites none", () => {
  const urls = new Set(["https://a.io/x"]);
  assert.match(ensureSources("No links here", urls), /Sources retrieved by search:\n- https:\/\/a\.io\/x/);
  assert.equal(ensureSources("See https://a.io/x.", urls), "See https://a.io/x.");
});

test("accepts an encoded form of a retrieved link and tidies removed ones", () => {
  const urls = ["https://a.io/🚀-job"];
  const encoded = "https://a.io/%F0%9F%9A%80-job";
  assert.equal(removeUnretrievedUrls(encoded, urls), encoded);
  assert.equal(removeUnretrievedUrls("[Job](https://made.up/x)", urls), "Job (unverified link removed)");
});

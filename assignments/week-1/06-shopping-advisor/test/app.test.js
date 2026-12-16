import assert from "node:assert/strict";
import { test } from "node:test";
import { AIMessage } from "@langchain/core/messages";
import { fakeModel } from "langchain";
import { createApp } from "../src/app.js";
import { calculateBundle, checkStock, filterProducts, searchProduct } from "../src/catalog.js";
import { post } from "./helpers.js";

test("applies store rules", () => {
  assert.equal(searchProduct("macbook air").products[0].price, 90000);
  const names = (query) => filterProducts(query).products.map((p) => p.name);
  assert.deepEqual(names({ category: "Laptops", maxPrice: 60000 }), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(names({ category: "laptop", maxPrice: 60000, minRamGB: 16 }), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(names({ category: "accessories", minRamGB: 8 }), []);
  assert.equal(checkStock("Dell Inspiron").products[0].inStock, false);
  assert.equal(searchProduct("iPhone").found, false);
});

test("calculates bundles against stock and budget", () => {
  const items = [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 }];
  const bundle = calculateBundle(items, 60000);
  assert.equal(bundle.total, 56500);
  assert.equal(bundle.withinBudget, true);
  assert.equal(calculateBundle([{ productName: "Dell Inspiron", quantity: 1 }]).purchasable, false);
});

test("agent combines a store lookup with a web search", async () => {
  const search = { invoke: async () => ({ results: [{ title: "Shop", url: "https://shop.example/v", content: "57000" }] }) };
  const llm = fakeModel()
    .respondWithTools([{ name: "search_product", args: { productName: "ASUS Vivobook" }, id: "1" }])
    .respondWithTools([{ name: "web_search", args: { query: "ASUS Vivobook price" }, id: "2" }])
    .respond(new AIMessage("Online: https://shop.example/v"));
  const result = await post(createApp({ llm, search }), "/shopping/chat", { prompt: "Compare the Vivobook online" });
  assert.deepEqual(result, { status: 200, body: { response: "Online: https://shop.example/v" } });
});

test("rejects a missing prompt", async () => {
  assert.equal((await post(createApp({ llm: fakeModel(), search: {} }), "/shopping/chat", {})).status, 400);
});

test("checks stock against the combined quantity of repeated items", () => {
  const item = { productName: "MacBook Air", quantity: 2 };
  const bundle = calculateBundle([item, item], 400000);
  assert.equal(bundle.total, 360000);
  assert.equal(bundle.purchasable, false);
  assert.equal(bundle.withinBudget, true);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { AIMessage } from "@langchain/core/messages";
import { fakeModel } from "langchain";
import { createApp } from "../src/app.js";
import { removeUnretrievedUrls } from "../src/search.js";
import { post } from "./helpers.js";

const valid = { targetRole: "Backend Developer", currentSkills: [], experienceLevel: "Fresher", location: "India" };

const searchingModel = (answer) =>
  fakeModel()
    .respondWithTools([{ name: "web_search", args: { query: "backend developer India" }, id: "1" }])
    .respond(new AIMessage(answer));

test("runs the search tool and keeps only retrieved links", async () => {
  const search = { invoke: async () => ({ results: [{ title: "Job", url: "https://real.example/job", content: "Node" }] }) };
  const llm = searchingModel("See https://real.example/job. Also https://made.up/x.");
  const { status, body } = await post(createApp({ llm, search }), "/career/analyze", valid);
  assert.equal(status, 200);
  assert.equal(body.response, "See https://real.example/job. Also [unverified link removed].");
});

test("discloses a failed search", async () => {
  const search = { invoke: async () => { throw new Error("offline"); } };
  const { status, body } = await post(createApp({ llm: searchingModel("Roadmap"), search }), "/career/analyze", valid);
  assert.equal(status, 200);
  assert.match(body.response, /^Note: live job-market search returned no results/);
});

test("rejects invalid profiles", async () => {
  const app = createApp({ llm: fakeModel(), search: {} });
  for (const body of [{ ...valid, targetRole: "" }, { ...valid, currentSkills: "Node" }, { ...valid, currentSkills: [1] }, { ...valid, weeksAvailable: 0 }]) {
    assert.equal((await post(app, "/career/analyze", body)).status, 400);
  }
});

test("URL filter ignores trailing slashes", () => {
  assert.equal(removeUnretrievedUrls("(https://a.io/x/)", ["https://a.io/x"]), "(https://a.io/x/)");
});

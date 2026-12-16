import assert from "node:assert/strict";
import { test } from "node:test";
import { AIMessage } from "@langchain/core/messages";
import { fakeModel } from "langchain";
import { createApp } from "../src/app.js";
import { findInformation, universityTool } from "../src/tools.js";
import { post } from "./helpers.js";

test("finds known topics and reports unknown ones", () => {
  assert.match(findInformation("  Fees ").information, /December 5/);
  assert.equal(findInformation("hostel wifi").found, false);
});

test("tool schema rejects a non-string topic", async () => {
  await assert.rejects(universityTool.invoke({ topic: 5 }));
});

test("agent executes the tool for two topics and returns the final text", async () => {
  const llm = fakeModel()
    .respondWithTools([
      { name: "get_university_information", args: { topic: "fees" }, id: "1" },
      { name: "get_university_information", args: { topic: "examination" }, id: "2" },
    ])
    .respond(new AIMessage("Fees: December 5. Exams: December 15."));
  const result = await post(createApp({ llm }), "/helpdesk/chat", { prompt: "When are exams and fees due?" });
  assert.deepEqual(result, { status: 200, body: { response: "Fees: December 5. Exams: December 15." } });
});

test("rejects a blank prompt and maps model failure to 502", async () => {
  assert.equal((await post(createApp({ llm: fakeModel() }), "/helpdesk/chat", { prompt: " " })).status, 400);
  const llm = fakeModel().alwaysThrow(new Error("down"));
  assert.equal((await post(createApp({ llm }), "/helpdesk/chat", { prompt: "hi" })).status, 502);
});

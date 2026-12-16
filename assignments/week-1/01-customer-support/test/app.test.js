import assert from "node:assert/strict";
import { test } from "node:test";
import { createApp } from "../src/app.js";
import { post } from "./helpers.js";

const valid = { customerName: "Rahul", complaint: "I received a damaged product.", tone: "professional" };

function fakeAi(reply) {
  const calls = [];
  const generateContent = async (request) => {
    calls.push(request);
    if (reply instanceof Error) throw reply;
    return { text: reply };
  };
  return { calls, models: { generateContent } };
}

test("returns the generated reply and sends policies as context", async () => {
  const ai = fakeAi("Dear Rahul, ...");
  const result = await post(createApp({ ai, model: "m" }), "/support/reply", valid);
  assert.deepEqual(result, { status: 200, body: { response: "Dear Rahul, ..." } });
  assert.match(ai.calls[0].config.systemInstruction, /seven days of delivery/);
});

test("rejects invalid input without calling the model", async () => {
  const ai = fakeAi("unused");
  const app = createApp({ ai, model: "m" });
  for (const body of [{ ...valid, complaint: "  " }, { ...valid, tone: "angry" }, { ...valid, customerName: 7 }, {}]) {
    assert.equal((await post(app, "/support/reply", body)).status, 400);
  }
  assert.equal((await post(app, "/support/reply", "{bad json")).status, 400);
  assert.equal(ai.calls.length, 0);
});

test("maps model errors and empty answers to 502", async () => {
  for (const reply of [new Error("quota"), "   "]) {
    const app = createApp({ ai: fakeAi(reply), model: "m" });
    assert.equal((await post(app, "/support/reply", valid)).status, 502);
  }
});

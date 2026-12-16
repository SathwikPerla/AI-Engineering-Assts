import { createAgent } from "langchain";
import { askAgent } from "./agent.js";
import { createJsonApp, requireString } from "./http.js";
import { TOPICS, universityTool } from "./tools.js";

const SYSTEM_PROMPT = `You are a university helpdesk assistant.
Known topics: ${TOPICS.join(", ")}.

- Get every university fact from get_university_information. Call it once for each topic asked about.
- State only what the tool returns. Do not invent consequences, exceptions or guarantees.
- "Eligible to apply" does not mean an award is guaranteed.
- If nothing matches, say the information is unavailable and suggest contacting the administration.`;

export function createApp({ llm }) {
  const agent = createAgent({ model: llm, tools: [universityTool], systemPrompt: SYSTEM_PROMPT });
  return createJsonApp(
    "/helpdesk/chat",
    (body) => requireString(body, "prompt"),
    (prompt) => askAgent(agent, prompt),
  );
}

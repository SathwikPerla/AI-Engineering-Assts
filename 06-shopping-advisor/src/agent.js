/** Upper bound on agent steps, so a looping model cannot run forever. */
const RECURSION_LIMIT = 12;

/** Runs an agent on one user message and returns only the final answer text. */
export async function askAgent(agent, content) {
  const result = await agent.invoke(
    { messages: [{ role: "user", content }] },
    { recursionLimit: RECURSION_LIMIT },
  );
  const last = result.messages.at(-1);
  if (last?.getType() !== "ai" || last.tool_calls?.length) return "";
  return (last.text ?? "").trim();
}

/** Logs a tool execution and returns its result as JSON for the model. */
export function logTool(name, args, result) {
  console.log(`[tool] ${name} ${JSON.stringify(args)}`);
  return JSON.stringify(result);
}

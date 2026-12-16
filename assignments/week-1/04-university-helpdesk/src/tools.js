import { tool } from "langchain";
import { z } from "zod";
import { logTool } from "./agent.js";
import { universityInformation } from "./data.js";

export const TOPICS = universityInformation.map((entry) => entry.topic);

/** Plain lookup, ignoring case and surrounding spaces. */
export function findInformation(topic) {
  const wanted = topic.trim().toLowerCase();
  const entry = universityInformation.find((item) => item.topic === wanted);
  return entry ? { found: true, ...entry } : { found: false, topic: wanted, availableTopics: TOPICS };
}

export const universityTool = tool(
  async ({ topic }) => logTool("get_university_information", { topic }, findInformation(topic)),
  {
    name: "get_university_information",
    description: `Look up official university policy for one topic. Topics: ${TOPICS.join(", ")}. Call once per topic.`,
    schema: z.object({
      topic: z.string().describe(`One of: ${TOPICS.join(", ")}`),
    }),
  },
);

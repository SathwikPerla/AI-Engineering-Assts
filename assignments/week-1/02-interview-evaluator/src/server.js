import "dotenv/config";
import { createApp } from "./app.js";
import { createModel } from "./model.js";

const port = process.env.PORT || 3002;
createApp({ llm: createModel() }).listen(port, () => console.log(`Interview evaluator API on http://localhost:${port}`));

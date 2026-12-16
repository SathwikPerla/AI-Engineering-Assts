import "dotenv/config";
import { createApp } from "./app.js";
import { createModel } from "./model.js";

const port = process.env.PORT || 3004;
createApp({ llm: createModel() }).listen(port, () => console.log(`University helpdesk API on http://localhost:${port}`));

import "dotenv/config";
import { createApp } from "./app.js";
import { createModel } from "./model.js";

const port = process.env.PORT || 3005;
createApp({ llm: createModel() }).listen(port, () => console.log(`Expense assistant API on http://localhost:${port}`));

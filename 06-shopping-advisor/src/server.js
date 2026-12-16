import "dotenv/config";
import { createApp } from "./app.js";
import { createModel } from "./model.js";
import { createSearch } from "./search.js";

const port = process.env.PORT || 3006;
createApp({ llm: createModel(), search: createSearch() }).listen(port, () =>
  console.log(`Shopping advisor API on http://localhost:${port}`),
);

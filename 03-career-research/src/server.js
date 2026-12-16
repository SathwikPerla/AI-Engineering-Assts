import "dotenv/config";
import { createApp } from "./app.js";
import { createModel } from "./model.js";
import { createSearch } from "./search.js";

const port = process.env.PORT || 3003;
createApp({ llm: createModel(), search: createSearch() }).listen(port, () =>
  console.log(`Career research API on http://localhost:${port}`),
);

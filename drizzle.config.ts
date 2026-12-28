import { readdirSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Wrangler names the local D1 file after a hash, so look it up.
const folder = ".wrangler/state/v3/d1/miniflare-D1DatabaseObject";
const file = readdirSync(folder).find(
  (name) => name.endsWith(".sqlite") && name !== "metadata.sqlite",
);

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  dbCredentials: { url: `${folder}/${file}` },
});

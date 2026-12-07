import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    // Drizzle Kit reads this from the environment; never commit credentials.
    url: process.env.DATABASE_URL ?? "",
  },
});

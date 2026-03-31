import type { Config } from "drizzle-kit";

export default {
  schema: "./lib/db/schema",
  dialect: "postgresql",
  out: "./lib/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  tablesFilter: ["chatbot.*"],   // CRITICAL
} satisfies Config;
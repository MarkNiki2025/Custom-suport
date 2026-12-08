import { config } from "dotenv";
import { defineConfig, env } from "prisma/config";

// Same env file as the app: .env.development (default) or .env.production
config({ path: `.env.${process.env.NODE_ENV ?? "development"}`, quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
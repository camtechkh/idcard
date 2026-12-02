import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations should use Neon's DIRECT (non-pooled) connection.
// The Vercel ↔ Neon integration provides DATABASE_URL_UNPOOLED automatically.
const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: { url },
});

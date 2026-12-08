import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { config } from "dotenv";

// Same env file as the app: .env.development (default) or .env.production
config({ path: `.env.${process.env.NODE_ENV ?? "development"}`, quiet: true });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// Support user credentials can be overridden in the env file
const email = process.env.SUPPORT_EMAIL ?? "support@example.com";
const password = process.env.SUPPORT_PASSWORD ?? "support123";
const name = process.env.SUPPORT_NAME ?? "Support";

async function main() {
  const passwordHash = await bcrypt.hash(password, 10);

  // upsert: creates the user if it doesn't exist yet;
  // otherwise just ensures the SUPPORT role (so re-running the seed doesn't fail)
  const user = await prisma.user.upsert({
    where: { email },
    update: { role: "SUPPORT" },
    create: { email, name, passwordHash, role: "SUPPORT" },
  });

  console.log(`✅ Support user ready: ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

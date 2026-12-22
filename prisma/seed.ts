import { prismaReplaceCatalog } from "../src/lib/store/prisma-store";
import { createSeedCatalog } from "../src/lib/seed-content";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to seed Azure SQL / SQL Server.");
  }
  await prismaReplaceCatalog(createSeedCatalog());
  console.log("Seeded Practical AI Skills and AI Leadership Studio tracks.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

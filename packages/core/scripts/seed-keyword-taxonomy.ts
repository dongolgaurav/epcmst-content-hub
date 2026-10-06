import "dotenv/config";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { db } from "../lib/db";
import { keywordTaxonomy } from "../lib/db/schema";

type SeedCategory = {
  category: string;
  isLocalSeo: boolean;
  keywords: string[];
};

async function main() {
  const dirname = path.dirname(fileURLToPath(import.meta.url));
  const seedPath = path.join(dirname, "..", "data", "keyword-taxonomy.example.json");
  const categories: SeedCategory[] = JSON.parse(readFileSync(seedPath, "utf-8"));

  const rows = categories.flatMap((c) =>
    c.keywords.map((keyword) => ({
      category: c.category,
      keyword,
      isLocalSeo: c.isLocalSeo,
    })),
  );

  await db.delete(keywordTaxonomy);
  await db.insert(keywordTaxonomy).values(rows);

  console.log(`Seeded ${rows.length} keywords across ${categories.length} categories.`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

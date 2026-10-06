// Loads a keyword taxonomy into the database for one workspace.
// Usage: pnpm db:seed [path/to/taxonomy.json]
// Defaults to the synthetic example. Real client taxonomies go under clients/.
import { readFileSync } from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createDb } from "../src/db/client";
import { keyword, keywordCategory, workspace } from "../src/db/schema";

const seedSchema = z.array(
  z.object({
    category: z.string().min(1),
    isLocalSeo: z.boolean(),
    keywords: z.array(z.string().min(1)),
  }),
);

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Add it to apps/dashboard/.env.local.");

  const file = process.argv[2] ?? "seed/keyword-taxonomy.example.json";
  const slug = process.env.WORKSPACE_SLUG ?? "example";
  const categories = seedSchema.parse(JSON.parse(readFileSync(path.resolve(file), "utf-8")));

  const { db, client } = createDb(url);
  try {
    await db.transaction(async (tx) => {
      const [ws] = await tx
        .insert(workspace)
        .values({ slug, name: slug })
        .onConflictDoUpdate({ target: workspace.slug, set: { name: slug } })
        .returning();

      await tx.delete(keyword).where(eq(keyword.workspaceId, ws.id));
      await tx.delete(keywordCategory).where(eq(keywordCategory.workspaceId, ws.id));

      for (const [index, group] of categories.entries()) {
        const [cat] = await tx
          .insert(keywordCategory)
          .values({
            workspaceId: ws.id,
            key: group.category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            label: group.category,
            intent: group.isLocalSeo ? "local" : "informational",
            streamFit: ["news"],
            sortOrder: index,
          })
          .returning();

        if (group.keywords.length > 0) {
          await tx.insert(keyword).values(
            group.keywords.map((term) => ({
              workspaceId: ws.id,
              categoryId: cat.id,
              keyword: term,
            })),
          );
        }
      }
    });

    const total = categories.reduce((n, c) => n + c.keywords.length, 0);
    console.log(`Seeded ${total} keywords across ${categories.length} categories for "${slug}".`);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

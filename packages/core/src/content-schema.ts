// Frontmatter shape for a news article. The hub's Astro content collection and
// the export adapter both use this, so the two cannot drift apart.
import { z } from "zod";

export const newsFrontmatterSchema = z.object({
  title: z.string().min(10).max(120),
  description: z.string().min(50).max(180),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "lowercase words separated by hyphens"),
  stream: z.literal("news"),
  publishedAt: z.coerce.date(),
  targetKeywords: z.array(z.string().min(1)).min(1),
  sourceUrl: z.url(),
  sourceName: z.string().min(1),
  // Link to the relevant high-intent service page, when one exists.
  relatedServiceUrl: z.url().optional(),
});

export type NewsFrontmatter = z.infer<typeof newsFrontmatterSchema>;

import { z } from "zod";
import { sectorEnum, regionEnum } from "./db/schema";

/**
 * Placeholder mirror of the Astro site's `src/content/config.ts` Zod schema.
 * This is NOT yet synced against a real epcmst-site repo (none was wired up
 * for this build) — replace field-for-field once that repo exists, and wire
 * up scripts/verify-schema-sync.ts to keep the two from drifting.
 */
export const contentFrontmatterSchema = z.object({
  title: z
    .string()
    .min(1, { error: "Title is required." })
    .max(70, { error: "Title must be 70 characters or fewer." }),
  seoTitle: z
    .string()
    .min(1, { error: "SEO title is required." })
    .max(60, { error: "SEO title must be 60 characters or fewer." }),
  description: z
    .string()
    .min(1, { error: "Description is required." })
    .max(160, { error: "Meta description must be 160 characters or fewer." }),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
      error: "Slug must be lowercase, hyphen-separated (e.g. modular-offshore-platforms).",
    }),
  tags: z
    .array(z.string().min(1))
    .min(1, { error: "At least one tag is required." })
    .max(8, { error: "No more than 8 tags." }),
  sector: z.enum(sectorEnum, { error: "Select a sector." }),
  region: z.enum(regionEnum, { error: "Select a region (AB, BC, or SK)." }),
  city: z.string().optional(),
  publishDate: z.iso.date({ error: "publishDate must be an ISO date (YYYY-MM-DD)." }),
  draft: z.boolean().default(true),
});

export type ContentFrontmatter = z.infer<typeof contentFrontmatterSchema>;

export type FieldErrors = Record<string, string[]>;

export function validateFrontmatter(data: unknown): {
  isValid: boolean;
  errors: FieldErrors;
} {
  const result = contentFrontmatterSchema.safeParse(data);
  if (result.success) {
    return { isValid: true, errors: {} };
  }
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_root";
    errors[key] = [...(errors[key] ?? []), issue.message];
  }
  return { isValid: false, errors };
}

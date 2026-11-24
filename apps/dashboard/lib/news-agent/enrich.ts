// Adds the extras to new drafts before they are saved: related government
// datasets (Open Government) and a header photo (Unsplash, picked
// automatically; the reviewer can change it on the Review page). Each extra is
// optional: if a service fails, the draft is saved without it, the reason is
// logged, and a plain note is returned for the page.
import type { HeroImage } from "@content-hub/core";
import { findRelatedDatasets, type RelatedDataset } from "@/lib/integrations/open-gov";
import { registerPhotoUse, searchPhotos, unsplashConfigured } from "@/lib/integrations/unsplash";

export type DraftExtras = { relatedData: RelatedDataset[]; heroImage: HeroImage | null };

export async function enrichDrafts(topics: string[]): Promise<{ extras: DraftExtras[]; problems: string[] }> {
  const problems = new Set<string>();
  const unique = [...new Set(topics)];

  // One lookup per topic, not per draft.
  const datasets = new Map<string, RelatedDataset[]>();
  const photos = new Map<string, HeroImage[]>();
  await Promise.all(
    unique.map(async (topic) => {
      try {
        datasets.set(topic, await findRelatedDatasets(topic, 3));
      } catch (error) {
        console.warn("Related public data lookup failed:", error instanceof Error ? error.message : "unknown error");
        problems.add("Related public data could not be looked up this time.");
      }
      if (!unsplashConfigured()) return;
      try {
        photos.set(topic, await searchPhotos(topic, 6));
      } catch (error) {
        console.warn("Photo search failed:", error instanceof Error ? error.message : "unknown error");
        problems.add("No header photo could be found this time. You can pick one on the Review page.");
      }
    }),
  );

  // Drafts on the same topic get different photos.
  const used = new Map<string, number>();
  const extras = topics.map((topic) => {
    const list = photos.get(topic) ?? [];
    const n = used.get(topic) ?? 0;
    used.set(topic, n + 1);
    return { relatedData: datasets.get(topic) ?? [], heroImage: list.length > 0 ? list[n % list.length] : null };
  });
  await Promise.all(extras.filter((e) => e.heroImage).map((e) => registerPhotoUse(e.heroImage as HeroImage)));
  return { extras, problems: [...problems] };
}

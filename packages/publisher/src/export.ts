// Export adapter (v1 default). Writes an approved item as an Astro markdown file
// plus social copy, for the client to place on their own site.
// STUB: returns a placeholder path. The real file writer comes in the vertical slice.
import type { ContentItem } from "@content-hub/core";
import type { PublishAdapter, PublishResult } from "@content-hub/core";

export function createExportAdapter(_config: { outputDir: string }): PublishAdapter {
  return {
    name: "export",
    async publish(item: ContentItem): Promise<PublishResult> {
      return { outputRef: `exports/${item.stream}/${item.slug}.md (not written yet: stub)` };
    },
  };
}

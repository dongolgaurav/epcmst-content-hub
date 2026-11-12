// Hub adapter. Publishing to the public hub needs no file or outside service:
// the hub reads published articles straight from the database. This adapter
// only reports where the article will appear. The status change that makes it
// visible is written by publishApprovedItem, after the approval check.
import type { ContentItem, PublishAdapter, PublishResult } from "@content-hub/core";

export function createHubAdapter(config: { basePath?: string } = {}): PublishAdapter {
  const basePath = (config.basePath ?? "/resources").replace(/\/+$/, "");
  return {
    name: "hub",
    async publish(item: ContentItem): Promise<PublishResult> {
      return { outputRef: `${basePath}/${item.stream}/${item.slug}` };
    },
  };
}

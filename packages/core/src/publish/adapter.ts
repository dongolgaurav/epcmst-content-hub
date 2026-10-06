import type { ContentItem, PublishAdapterName } from "../db/schema";

export type PublishResult = {
  // Where the output went: a file path for export, a PR URL for github.
  outputRef: string;
};

// Every publisher implements this. It receives only approved items.
// The invariant that enforces approval lives in publish/invariant.ts, not here.
export interface PublishAdapter {
  readonly name: PublishAdapterName;
  publish(item: ContentItem): Promise<PublishResult>;
}

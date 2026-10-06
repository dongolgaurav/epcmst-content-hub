// GitHub adapter (phase 2). OFF by default. Opens a pull request on the client's
// repository. It refuses to run unless FEATURE_GITHUB_PUBLISH=true.
// STUB: no network calls are made.
import type { ContentItem } from "@content-hub/core";
import type { PublishAdapter, PublishResult } from "@content-hub/core";

export function createGithubAdapter(env: Record<string, string | undefined>): PublishAdapter {
  return {
    name: "github",
    async publish(_item: ContentItem): Promise<PublishResult> {
      if (env.FEATURE_GITHUB_PUBLISH !== "true") {
        throw new Error("GitHub publishing is off. Set FEATURE_GITHUB_PUBLISH=true to enable it.");
      }
      throw new Error("GitHub publishing is not implemented yet (phase 2 stub).");
    },
  };
}

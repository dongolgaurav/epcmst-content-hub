import type { PublishAdapter } from "@content-hub/core";
import { createExportAdapter } from "./export";
import { createGithubAdapter } from "./github";
import { createHubAdapter } from "./hub";

export { createExportAdapter } from "./export";
export { createGithubAdapter } from "./github";
export { createHubAdapter } from "./hub";

// Picks the publisher from PUBLISH_ADAPTER. Defaults to "export". Use "hub" to
// publish to the public news site, which reads published articles from the database.
export function selectPublishAdapter(
  env: Record<string, string | undefined>,
  options: { exportDir: string },
): PublishAdapter {
  const name = env.PUBLISH_ADAPTER ?? "export";
  if (name === "export") return createExportAdapter({ outputDir: options.exportDir });
  if (name === "github") return createGithubAdapter(env);
  if (name === "hub") return createHubAdapter();
  throw new Error(`Unknown PUBLISH_ADAPTER "${name}". Use "export", "github" or "hub".`);
}

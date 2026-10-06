import type { PublishAdapter } from "@content-hub/core";
import { createExportAdapter } from "./export";
import { createGithubAdapter } from "./github";

export { createExportAdapter } from "./export";
export { createGithubAdapter } from "./github";

// Picks the publisher from PUBLISH_ADAPTER. Defaults to "export".
export function selectPublishAdapter(
  env: Record<string, string | undefined>,
  options: { exportDir: string },
): PublishAdapter {
  const name = env.PUBLISH_ADAPTER ?? "export";
  if (name === "export") return createExportAdapter({ outputDir: options.exportDir });
  if (name === "github") return createGithubAdapter(env);
  throw new Error(`Unknown PUBLISH_ADAPTER "${name}". Use "export" or "github".`);
}

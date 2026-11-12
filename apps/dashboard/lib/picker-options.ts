// Reads the workspace config file (voice and data policy). Server only. Nothing
// client-specific is in code.
//
// Hosted builds do not have the gitignored client file, so the loader falls
// back to the committed example workspace and says so. If no file can be read
// at all it returns null.
import path from "node:path";
import { loadWorkspaceConfig, type WorkspaceConfig } from "@content-hub/core";

const CONFIG_DIR = path.resolve(process.cwd(), "../../config/workspaces");

export function loadWorkspaceForPicker(): { config: WorkspaceConfig; usingExample: boolean } | null {
  const wanted = process.env.WORKSPACE_SLUG ?? "example";
  for (const [slug, usingExample] of [[wanted, false], ["example", true]] as const) {
    if (usingExample && wanted === "example") break; // already tried
    try {
      return { config: loadWorkspaceConfig(path.join(CONFIG_DIR, `${slug}.yaml`)), usingExample };
    } catch {
      // try the next one
    }
  }
  return null;
}

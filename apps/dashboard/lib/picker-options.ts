// What the Research form offers: keywords, news angles and regions, read from
// the workspace config file. Server only. Nothing client-specific is in code.
//
// Hosted builds do not have the gitignored client file, so the loader falls
// back to the committed example workspace and says so. If no file can be read
// at all it returns null and the form keeps its plain topic box.
import path from "node:path";
import { loadWorkspaceConfig, type WorkspaceConfig } from "@content-hub/core";

export type PickerOptions = {
  workspaceSlug: string;
  usingExample: boolean; // true when the real workspace file was not found
  categories: { id: string; label: string; keywords: { keyword: string; standalone: boolean }[] }[];
  angles: { id: string; label: string; query: string }[];
  regions: { id: string; label: string; terms: string[] }[];
};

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

export function getPickerOptions(): PickerOptions | null {
  const loaded = loadWorkspaceForPicker();
  if (!loaded) return null;
  const { config, usingExample } = loaded;
  const generic = new Set(config.reviewFlags.too_generic_to_target_alone.map((k) => k.toLowerCase()));

  return {
    workspaceSlug: config.slug,
    usingExample,
    categories: config.categories.map((c) => ({
      id: c.id,
      label: c.label,
      keywords: c.keywords.map((keyword) => ({ keyword, standalone: !generic.has(keyword.toLowerCase()) })),
    })),
    angles: config.signalQueries.map((q) => ({ id: q.topic, label: humanise(q.topic), query: q.example })),
    regions: config.searchRegions.map((r) => ({ id: r.id, label: r.label, terms: r.terms })),
  };
}

function humanise(id: string): string {
  const text = id.replace(/[-_]+/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

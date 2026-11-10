// Writes dist/tokens.css and dist/brand.json from the workspace brand file.
// Runs before dev and build in each app (see the "predev" and "prebuild" scripts).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { brandToCss, loadBrand } from "../src/brand";

const packageRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(packageRoot, "..", "..");
const slug = process.env.WORKSPACE_SLUG ?? "example";

const { brand, source, usedFallback } = loadBrand(repoRoot, slug);
const out = path.join(packageRoot, "dist");
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "tokens.css"), brandToCss(brand));
// themeColor and backgroundColor are for the home-screen shortcut (web manifest).
writeFileSync(
  path.join(out, "brand.json"),
  JSON.stringify(
    { wordmark: brand.wordmark, themeColor: brand.color.primary_blue, backgroundColor: brand.color.surface_light },
    null,
    2,
  ),
);

console.log(`design tokens written from: ${source}`);
if (usedFallback) {
  console.warn(
    `WARNING: no brand file for workspace "${slug}". Using the fallback. Add config/workspaces/${slug}.brand.yaml or set the brand values for the build.`,
  );
}

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { parse } from "yaml";

// The homepage shows the Statistics Canada series listed in the workspace
// settings (market_figures). Only that list is read, at build time, and built
// into the server code: the rest of the settings file is not included.
function marketFigures() {
  const slug = process.env.HUB_WORKSPACE ?? "example";
  try {
    const file = fileURLToPath(new URL(`../../config/workspaces/${slug}.yaml`, import.meta.url));
    const raw = parse(readFileSync(file, "utf-8")) ?? {};
    const list = Array.isArray(raw.market_figures) ? raw.market_figures : [];
    return list
      .filter((m) => m && typeof m.label === "string" && Number.isInteger(m.product_id) && typeof m.coordinate === "string")
      .map((m) => ({ label: m.label, productId: m.product_id, coordinate: m.coordinate }));
  } catch {
    return []; // no settings file: the homepage leaves the figures out
  }
}

// Rendered on request, so an approved article appears as soon as it is published.
export default defineConfig({
  output: "server",
  adapter: vercel(),
  vite: {
    plugins: [tailwindcss()],
    define: { __HUB_MARKET_FIGURES__: JSON.stringify(marketFigures()) },
  },
});

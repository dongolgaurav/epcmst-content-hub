import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

// Rendered on request, so an approved article appears as soon as it is published.
export default defineConfig({
  output: "server",
  adapter: vercel(),
});

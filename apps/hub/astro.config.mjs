import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// Rendered on request, so an approved article appears as soon as it is published.
// The React integration lets the hub reuse the shared components in packages/hub-kit
// without any client-side JavaScript: pages render them to static HTML.
export default defineConfig({
  output: "server",
  adapter: vercel(),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});

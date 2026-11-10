// Writes the offline page the app shows when the site cannot load.
// Name and colors come from the workspace brand file, the wording and site
// address from the workspace mobile file. Run: pnpm --filter @content-hub/mobile www
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const appRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(appRoot, "..", "..");
const slug = process.env.WORKSPACE_SLUG ?? "example";
const read = (file) => parse(readFileSync(path.join(repoRoot, "config", "workspaces", file), "utf-8"));

const mobile = read(`${slug}.mobile.yaml`);
const brand = read(`${slug}.brand.yaml`);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(brand.wordmark)}</title>
<style>
  body { margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box;
         font-family: ${brand.font.family}; background: ${brand.color.surface_light}; color: ${brand.color.charcoal}; }
  main { max-width: 360px; text-align: center; }
  h1 { font-size: 22px; margin: 0 0 8px; letter-spacing: ${brand.font.heading_tracking}; }
  p { margin: 0 0 24px; line-height: 1.5; opacity: 0.8; }
  .brand { font-weight: 700; margin-bottom: 24px; color: ${brand.color.primary_blue}; }
  button { background: ${brand.color.primary_blue}; color: ${brand.color.surface_white}; border: 0; border-radius: ${brand.button.radius};
           padding: 12px 24px; font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
</style>
</head>
<body>
<main>
  <div class="brand">${esc(brand.wordmark)}</div>
  <h1>${esc(mobile.offline_title)}</h1>
  <p>${esc(mobile.offline_message)}</p>
  <button type="button" onclick="window.location.href='${esc(mobile.server_url)}'">Try again</button>
</main>
</body>
</html>
`;

const out = path.join(appRoot, "www");
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, "index.html"), html);
console.log("wrote www/index.html");

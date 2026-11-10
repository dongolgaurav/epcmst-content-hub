// Draws the app icon and the splash screen into the Android and iOS projects,
// from the workspace's logo files and brand colors. Each image is rewritten at
// the size the template already has, so nothing else needs to change.
// Run after `cap add`, or when the logo changes: pnpm --filter @content-hub/mobile assets
import { readdirSync, readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { parse } from "yaml";

const appRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(appRoot, "..", "..");
const slug = process.env.WORKSPACE_SLUG ?? "example";
const dir = path.join(repoRoot, "config", "workspaces");

const brand = parse(readFileSync(path.join(dir, `${slug}.brand.yaml`), "utf-8"));
const roundedSvg = readFileSync(path.join(dir, `${slug}.logo-icon.svg`));
const fullBleedSvg = readFileSync(path.join(dir, `${slug}.logo-icon-fullbleed.svg`), "utf-8");
// The mark on its own: the full-bleed file without its background square.
const markSvg = Buffer.from(fullBleedSvg.replace(/<rect width="512" height="512"[^>]*\/>/, ""));
const fullBleed = Buffer.from(fullBleedSvg);
const background = brand.color.charcoal;

const render = (svg, size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer();
const circle = (size) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#fff"/></svg>`);

async function size(file) {
  const m = await sharp(file).metadata();
  return { w: m.width, h: m.height };
}

async function splash(file) {
  const { w, h } = await size(file);
  const logo = await render(fullBleed, Math.round(Math.min(w, h) * 0.3));
  const image = await sharp({ create: { width: w, height: h, channels: 4, background } })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toBuffer();
  writeFileSync(file, image);
  return `${path.relative(appRoot, file)} (${w}x${h})`;
}

const written = [];
const put = async (file, buffer) => {
  writeFileSync(file, buffer);
  written.push(path.relative(appRoot, file));
};

// ---- Android -------------------------------------------------------------
const res = path.join(appRoot, "android", "app", "src", "main", "res");
if (existsSync(res)) {
  for (const entry of readdirSync(res)) {
    const full = path.join(res, entry);
    if (!statSync(full).isDirectory()) continue;
    if (entry.startsWith("mipmap-") && !entry.includes("anydpi")) {
      const icon = path.join(full, "ic_launcher.png");
      const round = path.join(full, "ic_launcher_round.png");
      const foreground = path.join(full, "ic_launcher_foreground.png");
      if (existsSync(icon)) await put(icon, await render(roundedSvg, (await size(icon)).w));
      if (existsSync(round)) {
        const n = (await size(round)).w;
        await put(round, await sharp(await render(fullBleed, n)).composite([{ input: circle(n), blend: "dest-in" }]).png().toBuffer());
      }
      if (existsSync(foreground)) await put(foreground, await render(markSvg, (await size(foreground)).w));
    }
    if (entry.startsWith("drawable") && existsSync(path.join(full, "splash.png"))) {
      written.push(await splash(path.join(full, "splash.png")));
    }
  }
  const bg = path.join(res, "values", "ic_launcher_background.xml");
  if (existsSync(bg)) {
    writeFileSync(bg, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${background}</color>\n</resources>\n`);
    written.push(path.relative(appRoot, bg));
  }
}

// ---- iOS -----------------------------------------------------------------
const xcassets = path.join(appRoot, "ios", "App", "App", "Assets.xcassets");
if (existsSync(xcassets)) {
  const icon = path.join(xcassets, "AppIcon.appiconset", "AppIcon-512@2x.png");
  if (existsSync(icon)) await put(icon, await render(fullBleed, 1024));
  const splashDir = path.join(xcassets, "Splash.imageset");
  if (existsSync(splashDir)) {
    for (const f of readdirSync(splashDir).filter((n) => n.endsWith(".png"))) {
      written.push(await splash(path.join(splashDir, f)));
    }
  }
}

console.log(`wrote ${written.length} files`);
for (const w of written) console.log("  " + w);

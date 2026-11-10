// Makes the home-screen and browser-tab icons from the workspace's logo files.
// Run it by hand when the logo changes: pnpm --filter @content-hub/dashboard icons
// The PNG files it writes are committed, so a normal build does not need it.
//
// Reads, from config/workspaces/:
//   <slug>.logo-icon.svg            rounded tile  -> browser tab, Android "any"
//   <slug>.logo-icon-fullbleed.svg  square, no rounded corners, content kept
//                                   inside the safe zone -> iPhone, Android "maskable"
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const appRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(appRoot, "..", "..");
const slug = process.env.WORKSPACE_SLUG ?? "example";
const dir = path.join(repoRoot, "config", "workspaces");

const rounded = readFileSync(path.join(dir, `${slug}.logo-icon.svg`));
const fullBleed = readFileSync(path.join(dir, `${slug}.logo-icon-fullbleed.svg`));

const targets = [
  { from: rounded, size: 64, file: path.join("app", "icon.png") }, // browser tab
  { from: fullBleed, size: 180, file: path.join("app", "apple-icon.png") }, // iPhone home screen
  { from: rounded, size: 192, file: path.join("public", "icon-192.png") }, // Android
  { from: rounded, size: 512, file: path.join("public", "icon-512.png") }, // Android, large
  { from: fullBleed, size: 512, file: path.join("public", "icon-maskable-512.png") }, // Android adaptive
];

mkdirSync(path.join(appRoot, "public"), { recursive: true });
for (const t of targets) {
  const out = path.join(appRoot, t.file);
  await sharp(t.from, { density: 384 }).resize(t.size, t.size).png({ compressionLevel: 9 }).toFile(out);
  console.log(`wrote ${t.file} (${t.size}x${t.size})`);
}

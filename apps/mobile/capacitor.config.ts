// Capacitor wraps the live website in a native app window. Everything
// workspace-specific (app id, the site address, the app name) is read from the
// workspace config files, so this file stays client-neutral.
import type { CapacitorConfig } from "@capacitor/cli";
import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

const repoRoot = path.resolve(process.cwd(), "..", "..");
const slug = process.env.WORKSPACE_SLUG ?? "example";
const readConfig = (file: string) => parse(readFileSync(path.join(repoRoot, "config", "workspaces", file), "utf-8"));

const mobile = readConfig(`${slug}.mobile.yaml`);
const brand = readConfig(`${slug}.brand.yaml`);

const config: CapacitorConfig = {
  appId: mobile.app_id,
  appName: brand.wordmark,
  // Holds only the offline page. The real app is the live site below.
  webDir: "www",
  server: {
    url: mobile.server_url,
    cleartext: false,
    // Shown from the app itself when the site cannot load.
    errorPath: "index.html",
  },
};

export default config;

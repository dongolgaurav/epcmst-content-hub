// Dry run only. Lists the client data this repository holds. Nothing is deleted.
// Deletion is not built yet (see README.md in this folder).
import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..");
const clientsDir = path.join(root, "clients");
const workspaceDir = path.join(root, "config", "workspaces");

// Lists files in a folder, including subfolders.
function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true })
    .map((name) => path.join(dir, String(name)))
    .filter((file) => statSync(file).isFile());
}

const clientFiles = listFiles(clientsDir);
// Every workspace file except the committed template and example is client data.
const committed = new Set(["_template.yaml", "example.yaml"]);
const realConfigFiles = listFiles(workspaceDir).filter((file) => {
  const name = path.basename(file);
  return name.endsWith(".yaml") && !committed.has(name);
});

const found = [...clientFiles, ...realConfigFiles];

if (found.length === 0) {
  console.log("No client data found in this repository.");
} else {
  console.log("Client data found (dry run, nothing deleted):");
  for (const file of found) console.log(`  ${path.relative(root, file)}`);
  console.log("Deletion is not built yet. See scripts/purge-client-data/README.md.");
}

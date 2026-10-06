// Read/write database connection for the dashboard. Server-only.
// DATABASE_URL uses the owner role. The hub uses its own read-only role.
import { createDb } from "@content-hub/core";

let cached: ReturnType<typeof createDb> | undefined;

export function getDb() {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
    cached = createDb(url);
  }
  return cached.db;
}

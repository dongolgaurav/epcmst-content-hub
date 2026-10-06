// Server-only read connection for the public hub. Uses HUB_DATABASE_URL, which
// must be a read-only database role. The browser never receives this value.
import { createDb, type Db } from "@content-hub/core";

export type HubDbResult<T> =
  | { state: "unconfigured" }
  | { state: "failed"; error: string }
  | { state: "ok"; value: T };

export async function withHubDb<T>(fn: (db: Db) => Promise<T>): Promise<HubDbResult<T>> {
  const url = process.env.HUB_DATABASE_URL;
  if (!url) return { state: "unconfigured" };

  const { db, client } = createDb(url);
  try {
    return { state: "ok", value: await fn(db) };
  } catch (err) {
    return { state: "failed", error: err instanceof Error ? err.message : "unknown error" };
  } finally {
    await client.end();
  }
}

export const hubWorkspaceSlug = () => process.env.HUB_WORKSPACE ?? "example";

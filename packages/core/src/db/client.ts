import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Supabase's pooled connection does not support prepared statements.
export function createDb(url: string) {
  const client = postgres(url, { prepare: false, max: 5 });
  return { db: drizzle(client, { schema }), client };
}

export type Db = ReturnType<typeof createDb>["db"];

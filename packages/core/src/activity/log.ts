// The activity log: a plain record of what happened, for the dashboard to show.
// Used here for the automatic news run, so each run leaves a line saying what
// it searched, found, drafted and what failed.
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { activity } from "../db/schema";

export async function recordActivity(
  db: Db,
  input: { workspaceId: string; kind: string; detail: Record<string, unknown>; actorId?: string | null },
) {
  await db.insert(activity).values({
    workspaceId: input.workspaceId,
    actorId: input.actorId ?? null,
    kind: input.kind,
    detail: input.detail,
  });
}

export async function listRecentActivity(db: Db, workspaceId: string, kind: string, limit = 10) {
  return db
    .select({ id: activity.id, detail: activity.detail, createdAt: activity.createdAt })
    .from(activity)
    .where(and(eq(activity.workspaceId, workspaceId), eq(activity.kind, kind)))
    .orderBy(desc(activity.createdAt))
    .limit(limit);
}

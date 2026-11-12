// THE PUBLISH INVARIANT.
// A content item may become "published" only if it is approved and has a recorded
// review with decision = "approved". This is the only file in the repo that writes
// status = "published". Do not add another write path.
import { and, desc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { contentItem, publishRecord, review } from "../db/schema";
import type { PublishAdapter, PublishResult } from "./adapter";

export class PublishBlockedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PublishBlockedError";
  }
}

export async function publishApprovedItem(
  db: Db,
  input: { contentItemId: string; adapter: PublishAdapter },
): Promise<PublishResult> {
  const { contentItemId, adapter } = input;

  const [item] = await db.select().from(contentItem).where(eq(contentItem.id, contentItemId)).limit(1);
  if (!item) throw new PublishBlockedError("Content item not found.");
  // An earlier approval is not enough: the item must still be approved now. A
  // draft approved and then rejected, or already published, is refused.
  if (item.status !== "approved") {
    throw new PublishBlockedError(
      item.status === "published" ? "This article is already published." : "Only an approved article can be published.",
    );
  }

  const [approval] = await db
    .select()
    .from(review)
    .where(and(eq(review.contentItemId, contentItemId), eq(review.decision, "approved")))
    .orderBy(desc(review.createdAt))
    .limit(1);
  if (!approval) throw new PublishBlockedError("No approval is recorded for this item.");

  // The external write happens first. The status change follows only if it succeeds.
  const result = await adapter.publish(item);

  await db.transaction(async (tx) => {
    await tx
      .update(contentItem)
      .set({ status: "published", publishedAt: new Date(), updatedAt: new Date() })
      .where(eq(contentItem.id, contentItemId));
    await tx.insert(publishRecord).values({
      contentItemId,
      reviewId: approval.id,
      adapter: adapter.name,
      outputRef: result.outputRef,
    });
  });

  return result;
}

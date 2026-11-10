"use server";

// Approve, reject or save edits on one saved draft. The depth check for
// approving runs in decideOnItem on the server, so the screen cannot skip it.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { decideOnItem } from "@content-hub/core";
import { getDb } from "../../../../lib/db";
import { getCurrentUser } from "../../../../lib/session";

export type ReviewState = { error: string | null; notice: string | null };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INTENTS = ["approve", "reject", "save"] as const;

export async function submitDecision(_prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  const intent = String(formData.get("intent") ?? "") as (typeof INTENTS)[number];
  if (!UUID.test(id) || !INTENTS.includes(intent)) return { error: "That request could not be read.", notice: null };

  let result;
  try {
    result = await decideOnItem(getDb(), {
      contentItemId: id,
      owner: { authUserId: user.id, email: user.email ?? "unknown" },
      action: intent,
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      take: String(formData.get("take") ?? "").slice(0, 200),
      reason: String(formData.get("reason") ?? "").slice(0, 500),
    });
  } catch {
    return { error: "Could not save that. Nothing was changed. Try again.", notice: null };
  }

  if (!result.ok) return { error: result.problems.join(" "), notice: null };

  revalidatePath("/inbox");
  revalidatePath("/my-decisions");
  revalidatePath(`/review/${id}`);
  if (intent === "save") return { error: null, notice: "Changes saved." };
  redirect("/inbox");
}

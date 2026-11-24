"use server";

// Approve, reject or save edits on one saved draft. The depth check for
// approving runs in decideOnItem on the server, so the screen cannot skip it.
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { decideOnItem, publishApprovedItem, PublishBlockedError, setHeroImage, type HeroImage } from "@content-hub/core";
import { registerPhotoUse } from "../../../../lib/integrations/unsplash";
import { selectPublishAdapter } from "@content-hub/publisher";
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

export type PublishState = { error: string | null };

// Publishes an approved article to the public site. The approval check is in
// publishApprovedItem, the only code that can mark an article published.
export async function publishItem(_prev: PublishState, formData: FormData): Promise<PublishState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) return { error: "That request could not be read." };

  try {
    // The hosted dashboard publishes to the public site unless told otherwise.
    const env = { ...process.env, PUBLISH_ADAPTER: process.env.PUBLISH_ADAPTER ?? "hub" };
    const adapter = selectPublishAdapter(env, { exportDir: process.env.EXPORT_DIR ?? "exports" });
    await publishApprovedItem(getDb(), { contentItemId: id, adapter });
  } catch (error) {
    if (error instanceof PublishBlockedError) return { error: error.message };
    return { error: "Could not publish. Nothing was changed. Try again." };
  }

  revalidatePath("/inbox");
  revalidatePath(`/review/${id}`);
  return { error: null };
}

export type PhotoState = { error: string | null };

// Only photos that really come from Unsplash are accepted, so the page cannot
// be used to put any other address on the public site.
function readPhoto(raw: unknown): HeroImage | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Record<string, unknown>;
  const text = (k: string) => (typeof p[k] === "string" ? (p[k] as string).slice(0, 500) : "");
  const photo: HeroImage = {
    id: text("id"),
    url: text("url"),
    thumb: text("thumb"),
    alt: text("alt"),
    author: text("author"),
    authorUrl: text("authorUrl"),
    photoUrl: text("photoUrl"),
    downloadLocation: text("downloadLocation"),
  };
  const ok =
    photo.id &&
    photo.author &&
    photo.url.startsWith("https://images.unsplash.com/") &&
    photo.thumb.startsWith("https://images.unsplash.com/") &&
    photo.authorUrl.startsWith("https://unsplash.com/") &&
    photo.photoUrl.startsWith("https://unsplash.com/") &&
    photo.downloadLocation.startsWith("https://api.unsplash.com/");
  return ok ? photo : null;
}

// Chooses a different header photo, or removes it (no photo given).
export async function choosePhoto(_prev: PhotoState, formData: FormData): Promise<PhotoState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const id = String(formData.get("id") ?? "");
  if (!UUID.test(id)) return { error: "That request could not be read." };
  const raw = String(formData.get("photo") ?? "");
  let photo: HeroImage | null = null;
  if (raw) {
    try {
      photo = readPhoto(JSON.parse(raw));
    } catch {
      photo = null;
    }
    if (!photo) return { error: "That photo could not be used." };
  }

  try {
    const out = await setHeroImage(getDb(), id, photo);
    if (!out.ok) return { error: out.problem ?? "The photo could not be saved." };
  } catch {
    return { error: "The photo could not be saved. Try again." };
  }
  if (photo) await registerPhotoUse(photo);
  revalidatePath(`/review/${id}`);
  return { error: null };
}

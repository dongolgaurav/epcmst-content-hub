// Unsplash: a header photo for each article. Needs UNSPLASH_ACCESS_KEY (a
// secret in Vercel). This follows Unsplash's API rules:
//   - show the photo from Unsplash's own address (no copying),
//   - credit the photographer and Unsplash, with links,
//   - tell Unsplash when a photo is used (registerPhotoUse).
// Only the topic words are sent.
import type { HeroImage } from "@content-hub/core";

const API = "https://api.unsplash.com";
const UTM = "utm_source=industry_content_hub&utm_medium=referral";

export type { HeroImage };

function key(): string | null {
  return process.env.UNSPLASH_ACCESS_KEY || null;
}

export function unsplashConfigured(): boolean {
  return key() !== null;
}

export async function searchPhotos(query: string, count = 6): Promise<HeroImage[]> {
  const k = key();
  if (!k) throw new Error("UNSPLASH_ACCESS_KEY is not set");
  const params = new URLSearchParams({ query, per_page: String(count), orientation: "landscape", content_filter: "high" });
  const res = await fetch(`${API}/search/photos?${params}`, {
    headers: { Authorization: `Client-ID ${k}`, "Accept-Version": "v1" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Unsplash answered ${res.status}`);
  const data = (await res.json()) as {
    results?: {
      id: string;
      alt_description?: string | null;
      description?: string | null;
      urls: { regular: string; small: string };
      links: { html: string; download_location: string };
      user: { name: string; links: { html: string } };
    }[];
  };
  return (data.results ?? []).map((p) => ({
    id: p.id,
    url: p.urls.regular,
    thumb: p.urls.small,
    alt: (p.alt_description || p.description || query).slice(0, 200),
    author: p.user.name,
    authorUrl: `${p.user.links.html}?${UTM}`,
    photoUrl: `${p.links.html}?${UTM}`,
    downloadLocation: p.links.download_location,
  }));
}

// Unsplash asks to be told each time a photo is chosen. A failure here is
// logged and ignored: it must not stop the draft from being saved.
export async function registerPhotoUse(image: Pick<HeroImage, "downloadLocation">): Promise<void> {
  const k = key();
  if (!k || !image.downloadLocation.startsWith(`${API}/`)) return;
  try {
    await fetch(image.downloadLocation, { headers: { Authorization: `Client-ID ${k}` }, signal: AbortSignal.timeout(5000) });
  } catch (error) {
    console.warn("Unsplash use not recorded:", error instanceof Error ? error.message : "unknown error");
  }
}

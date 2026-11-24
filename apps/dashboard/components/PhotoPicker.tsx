"use client";

// Header photo on the Review page. The app picks one automatically when the
// draft is made; here the reviewer can see it, change it or remove it.
import { startTransition, useActionState, useState } from "react";
import type { HeroImage } from "@content-hub/core";
import { choosePhoto, type PhotoState } from "../app/(app)/review/[id]/actions";
import { Button } from "./Button";

const initial: PhotoState = { error: null };
const fieldClass =
  "w-full rounded-button border border-charcoal/15 bg-surface-white px-3 py-2 text-sm text-charcoal focus:border-primary focus:outline-none";

export function PhotoPicker({ id, current, topic, canChange }: { id: string; current: HeroImage | null; topic: string; canChange: boolean }) {
  const [state, action, saving] = useActionState(choosePhoto, initial);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(topic);
  const [photos, setPhotos] = useState<HeroImage[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The Review page's side panels sit inside the draft's form, so these are
  // plain buttons that send the choice, not forms of their own.
  function save(photo: HeroImage | null) {
    const fd = new FormData();
    fd.set("id", id);
    if (photo) fd.set("photo", JSON.stringify(photo));
    startTransition(() => action(fd));
  }

  async function search() {
    setSearching(true);
    setError(null);
    try {
      const res = await fetch(`/api/photos?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) setError(typeof data.error === "string" ? data.error : "Photos could not be searched.");
      else setPhotos(data.photos as HeroImage[]);
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setSearching(false);
    }
  }

  return (
    <div>
      {current ? (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash asks for its own image address */}
          <img src={current.thumb} alt={current.alt} className="aspect-video w-full rounded-card object-cover" />
          <figcaption className="mt-2 text-xs text-charcoal/70">
            Photo by <a href={current.authorUrl} className="underline">{current.author}</a> on{" "}
            <a href="https://unsplash.com/?utm_source=industry_content_hub&utm_medium=referral" className="underline">Unsplash</a>
          </figcaption>
        </figure>
      ) : (
        <p className="text-sm text-charcoal/70">No photo yet. The article can be published without one.</p>
      )}

      {canChange && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => setOpen((v) => !v)}>
              {open ? "Close" : current ? "Change photo" : "Find a photo"}
            </Button>
            {current && (
              <Button type="button" variant="secondary" disabled={saving} onClick={() => save(null)}>Remove</Button>
            )}
          </div>
          {open && (
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault(); // do not submit the draft form
                      void search();
                    }
                  }}
                  maxLength={100} aria-label="What the photo should show" className={fieldClass} />
                <Button type="button" onClick={search} disabled={searching || !query.trim()}>
                  {searching ? "…" : "Search"}
                </Button>
              </div>
              {error && <p role="alert" className="text-sm text-charcoal">{error}</p>}
              <div className="grid grid-cols-2 gap-2">
                {photos.map((p) => (
                  <div key={p.id}>
                    <button type="button" disabled={saving} onClick={() => save(p)} className="block w-full text-left" title={`Use this photo by ${p.author}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash asks for its own image address */}
                      <img src={p.thumb} alt={p.alt} className="aspect-video w-full rounded-card object-cover hover:opacity-80" />
                      <span className="mt-1 block truncate text-xs text-charcoal/70">{p.author}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {state.error && <p role="alert" className="text-sm text-charcoal">{state.error}</p>}
        </div>
      )}
    </div>
  );
}

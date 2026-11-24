// Canada's Open Government portal (open.canada.ca, CKAN). Free, no key. Finds
// the government datasets most related to a draft's topic, so the article can
// point readers to official sources. Only the topic words are sent.
const ENDPOINT = "https://open.canada.ca/data/api/action/package_search";

export type RelatedDataset = { title: string; publisher: string; url: string };

export async function findRelatedDatasets(topic: string, limit = 3): Promise<RelatedDataset[]> {
  const params = new URLSearchParams({
    q: topic,
    rows: String(limit),
    // Recent datasets only: older ones are usually archives, not useful sources.
    fq: "metadata_modified:[NOW-3YEARS TO NOW]",
  });
  const res = await fetch(`${ENDPOINT}?${params}`, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Open Government answered ${res.status}`);
  const data = (await res.json()) as {
    success?: boolean;
    result?: { results?: { name: string; title?: string; title_translated?: { en?: string }; organization?: { title?: string } }[] };
  };
  if (!data.success) throw new Error("Open Government search failed");
  return (data.result?.results ?? [])
    .map((p) => ({
      title: (p.title_translated?.en ?? p.title ?? "").trim(),
      // Publisher names come as "English | French".
      publisher: (p.organization?.title ?? "").split("|")[0].trim(),
      url: `https://open.canada.ca/data/en/dataset/${encodeURIComponent(p.name)}`,
    }))
    .filter((d) => d.title.length > 0);
}

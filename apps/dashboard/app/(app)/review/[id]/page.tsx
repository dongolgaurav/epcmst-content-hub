import { checkDraftDepth, getDraftForReview } from "@content-hub/core";
import { getDb } from "../../../../lib/db";
import { TitleBand } from "../../../../components/TitleBand";
import { Panel } from "../../../../components/Panel";
import { PublishButton } from "../../../../components/PublishButton";
import { ReviewEditor } from "../../../../components/ReviewEditor";
import { WritingCheck } from "../../../../components/WritingCheck";
import { PhotoPicker } from "../../../../components/PhotoPicker";
import { loadWorkspaceForPicker } from "../../../../lib/picker-options";
import { getMarketFigures, periodLabel, type MarketFigure } from "../../../../lib/integrations/statcan";
import type { HeroImage } from "@content-hub/core";

// Default perspective heading. The workspace setting replaces this in the vertical slice step.
const PERSPECTIVE_HEADING = "Our perspective";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// One draft: read it, check the depth rules, and offer the decision controls
// while it is still waiting.
export default async function ReviewPage({ params }: PageProps<"/review/[id]">) {
  const { id } = await params;

  let found: Awaited<ReturnType<typeof getDraftForReview>> = null;
  let failed = false;
  if (UUID.test(id)) {
    try {
      found = await getDraftForReview(getDb(), id);
    } catch {
      failed = true;
    }
  }

  if (failed || !found) {
    return (
      <>
        <TitleBand eyebrow="Review" title="Review this draft." />
        <main className="mx-auto max-w-6xl px-6 py-10">
          <Panel>
            <p className="text-charcoal/70">
              {failed ? "This draft could not be opened. Try again in a moment." : "This draft is not available. It may have been removed."}
            </p>
          </Panel>
        </main>
      </>
    );
  }

  const { item, variants } = found;
  const depth = checkDraftDepth(
    { targetKeywords: item.targetKeywords, body: item.body, sourceUrl: item.sourceUrl },
    PERSPECTIVE_HEADING,
  );
  const aiDrafted = typeof item.frontmatter?.perspectiveDraftedBy === "string";
  const canDecide = item.status === "in_review" || item.status === "draft";
  // Where the article appears once published. Only shown if the public site's address is set.
  const hubUrl = (process.env.HUB_PUBLIC_URL ?? "").replace(/\/+$/, "");
  const publicAddress = hubUrl ? `${hubUrl}/resources/${item.stream}/${item.slug}` : null;

  // Extras saved with the draft, and today's Statistics Canada figures.
  const fm = (item.frontmatter ?? {}) as Record<string, unknown>;
  const heroImage = fm.heroImage && typeof fm.heroImage === "object" ? (fm.heroImage as HeroImage) : null;
  const relatedData = Array.isArray(fm.relatedData)
    ? (fm.relatedData as { title?: unknown; publisher?: unknown; url?: unknown }[]).filter(
        (d): d is { title: string; publisher: string; url: string } => typeof d.title === "string" && typeof d.url === "string",
      )
    : [];
  let figures: MarketFigure[] = [];
  let figuresFailed = false;
  const workspace = loadWorkspaceForPicker();
  if (workspace && workspace.config.marketFigures.length > 0) {
    try {
      figures = await getMarketFigures(workspace.config.marketFigures);
    } catch (error) {
      figuresFailed = true;
      console.warn("Statistics Canada figures unavailable:", error instanceof Error ? error.message : "unknown error");
    }
  }

  const aside = (
    <>
      <Panel>
        <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Header photo</h2>
        <div className="mt-3">
          <PhotoPicker id={item.id} current={heroImage} topic={item.targetKeywords[0] ?? item.title} canChange={item.status !== "published"} />
        </div>
      </Panel>

      {canDecide && (
        <Panel>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Spelling and grammar</h2>
          <div className="mt-3">
            <WritingCheck />
          </div>
        </Panel>
      )}

      <Panel>
        <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Target keywords</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {item.targetKeywords.map((k) => (
            <span key={k} className="rounded-button border border-charcoal/15 px-2 py-0.5 text-xs text-charcoal/80">{k}</span>
          ))}
        </div>
      </Panel>

      <Panel>
        <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Checks before approving</h2>
        {aiDrafted && (
          <p className="mt-3 text-sm text-charcoal">
            The perspective was drafted by AI. Read it, correct anything wrong, and make it yours before you approve.
          </p>
        )}
        {depth.ok ? (
          <p className="mt-3 text-sm text-charcoal">All filled in.</p>
        ) : (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-charcoal">
            {depth.problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
        {item.sourceUrl && (
          <a href={item.sourceUrl} className="mt-3 inline-block text-sm font-bold text-primary hover:underline">Source article</a>
        )}
      </Panel>

      {(figures.length > 0 || figuresFailed) && (
        <Panel>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Market figures</h2>
          {figuresFailed ? (
            <p className="mt-3 text-sm text-charcoal/70">Statistics Canada figures are not available right now.</p>
          ) : (
            <ul className="mt-3 space-y-3 text-sm">
              {figures.map((f) => (
                <li key={f.label}>
                  <p className="text-charcoal">{f.label}</p>
                  <p className="text-charcoal/70">
                    <span className="font-bold text-charcoal">{f.value}</span> in {periodLabel(f.period)}
                    {f.changePct !== null && <>, {f.changePct >= 0 ? "up" : "down"} {Math.abs(f.changePct)}% on the quarter</>}
                  </p>
                </li>
              ))}
            </ul>
          )}
          {figures[0] && (
            <a href={figures[0].tableUrl} className="mt-3 inline-block text-xs font-bold text-primary hover:underline">
              Source: Statistics Canada (index, 2023 = 100)
            </a>
          )}
        </Panel>
      )}

      {relatedData.length > 0 && (
        <Panel>
          <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Related public data</h2>
          <p className="mt-2 text-xs text-charcoal/70">Shown on the published article.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {relatedData.map((d) => (
              <li key={d.url}>
                <a href={d.url} className="font-bold text-primary hover:underline">{d.title}</a>
                {d.publisher && <span className="block text-xs text-charcoal/70">{d.publisher}</span>}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel>
        <h2 className="text-sm font-bold uppercase tracking-widest text-primary">Social posts</h2>
        {variants.length === 0 && <p className="mt-3 text-sm text-charcoal/70">No social posts yet.</p>}
        <ul className="mt-3 space-y-4">
          {variants.map((v) => (
            <li key={v.id}>
              <p className="text-xs font-bold uppercase tracking-widest text-charcoal/70">{v.channel}</p>
              <p className="mt-1 text-sm text-charcoal">{v.body}</p>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );

  return (
    <>
      <TitleBand eyebrow="Review" title={item.title} />
      <main className="mx-auto max-w-6xl px-6 py-10">
        {item.status === "approved" && (
          <Panel className="mb-8">
            <p className="font-bold text-charcoal">Approved. Your page is ready to publish.</p>
            <PublishButton id={item.id} />
          </Panel>
        )}
        {item.status === "published" && (
          <Panel className="mb-8">
            <p className="font-bold text-charcoal">Published.</p>
            {publicAddress && (
              <a href={publicAddress} className="mt-2 inline-block text-sm font-bold text-primary hover:underline">View it on the public site</a>
            )}
          </Panel>
        )}
        {item.status === "rejected" && (
          <Panel className="mb-8"><p className="font-bold text-charcoal">Rejected. This draft will not be published.</p></Panel>
        )}
        <ReviewEditor id={item.id} title={item.title} body={item.body} canDecide={canDecide} aside={aside} />
      </main>
    </>
  );
}

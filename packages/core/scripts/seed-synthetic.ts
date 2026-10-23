// Fills the "example" workspace with invented but believable data so every
// screen has something to show. Nothing here comes from a real client or a
// real person: companies, headlines, articles and people are made up, and
// source links use the reserved example.test domain.
//
// Usage (from packages/core):
//   pnpm seed:demo     wipe the demo data, then load it again
//   pnpm seed:wipe     wipe the demo data only
//
// The same numbers come out every run (a fixed random seed), so a screenshot
// or a count in a report stays true after a reload. Only the example
// workspace and users with an @example.test email are touched. Real accounts
// and any other workspace are left alone.
import { and, eq, like } from "drizzle-orm";
import { createDb } from "../src/db/client";
import {
  activity,
  appUser,
  contentItem,
  keyword,
  keywordCategory,
  keywordCoverage,
  opportunity,
  publishRecord,
  review,
  signal,
  socialVariant,
  workspace,
  type ContentStatus,
  type OpportunityStatus,
  type ReviewDecision,
} from "../src/db/schema";

// --- How much to create (change these to scale the demo) ---------------------
const SIGNAL_COUNT = 48;
const OPPORTUNITY_COUNT = 16;
const DEMO_SLUG = "example";
const DEMO_EMAIL_PATTERN = "%@example.test";

// --- A small, repeatable random generator ------------------------------------
let state = 3360;
function random(): number {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)];
const between = (min: number, max: number) => Math.floor(random() * (max - min + 1)) + min;
const daysAgo = (days: number, hour = between(7, 18)) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - days);
  d.setUTCHours(hour, between(0, 59), 0, 0);
  return d;
};
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);

// --- Invented world ------------------------------------------------------------
const COMPANIES = [
  "Northfield Energy Partners", "Cedar Ridge Resources", "Bluewater Infrastructure", "Summit Peak Industrial",
  "Prairie Crown Midstream", "Ironwood Power Group", "Tallgrass Utilities", "Redstone Fabrication",
  "Kestrel Mining Services", "Harbourlight Terminals", "Aspen Valley Renewables", "Granite Line Pipelines",
  "Silverbirch Chemicals", "Foothills Water Systems", "Oakmont Engineering", "Lakeshore Hydro",
];
const PLACES = [
  "Fort Saskatchewan", "Grande Prairie", "Red Deer", "Medicine Hat", "Lethbridge", "Edmonton", "Calgary",
  "Prince George", "Kitimat", "Fort St. John", "Kamloops", "Estevan", "Saskatoon", "Regina", "Thompson",
];
const PROJECTS = [
  "gas processing plant expansion", "pipeline loop", "water treatment upgrade", "solar and storage facility",
  "hydro refurbishment", "turnaround programme", "rail terminal", "carbon capture hub", "transmission line",
  "fabrication yard",
];
const SOURCES = ["Prairie Industry Wire", "Northern Projects Daily", "Western Build Report", "Resource Ledger", "Foothills Business Journal"];

const CATEGORIES: { label: string; intent: "commercial" | "local" | "informational" | "conversion"; terms: string[] }[] = [
  { label: "Project Advisory", intent: "commercial", terms: ["industrial project advisory", "capital project consulting", "project readiness review", "front-end loading support", "owner's engineer services", "project risk assessment"] },
  { label: "Pipelines and Facilities", intent: "informational", terms: ["pipeline engineering support", "facility expansion planning", "gas plant turnaround planning", "compressor station upgrades", "tie-in and shutdown planning", "brownfield facility design"] },
  { label: "Construction Management", intent: "commercial", terms: ["construction management services", "site supervision for remote projects", "contractor coordination", "construction schedule recovery", "commissioning and start-up support", "quality assurance for fabrication"] },
  { label: "Local Services", intent: "local", terms: ["engineering support Calgary", "project controls Edmonton", "industrial consultants Alberta", "remote site specialists Western Canada", "Fort McMurray project support", "Saskatchewan project advisors"] },
  { label: "Regulatory and Permitting", intent: "informational", terms: ["pipeline permitting timeline", "environmental assessment guidance", "regulatory approval strategy", "Indigenous consultation planning", "land access and right-of-way", "permit tracking for projects"] },
  { label: "Workforce and Staffing", intent: "conversion", terms: ["short-term engineering staffing", "specialist contractors for turnarounds", "fractional project controls lead", "experienced project coordinators", "trades availability planning", "on-demand technical experts"] },
  { label: "Cost and Schedule Control", intent: "commercial", terms: ["project cost control", "schedule risk analysis", "earned value reporting", "change order management", "capex forecasting", "contingency planning for projects"] },
];

const ANGLES = ["project-announcements", "regulatory-permitting", "environmental-assessments", "hiring-signals", "company-announcements"] as const;
type Angle = (typeof ANGLES)[number];

const HEADLINES: Record<Angle, (c: string, k: string, p: string, n: number) => string> = {
  "project-announcements": (c, k, p) => `${c} announces ${k} near ${p}`,
  "regulatory-permitting": (c, k, p) => `Regulator opens review of ${c} ${k} in ${p}`,
  "environmental-assessments": (_c, k, p) => `Environmental assessment begins for ${k} at ${p}`,
  "hiring-signals": (c, k, p, n) => `${c} hiring ${n} engineers and trades for ${p} ${k}`,
  "company-announcements": (c, k) => `${c} awards engineering contract for ${k}`,
};

const REVIEWERS = [
  { email: "avery.nakamura@example.test", name: "Avery Nakamura", role: "owner" as const, auth: "11111111-0000-4000-8000-000000000001" },
  { email: "jordan.whitfield@example.test", name: "Jordan Whitfield", role: "editor" as const, auth: "11111111-0000-4000-8000-000000000002" },
  { email: "priya.desai@example.test", name: "Priya Desai", role: "editor" as const, auth: "11111111-0000-4000-8000-000000000003" },
];
const REJECT_REASONS = [
  "Too thin on detail to be useful to our readers.",
  "The only source is a press release with no independent coverage.",
  "We covered this project last week. Wait for a real update.",
  "Outside the regions we write for.",
];
const TAKES = ["Good angle for local contractors.", "Worth a follow-up when the permit decision lands.", "Tighten the opening paragraph.", "Readers will care about the hiring numbers."];

// --- Main ---------------------------------------------------------------------------
async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set. Add it to apps/dashboard/.env.local.");
  const wipeOnly = process.argv.includes("--wipe-only");

  const { db, client } = createDb(url);
  try {
    await db.transaction(async (tx) => {
      // 1. Wipe. Deleting the workspace removes everything inside it.
      await tx.delete(workspace).where(eq(workspace.slug, DEMO_SLUG));
      await tx.delete(appUser).where(like(appUser.email, DEMO_EMAIL_PATTERN));
      if (wipeOnly) return;

      // 2. Workspace, people, keywords
      const [ws] = await tx.insert(workspace).values({ slug: DEMO_SLUG, name: "Industry.com" }).returning();
      const people = await tx
        .insert(appUser)
        .values(REVIEWERS.map((r) => ({ authUserId: r.auth, email: r.email, displayName: r.name, role: r.role })))
        .returning();

      const keywordRows: { id: string; term: string; category: string }[] = [];
      for (const [index, cat] of CATEGORIES.entries()) {
        const [c] = await tx
          .insert(keywordCategory)
          .values({
            workspaceId: ws.id,
            key: slugify(cat.label),
            label: cat.label,
            intent: cat.intent,
            streamFit: ["news"],
            sortOrder: index,
          })
          .returning();
        const rows = await tx
          .insert(keyword)
          .values(cat.terms.map((term) => ({ workspaceId: ws.id, categoryId: c.id, keyword: term })))
          .returning();
        rows.forEach((r) => keywordRows.push({ id: r.id, term: r.keyword, category: cat.label }));
      }
      const terms = keywordRows.map((k) => k.term);

      // 3. Signals: invented news items from the last eight weeks
      const signalValues = Array.from({ length: SIGNAL_COUNT }, (_, i) => {
        const angle = pick(ANGLES);
        const company = pick(COMPANIES);
        const kind = pick(PROJECTS);
        const place = pick(PLACES);
        const title = HEADLINES[angle](company, kind, place, between(12, 90));
        return {
          workspaceId: ws.id,
          sourceName: pick(SOURCES),
          sourceUrl: `https://news.example.test/${slugify(title)}-${i + 1}`,
          title,
          summary: `${company} has outlined plans for a ${kind} in the ${place} area. Timing and budget are still to be confirmed.`,
          publishedAt: daysAgo(between(1, 56)),
          matchedKeywords: [pick(terms), pick(terms)].filter((t, n, a) => a.indexOf(t) === n),
          topic: angle,
        };
      });
      const signals = await tx.insert(signal).values(signalValues).returning();

      // 4. Opportunities: ranked story ideas built from one to three signals each
      const statusPlan: OpportunityStatus[] = [
        ...Array(7).fill("drafted"), ...Array(3).fill("new"), "drafting", ...Array(2).fill("lower_ranked"), ...Array(3).fill("dismissed"),
      ];
      const oppValues = Array.from({ length: OPPORTUNITY_COUNT }, (_, i) => {
        const used = [pick(signals), pick(signals)].filter((s, n, a) => a.indexOf(s) === n);
        const status = statusPlan[i % statusPlan.length];
        const relevance = status === "lower_ranked" ? 0.3 + random() * 0.15 : 0.55 + random() * 0.4;
        const matched = used.flatMap((s) => s.matchedKeywords).filter((t, n, a) => a.indexOf(t) === n).slice(0, 2);
        return {
          workspaceId: ws.id,
          title: `What ${pick(COMPANIES)}'s ${pick(PROJECTS)} near ${pick(PLACES)} means for local contractors`,
          relevance: Number(relevance.toFixed(2)),
          score: Number((relevance * 0.7 + random() * 0.3).toFixed(2)),
          scoreReasoning:
            status === "lower_ranked"
              ? `Weak match for "${matched[0] ?? terms[0]}". Several similar stories were published this week.`
              : `Matches "${matched[0] ?? terms[0]}". Fills a gap: we have not covered ${pick(["hiring", "permitting", "project timing", "supply chain"])} for this region yet.`,
          status,
          signalIds: used.map((s) => s.id),
          matchedKeywords: matched,
          createdAt: daysAgo(between(2, 40)),
        };
      });
      const opps = await tx.insert(opportunity).values(oppValues).returning();

      // 5. Articles. Status mix: waiting for review, approved, rejected, published, draft.
      const itemPlan: ContentStatus[] = [
        "published", "published", "published", "published", "approved", "approved",
        "in_review", "in_review", "in_review", "in_review", "rejected", "rejected", "draft", "draft",
      ];
      const drafted = opps.filter((o) => o.status === "drafted").concat(opps.filter((o) => o.status !== "drafted"));
      const items = [];
      for (const [i, status] of itemPlan.entries()) {
        const opp = drafted[i % drafted.length];
        const company = pick(COMPANIES);
        const kind = pick(PROJECTS);
        const place = pick(PLACES);
        const keywordTerm = opp.matchedKeywords[0] ?? pick(terms);
        const created = daysAgo(between(3, 35));
        const title = `${company} plans ${kind} near ${place}: what it means for contractors`;
        const body = [
          `${company} has confirmed it is moving ahead with a ${kind} near ${place}. The company says early engineering is under way and that a final investment decision is expected later this year.`,
          `Local firms should expect procurement to start in stages. Long-lead items are usually ordered first, followed by site preparation and then the main construction packages.`,
          `Permits remain the main schedule risk. A delay at the review stage would push the start of construction back, which affects crew booking and equipment orders.`,
          `## Our perspective`,
          `For contractors and advisors in the region, the useful move now is to get ready for ${keywordTerm} work before the tender packages appear. ${pick([
            "Teams that already hold current safety and quality records will be best placed.",
            "Early conversations with the owner's project team often decide who is invited to bid.",
            "Expect schedule pressure, so line up experienced supervisors and project controls early.",
          ])}`,
        ].join("\n\n");
        const [row] = await tx
          .insert(contentItem)
          .values({
            workspaceId: ws.id,
            opportunityId: opp.id,
            stream: "news",
            slug: `${slugify(title)}-${i + 1}`,
            title,
            description: `${company} is advancing a ${kind} near ${place}. Here is what to watch.`,
            body,
            frontmatter: { sourceName: pick(SOURCES), region: place },
            targetKeywords: [keywordTerm],
            sourceUrl: `https://news.example.test/${slugify(title)}`,
            status,
            publishedAt: status === "published" ? new Date(created.getTime() + between(2, 6) * 86_400_000) : null,
            createdAt: created,
            updatedAt: created,
          })
          .returning();
        items.push(row);
      }

      // 6. Social posts for the articles that are past the draft stage
      const socialValues = items
        .filter((it) => it.status !== "draft")
        .flatMap((it) => [
          { contentItemId: it.id, channel: "linkedin" as const, body: `${it.title}. Our take for contractors and advisors in the region.` },
          { contentItemId: it.id, channel: "x" as const, body: `${it.description} Read more on the hub.` },
        ]);
      await tx.insert(socialVariant).values(socialValues);

      // 7. Reviews and publish records
      let reviewCount = 0;
      let publishCount = 0;
      for (const it of items) {
        if (it.status === "draft") continue;
        const reviewer = pick(people);
        const decision: ReviewDecision = it.status === "rejected" ? "rejected" : it.status === "in_review" ? "changes_requested" : "approved";
        // Articles still waiting get a review only some of the time (a "changes requested" note).
        if (it.status === "in_review" && random() < 0.5) continue;
        const reviewedAt = new Date(it.createdAt.getTime() + between(1, 3) * 86_400_000);
        const [r] = await tx
          .insert(review)
          .values({
            contentItemId: it.id,
            reviewerId: reviewer.id,
            decision,
            reason: decision === "rejected" ? pick(REJECT_REASONS) : decision === "changes_requested" ? "Please add a clearer local angle." : null,
            take: random() < 0.5 ? pick(TAKES) : null,
            createdAt: reviewedAt,
          })
          .returning();
        reviewCount++;
        await tx.insert(activity).values({
          workspaceId: ws.id,
          actorId: reviewer.id,
          kind: decision === "approved" ? "draft_approved" : decision === "rejected" ? "draft_rejected" : "changes_requested",
          detail: { contentItemId: it.id, title: it.title },
          createdAt: reviewedAt,
        });
        if (it.status === "published") {
          await tx.insert(publishRecord).values({
            contentItemId: it.id,
            reviewId: r.id,
            adapter: "export",
            outputRef: `exports/news/${it.slug}.md`,
            createdAt: it.publishedAt ?? reviewedAt,
          });
          publishCount++;
        }
      }

      // 8. Keyword coverage: how many published articles target each keyword
      const published = items.filter((it) => it.status === "published");
      await tx.insert(keywordCoverage).values(
        keywordRows.map((k) => ({
          workspaceId: ws.id,
          keywordId: k.id,
          publishedCount: published.filter((it) => it.targetKeywords.includes(k.term)).length,
        })),
      );

      // 9. Activity feed: capture and ranking events
      const feed = [
        ...signals.slice(0, 12).map((s) => ({ kind: "signal_captured", detail: { title: s.title }, at: s.capturedAt })),
        ...opps.map((o) => ({ kind: "opportunity_ranked", detail: { title: o.title, score: o.score }, at: o.createdAt })),
        ...items.map((it) => ({ kind: "draft_created", detail: { contentItemId: it.id, title: it.title }, at: it.createdAt })),
      ];
      await tx.insert(activity).values(
        feed.map((f) => ({ workspaceId: ws.id, actorId: null, kind: f.kind, detail: f.detail, createdAt: f.at })),
      );
    });

    if (wipeOnly) {
      console.log("Demo data wiped. The example workspace and @example.test users are gone.");
      return;
    }

    // Report what is in the database now
    const [ws] = await db.select().from(workspace).where(eq(workspace.slug, DEMO_SLUG));
    const counts = {
      workspace: 1,
      keyword_category: (await db.select().from(keywordCategory).where(eq(keywordCategory.workspaceId, ws.id))).length,
      keyword: (await db.select().from(keyword).where(eq(keyword.workspaceId, ws.id))).length,
      signal: (await db.select().from(signal).where(eq(signal.workspaceId, ws.id))).length,
      opportunity: (await db.select().from(opportunity).where(eq(opportunity.workspaceId, ws.id))).length,
      content_item: (await db.select().from(contentItem).where(eq(contentItem.workspaceId, ws.id))).length,
      social_variant: (await db.select().from(socialVariant)).length,
      app_user: (await db.select().from(appUser).where(like(appUser.email, DEMO_EMAIL_PATTERN))).length,
      review: (await db.select().from(review)).length,
      publish_record: (await db.select().from(publishRecord)).length,
      keyword_coverage: (await db.select().from(keywordCoverage).where(eq(keywordCoverage.workspaceId, ws.id))).length,
      activity: (await db.select().from(activity).where(eq(activity.workspaceId, ws.id))).length,
    };
    console.log("Demo data loaded:");
    for (const [table, n] of Object.entries(counts)) console.log(`  ${table.padEnd(18)} ${n}`);
    console.log(`  ${"TOTAL".padEnd(18)} ${Object.values(counts).reduce((a, b) => a + b, 0)}`);
  } finally {
    await client.end({ timeout: 5 });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});

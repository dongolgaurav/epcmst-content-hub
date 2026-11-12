// The single source of truth for the database schema.
// drizzle-kit generates SQL from this file into supabase/migrations/.
// Do not keep a second, hand-written copy of any table anywhere.
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export type StreamId = "news" | "service-updates" | "faq";
export type OpportunityStatus = "new" | "drafting" | "drafted" | "dismissed" | "lower_ranked";
export type ContentStatus = "draft" | "in_review" | "approved" | "rejected" | "published";
export type ReviewDecision = "approved" | "changes_requested" | "rejected";
export type SocialChannel = "linkedin" | "x";
export type PublishAdapterName = "export" | "github" | "hub";

const createdAt = timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

// Supabase Auth owns sign-in. This table is the app's own user record.
// v1 has one row (Max). Modelled as a real table so more users can be added later.
export const appUser = pgTable("app_user", {
  id: uuid("id").primaryKey().defaultRandom(),
  authUserId: uuid("auth_user_id").notNull().unique(),
  email: text("email").notNull(),
  displayName: text("display_name"),
  role: text("role").$type<"owner" | "editor">().notNull().default("owner"),
  createdAt,
});

export const workspace = pgTable("workspace", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  createdAt,
});

export const keywordCategory = pgTable(
  "keyword_category",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    key: text("key").notNull(),
    label: text("label").notNull(),
    intent: text("intent").notNull(),
    streamFit: jsonb("stream_fit").$type<StreamId[]>().notNull().default([]),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [unique("keyword_category_key").on(t.workspaceId, t.key)],
);

export const keyword = pgTable(
  "keyword",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").notNull().references(() => keywordCategory.id, { onDelete: "cascade" }),
    keyword: text("keyword").notNull(),
    // false for terms like "Audit" that are only supporting matches, never standalone queries
    standaloneQuery: boolean("standalone_query").notNull().default(true),
    nearDuplicateGroup: text("near_duplicate_group"),
  },
  (t) => [unique("keyword_workspace_term").on(t.workspaceId, t.keyword)],
);

export const signal = pgTable(
  "signal",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    matchedKeywords: jsonb("matched_keywords").$type<string[]>().notNull().default([]),
    topic: text("topic"),
    capturedAt: timestamp("captured_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("signal_source_url").on(t.workspaceId, t.sourceUrl)],
);

export const opportunity = pgTable("opportunity", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  relevance: real("relevance").notNull(),
  score: real("score").notNull(),
  // Plain-language reason shown in the UI, e.g. "Matches 'example advisory firm'. Fills a gap: project announcements."
  scoreReasoning: text("score_reasoning").notNull(),
  status: text("status").$type<OpportunityStatus>().notNull().default("new"),
  signalIds: jsonb("signal_ids").$type<string[]>().notNull().default([]),
  matchedKeywords: jsonb("matched_keywords").$type<string[]>().notNull().default([]),
  createdAt,
  updatedAt,
});

export const contentItem = pgTable(
  "content_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    opportunityId: uuid("opportunity_id").references(() => opportunity.id, { onDelete: "set null" }),
    stream: text("stream").$type<StreamId>().notNull().default("news"),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    body: text("body").notNull(),
    frontmatter: jsonb("frontmatter").$type<Record<string, unknown>>().notNull().default({}),
    targetKeywords: jsonb("target_keywords").$type<string[]>().notNull().default([]),
    sourceUrl: text("source_url"),
    // Only the publish function in packages/core/src/publish/invariant.ts writes "published".
    status: text("status").$type<ContentStatus>().notNull().default("draft"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (t) => [unique("content_item_slug").on(t.workspaceId, t.stream, t.slug)],
);

export const socialVariant = pgTable("social_variant", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentItemId: uuid("content_item_id").notNull().references(() => contentItem.id, { onDelete: "cascade" }),
  channel: text("channel").$type<SocialChannel>().notNull(),
  body: text("body").notNull(),
});

export const review = pgTable("review", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentItemId: uuid("content_item_id").notNull().references(() => contentItem.id, { onDelete: "cascade" }),
  reviewerId: uuid("reviewer_id").notNull().references(() => appUser.id),
  decision: text("decision").$type<ReviewDecision>().notNull(),
  reason: text("reason"),
  // Optional one-line opinion from Max. Never blocks the flow.
  take: text("take"),
  createdAt,
});

export const publishRecord = pgTable("publish_record", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentItemId: uuid("content_item_id").notNull().references(() => contentItem.id, { onDelete: "cascade" }),
  reviewId: uuid("review_id").notNull().references(() => review.id),
  adapter: text("adapter").$type<PublishAdapterName>().notNull(),
  outputRef: text("output_ref").notNull(),
  createdAt,
});

export const keywordCoverage = pgTable(
  "keyword_coverage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    keywordId: uuid("keyword_id").notNull().references(() => keyword.id, { onDelete: "cascade" }),
    publishedCount: integer("published_count").notNull().default(0),
    computedAt: timestamp("computed_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique("keyword_coverage_keyword").on(t.workspaceId, t.keywordId)],
);

export const activity = pgTable("activity", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  actorId: uuid("actor_id").references(() => appUser.id),
  kind: text("kind").notNull(),
  detail: jsonb("detail").$type<Record<string, unknown>>().notNull().default({}),
  createdAt,
});

export type ContentItem = typeof contentItem.$inferSelect;

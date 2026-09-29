import {
  pgTable,
  text,
  timestamp,
  boolean,
  jsonb,
  uuid,
  primaryKey,
  integer,
} from "drizzle-orm/pg-core";
import type { AdapterAccountType } from "next-auth/adapters";

// --- NextAuth (Auth.js) tables — shape required by @auth/drizzle-adapter ---

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
});

export const accounts = pgTable(
  "accounts",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccountType>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ],
);

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })],
);

// --- Domain tables ---

export const sectorEnum = [
  "energy_transition",
  "regulatory_compliance",
  "industrial_infrastructure",
] as const;

export const regionEnum = ["AB", "BC", "SK"] as const;

export const statusEnum = [
  "draft",
  "in_review",
  "approved",
  "published",
] as const;

export const sourceEnum = [
  "ai_generated",
  "google_docs",
  "google_sheets",
  "manual",
] as const;

export const contentItems = pgTable("content_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull().default(""),
  slug: text("slug").notNull().default(""),
  seedTopic: text("seed_topic").notNull(),
  sector: text("sector", { enum: sectorEnum }),
  region: text("region", { enum: regionEnum }),
  city: text("city"),
  targetKeywords: text("target_keywords").array().notNull().default([]),
  searchIntent: text("search_intent"),
  status: text("status", { enum: statusEnum }).notNull().default("draft"),
  source: text("source", { enum: sourceEnum })
    .notNull()
    .default("ai_generated"),
  ownerId: uuid("owner_id").references(() => users.id),
  mdxBody: text("mdx_body").notNull().default(""),
  frontmatter: jsonb("frontmatter").notNull().default({}),
  reviewNotes: text("review_notes"),
  githubBranch: text("github_branch"),
  githubPrUrl: text("github_pr_url"),
  vercelDeploymentId: text("vercel_deployment_id"),
  vercelStatus: text("vercel_status"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
});

export const researchStageEnum = [
  "trends",
  "paa",
  "keyword_estimate",
  "gsc_gap",
  "gemini_brainstorm",
] as const;

export const researchResults = pgTable("research_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentItemId: uuid("content_item_id")
    .notNull()
    .references(() => contentItems.id, { onDelete: "cascade" }),
  stage: text("stage", { enum: researchStageEnum }).notNull(),
  query: text("query").notNull(),
  region: text("region", { enum: regionEnum }),
  provider: text("provider").notNull(),
  payload: jsonb("payload").notNull().default({}),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

// EPCMst's curated 7-category keyword list — seeded once via scripts/seed-keyword-taxonomy.ts
export const keywordTaxonomy = pgTable("keyword_taxonomy", {
  id: uuid("id").primaryKey().defaultRandom(),
  category: text("category").notNull(),
  keyword: text("keyword").notNull(),
  isLocalSeo: boolean("is_local_seo").notNull().default(false),
});

export const validationResults = pgTable("validation_results", {
  id: uuid("id").primaryKey().defaultRandom(),
  contentItemId: uuid("content_item_id")
    .notNull()
    .references(() => contentItems.id, { onDelete: "cascade" }),
  isValid: boolean("is_valid").notNull(),
  errors: jsonb("errors").notNull().default({}),
  validatedAt: timestamp("validated_at", { mode: "date" })
    .notNull()
    .defaultNow(),
});

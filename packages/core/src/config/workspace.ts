// Loads a workspace's configuration file. Everything client-specific comes from
// here, never from code. Unknown keys are ignored so a client file can carry
// extra notes without breaking the loader.
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { z } from "zod";

const intents = ["commercial", "local", "informational", "conversion"] as const;

const categorySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  intent: z.enum(intents),
  stream_fit_proposed: z.array(z.string()).default([]),
  keywords: z.array(z.string().min(1)).min(1),
});

// Where news is searched for. "terms" are place names an article must mention
// to count as in the region; "market" is the news edition to ask for (en-CA).
const regionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  terms: z.array(z.string().min(1)).min(1),
  market: z.string().default("en-CA"),
});

const workspaceFileSchema = z.object({
  workspace: z.string().min(1),
  client: z.string().min(1),
  region: z.string().min(1),
  search_regions: z.array(regionSchema).default([]),
  brand_file: z.string().optional(),
  enabled_streams: z.array(z.string()).default(["news"]),
  seo_targets: z.object({
    primary_proposed: z.array(z.string()).default([]),
    categories: z.array(categorySchema).min(1),
  }),
  signal_queries_proposed: z
    .array(z.object({ topic: z.string(), example: z.string() }))
    .default([]),
  review_flags: z
    .object({
      too_generic_to_target_alone: z.array(z.string()).default([]),
      near_duplicates_group_into_one_page_target: z.array(z.array(z.string())).default([]),
      likely_typo: z.array(z.object({ keyword: z.string(), suggestion: z.string() })).default([]),
      ask_max: z.array(z.object({ keyword: z.string(), question: z.string() })).default([]),
    })
    .default({
      too_generic_to_target_alone: [],
      near_duplicates_group_into_one_page_target: [],
      likely_typo: [],
      ask_max: [],
    }),
  data_policy: z
    .object({ external_llm_approved: z.boolean().default(false) })
    .default({ external_llm_approved: false }),
  scoring: z
    .object({
      relevance_threshold: z.number().min(0).max(1).default(0.5),
      auto_draft_count: z.number().int().min(0).default(5),
    })
    .default({ relevance_threshold: 0.5, auto_draft_count: 5 }),
  // Statistics Canada figures shown on the Review page and given to the AI as
  // facts it may use. product_id is the table, coordinate picks the series.
  market_figures: z
    .array(z.object({ label: z.string().min(1), product_id: z.number().int(), coordinate: z.string().min(1) }))
    .default([]),
  // The automatic news run: the topics it searches for each day, and where.
  auto_search: z
    .object({
      topics: z.array(z.string().min(1)).default([]),
      location: z.enum(["canada", "usa"]).default("canada"),
    })
    .default({ topics: [], location: "canada" }),
  voice: z.object({
    angle_prompt: z.string(),
    required_angle: z.string(),
    perspective_heading: z.string().default("Our perspective"),
  }),
});

export type WorkspaceCategory = z.infer<typeof categorySchema>;
export type SearchRegion = z.infer<typeof regionSchema>;

export type WorkspaceConfig = {
  slug: string;
  client: string;
  region: string;
  searchRegions: SearchRegion[];
  brandFile: string | null;
  enabledStreams: string[];
  primaryTargets: string[];
  categories: WorkspaceCategory[];
  signalQueries: { topic: string; example: string }[];
  reviewFlags: z.infer<typeof workspaceFileSchema>["review_flags"];
  externalLlmApproved: boolean;
  relevanceThreshold: number;
  autoDraftCount: number;
  autoSearch: { topics: string[]; location: "canada" | "usa" };
  marketFigures: { label: string; productId: number; coordinate: string }[];
  voice: { angle: string; requiredAngle: string; perspectiveHeading: string };
};

export function parseWorkspaceConfig(raw: unknown): WorkspaceConfig {
  const f = workspaceFileSchema.parse(raw);
  return {
    slug: f.workspace,
    client: f.client,
    region: f.region,
    searchRegions: f.search_regions,
    brandFile: f.brand_file ?? null,
    enabledStreams: f.enabled_streams,
    primaryTargets: f.seo_targets.primary_proposed,
    categories: f.seo_targets.categories,
    signalQueries: f.signal_queries_proposed,
    reviewFlags: f.review_flags,
    externalLlmApproved: f.data_policy.external_llm_approved,
    relevanceThreshold: f.scoring.relevance_threshold,
    autoDraftCount: f.scoring.auto_draft_count,
    autoSearch: { topics: f.auto_search.topics, location: f.auto_search.location },
    marketFigures: f.market_figures.map((m) => ({ label: m.label, productId: m.product_id, coordinate: m.coordinate })),
    voice: {
      angle: f.voice.angle_prompt,
      requiredAngle: f.voice.required_angle,
      perspectiveHeading: f.voice.perspective_heading,
    },
  };
}

export function loadWorkspaceConfig(filePath: string): WorkspaceConfig {
  return parseWorkspaceConfig(parse(readFileSync(filePath, "utf-8")));
}

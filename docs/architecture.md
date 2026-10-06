# Architecture

## The two surfaces

| Surface | App | Who sees it | What it does |
|---|---|---|---|
| Content hub | `apps/hub` (Astro, server-rendered) | Readers and search engines | Shows published news. Read-only. |
| Dashboard | `apps/dashboard` (Next.js) | Max only | Approval inbox: approve, edit then approve, or reject. |

The two surfaces share one database and one core package. They never share a route.

## Pipeline

```
keywords ──► signal capture ──► opportunity scoring ──► drafting ──► Max approves ──► publish ──► hub page
                 ▲                      ▲                                                 │
                 └──── measurement ◄────┴─────────── keyword coverage ◄───────────────────┘
```

1. **Signal capture** searches for news that uses the workspace's keywords. It keeps only articles that match a keyword, and groups duplicate coverage of one event.
2. **Opportunity scoring** ranks the groups by relevance, freshness, keyword matches and gaps in coverage. It stores a plain-language reason for each rank.
3. **Drafting** writes the top N drafts (default 5 per run) as structured output: page, frontmatter and social posts. The depth check runs before a draft reaches the inbox.
4. **Review** is Max's single approval step.
5. **Publish** writes the approved item. The export adapter is the v1 default.
6. **Measurement** counts published coverage per keyword and feeds the counts back into scoring.

## Where the rules live

| Rule | Where |
|---|---|
| Only approved items can be published | `packages/core/src/publish/invariant.ts` |
| The hub reads only published items | `packages/core/src/read/public.ts` |
| Drafts must pass the depth check | `packages/core/src/draft-guard.ts` |
| The model never decides pass or fail | Provider interface in `packages/core/src/llm/` |
| Client values come from config | `packages/core/src/config/workspace.ts` |
| Schema is defined once | `packages/core/src/db/schema.ts` |

## Data

The schema is in `packages/core/src/db/schema.ts`. Tables: `app_user`, `workspace`, `keyword_category`, `keyword`, `signal`, `opportunity`, `content_item`, `social_variant`, `review`, `publish_record`, `keyword_coverage`, `activity`.

A published item carries its frontmatter as JSON. The export adapter and the hub's Zod schema (`packages/core/src/content-schema.ts`) use the same shape.

## Packages

| Package | Role |
|---|---|
| `packages/core` | Types, database access, publish invariant, public read boundary, config loader, LLM provider interface |
| `packages/design-tokens` | Brand tokens as a Tailwind preset |
| `packages/hub-kit` | Shared hub components, used by the hub and the export layout |
| `packages/publisher` | Publishing adapters: export (v1), GitHub (phase 2, off) |
| `packages/agent/*` | Signal capture, opportunity scoring, drafting, measurement |

## Hosting

Both apps deploy to Vercel from this repository, as two projects with different root directories. The hub connects to Supabase with a read-only role. The dashboard uses the owner role. Scheduled signal capture runs as a Vercel Cron job. See `docs/deployment.md`.

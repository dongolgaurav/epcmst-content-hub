# CLAUDE.md

Project rules for future sessions. Read this before changing anything.

## What this is
A private content hub for a small expert organisation. It finds industry news that uses the client's keywords, drafts pages for approval, and publishes approved pages to a public hub. The first client is EPCMst (SEEDA). Every client-specific choice is configuration, never code.

## Two surfaces, kept separate
1. **Content hub (public)**: `apps/hub`. What readers and search engines see. v1 is news only, under `/resources/news/`.
2. **Dashboard (private)**: `apps/dashboard`. Where Max approves what the agent made. An approval inbox, not an analytics suite. One gate: approve, edit then approve, or reject.

## News only in v1
Service updates and FAQ are later phases. Their folders exist with README files only, marked "not started - later phase". Do not build them. `stream` stays a field in the data model. Only `news` is enabled, through settings.

## The publish invariant
A content item may become `published` only if it has a recorded review with `decision = approved`. This is enforced in one function: `publishApprovedItem` in `packages/core/src/publish/invariant.ts`. It is the only code that writes `status = 'published'`. Do not add another write path.

## The public read boundary
The hub reads content only through `getPublishedArticles` and `getPublishedArticle` in `packages/core/src/read/public.ts`. Both filter `status = 'published'`. Drafts, rejected items, signals, opportunities and reviews must never be reachable from the hub. The hub uses a read-only database role and connects from server code only.

## The model drafts and scores. It never decides.
The LLM produces drafts and scores for a human to review. It never decides pass or fail. The depth guardrail (`checkDraftDepth`) is plain code.

## Config, not code
Keyword targets, news sources, stream names, voice, publishing target and brand tokens come from `config/workspaces/`. Code must not contain client names, keywords, URLs, copy or logos. `packages/*`, `apps/*` and `hub-kit` are client-neutral.

## Plain language for Max and readers
Nothing Max or a reader sees may say "commit", "branch", "PR", "schema" or "validation". Use "approve", "draft", "publish", "check".

## Do not build (yet)
- Vercel deployment tracking for pull requests
- A multi-reviewer or subject-expert flow
- A copywriter role
- A 300-row inventory table
- Notifications (only the extension point in `packages/core/src/notifications.ts`)
- Service updates or FAQ logic
- Search Console integration (possible later phase; see docs/decisions.md)

## Publishing is phased
`export` is the default. It writes an Astro markdown file plus social copy. `github` is phase 2, behind `FEATURE_GITHUB_PUBLISH=true`, off by default. Social posting is copy-out only in v1.

## Confidentiality
- The repository is private. Do not add a workflow that publishes it.
- Real client data lives only in `config/workspaces/epcmst*.yaml` and `clients/`. Both are gitignored.
- Only `_template.yaml` and `example.yaml` are committed. They contain invented data.
- Seed data, tests, fixtures and README examples are synthetic.
- Do not send real client keyword data to an external LLM provider until the sponsor approves it. Keep `data_policy.external_llm_approved: false` until then.
- See docs/confidentiality.md.

## Database
- Drizzle is the one schema, in `packages/core/src/db/schema.ts`. Migrations are generated into `supabase/migrations/`.
- Do not apply migrations or touch the database without the owner's explicit instruction.
- Supabase is used for hosted Postgres and Auth only. No business logic in row-level policies, triggers or edge functions.

## Design
`docs/DESIGN.md` is the source of truth for layout, type and components (the Desk and the News Hub). `docs/design-system.md` is superseded; don't follow it. No rounded corners, shadows, gradients or emoji. No hard-coded colours in components: use the roles in `packages/design-tokens` (`bg`, `surface`, `ink`, `muted`, `line`, `accent`, `good`, `warn`, `bad`, each with a `-soft` variant, in light and dark). Brand values come from `config/workspaces/<workspace>.brand.yaml`; fonts (Barlow Condensed, IBM Plex Sans, IBM Plex Mono) are fixed by the design system, not brand-configurable. Shared components live in `packages/hub-kit` as plain React, used by the dashboard directly and by the hub through `@astrojs/react` with no `client:*` directive.

## Sign-in
Google, through Supabase Auth. Access is limited to the email in `ALLOWED_EMAIL`. NextAuth was removed.

## Next.js
This repo uses Next 16. Before writing Next code, read the bundled docs in `node_modules/next/dist/docs/`. Use `proxy.ts`, not `middleware.ts`.

## Working rules
- Do not delete a file without listing it first. Use `git mv` for anything kept.
- Do not rewrite git history. Secret rotation and history clean-up are the owner's decision.
- Do not print secret values. Report only file, commit and kind of secret.
- Every folder under `apps/*/app`, `apps/hub/src/pages`, `packages/agent` and `packages/publisher` has a README with the eight fixed headings.

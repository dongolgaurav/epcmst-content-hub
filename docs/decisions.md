# Decisions

Each decision has a date and a reason. Newest first within each group.

## Decided (2026-11-13)

**D-13 Publishing to the public news site.** Approved articles are published to the hub, which reads published articles straight from the database. A new `hub` publish method records the article's public address and writes no file, so it works on Vercel (the `export` method's files do not persist there). The hosted dashboard uses it (`PUBLISH_ADAPTER=hub`). The hub connects as a new read-only login, `hub_reader` (migration 0002), which a database rule limits to published rows and a few columns. The one publish function now also requires the article to be currently approved, so an article approved and then rejected cannot be published. Reason: nothing outside the database is needed, and the public read boundary is enforced in the database as well as in code. Not built: unpublishing.

## Decided (2026-11-10)

**D-12 Mobile: Capacitor shell around the live site.** `apps/mobile` wraps the dashboard's live website in native Android and iOS projects, loading it through `server.url` and showing an offline page if it cannot load. The app id, site address and wording are in `config/workspaces/<slug>.mobile.yaml`, so the code stays client-neutral. Reason: no second codebase, and every change to the site reaches the app at once. Open: the app id `ca.mru.industrycom` is a placeholder and is permanent once an app is in a store.

## Decided (2026-10-23)

**D-10 Auth: email and password, open sign-up.** Replaces D-01's Google sign-in and `ALLOWED_EMAIL` limit. Google Cloud setup kept blocking the project, and the course demo needs anyone to be able to create an account. Each signed-in person gets an `app_user` row on first sign-in, and decisions are attributed to them. Reason: simplest working sign-in on the deployed site. To lock it down again later, switch off "Allow new users to sign up" in Supabase and re-add an allow-list check in `lib/session.ts`.

**D-11 Row Level Security on every table.** Rules: people see and change only their own user row, reviews and activity; signed-in people read the shared content tables; nobody writes shared tables from the browser. The dashboard server writes with the owner connection, which these rules do not apply to. Hub read-only role still needs its own SELECT rule when created.

## Decided (2026-10-06)

**D-01 Auth: Supabase Auth, Google provider.** One app user (Max) is stored in `app_user`. NextAuth was removed. Access is limited to the email in `ALLOWED_EMAIL`. Reason: the brief allows Supabase for hosted Postgres and Auth only, so one provider covers both.

**D-02 Publishing: export first.** The export adapter writes Astro markdown plus social copy. The GitHub adapter is a stub behind `FEATURE_GITHUB_PUBLISH`, off by default. Reason: the client's site is Astro, deployed from GitHub to Cloudflare, and it has no database.

**D-03 LLM: Gemini by default, behind a provider interface.** Selected by `LLM_PROVIDER`. The `synthetic` provider is used for tests and the vertical slice. Real client keyword data is not sent to any external LLM until the sponsor approves it. The workspace flag `data_policy.external_llm_approved` gates this in code. Reason: the NDA covers client data.

**D-04 Google Docs, Sheets, Drive and Search Console scopes removed from v1.** Search Console is a possible later phase for gap analysis.

**D-05 One schema, Drizzle.** The schema is defined once in `packages/core/src/db/schema.ts`. drizzle-kit generates SQL into `supabase/migrations/`. Reason: two parallel definitions drift apart. Migrations are not applied, and the database is not changed, until the owner confirms the current state.

**D-06 Config, not code.** Client-specific values come from `config/workspaces/`. Brand values are isolated tokens in `epcmst.brand.yaml`, including the approximate tan and slate values.

**D-07 Phase 0 code kept as history.** The Phase 0 README, AGENTS.md, CLAUDE.md and Drizzle migration are in `docs/history/`. Nothing was deleted from git history.

**D-08 Real keyword data is not tracked.** The real taxonomy moved to `clients/epcmst/`, which is gitignored. `data/` has a fictional example.

**D-09 Secrets.** `.env.tokens.local` is kept until the owner confirms the tokens are rotated. Git history is not rewritten. Committed secrets are listed in `docs/confidentiality.md`.

## Open (to confirm)

**O-01 Database state.** Whether the Phase 0 migration was applied to a database. Decides whether the first migration is a new one or a replacement. Owner to confirm.

**O-02 News search provider.** Not chosen. The signal-capture step depends on it.

**O-03 Sponsor approval for external LLM use.** Needed before any real client keyword data goes to Gemini.

**O-04 Review flags.** These come from the client's keyword list and are open questions for the sponsor, not decisions: `too_generic_to_target_alone`, near-duplicate groups, the likely typo "Specialized ECPM consultancy" (probably "EPCM"), "SeeRem construction software" (product or partner?), and "Carbon capture solutions" (service or market?).

**O-05 Stream fit.** The `stream_fit_proposed` values are the agent's suggestions, not the client's.

**O-06 Voice angle.** `voice.angle_prompt` is "TBD in Max's words". The required angle is provisional.

**O-07 Vercel plan.** Cron frequency and function duration depend on the plan. Check before enabling the scheduled job.

## Later phases

- Service updates stream (`apps/hub/src/pages/resources/service-updates/`).
- FAQ stream (`apps/hub/src/pages/resources/faq/`).
- GitHub publishing (`packages/publisher/src/github.ts`).
- Search Console integration for gap analysis.
- Notifications, through the extension point in `packages/core/src/notifications.ts`.

**D-14 A model drafts the perspective; a person edits and approves.** With `LLM_PROVIDER=openrouter`, each new draft from the news search gets a first "Our perspective" paragraph written by a model through OpenRouter (a free model is fine). The Review page tells the reviewer it was drafted by AI. The model only writes text: approving still needs a person, and the depth check stays plain code. If the key is missing, the service fails, or the workspace has `external_llm_approved: false`, the draft is saved with an empty perspective as before. The hosted dashboard falls back to the example workspace file, so it is allowed there; the real client file is never sent without sponsor approval (O-03).

**D-15 An automatic news run each morning; the model scores, code picks, a person approves.** Following Max's feedback that typing searches adds friction, the dashboard searches the topics in `auto_search` once a day (06:00 Mountain, `apps/dashboard/vercel.json`), for news from the past day (or week after a gap). The model scores each new story from 0 to 1 with a reason; plain code (`pickStoriesToDraft`) keeps only stories at or above `scoring.relevance_threshold`, at most `scoring.auto_draft_count` a day, and skips any story already saved. Picks are drafted with an AI perspective and wait in the Inbox under "New today". Nothing is approved or published automatically. The topics in the committed example file are generic industry topics, not client keywords; using the client's keyword list needs the sponsor's approval (O-03). The schedule route checks `CRON_SECRET`; a "Run now" button on the Inbox runs the same thing for a signed-in person. Each run is recorded in the activity log and shown on the My decisions page (the Coverage page was removed on 2026-11-24).

**D-16 Four public data and writing services, each optional.** Statistics Canada (building construction price indexes, the series listed in `market_figures`) is shown on the Review page and given to the AI as facts it may quote. The Open Government portal (open.canada.ca) supplies up to three related government datasets for each draft's topic, shown on the Review page and the published article. LanguageTool checks spelling and grammar on the Review page when asked. Unsplash supplies a header photo, picked automatically when the draft is made (Max asked for less friction) and changeable on the Review page; the article credits the photographer and Unsplash as Unsplash's rules require, and each chosen photo is reported to Unsplash. All calls are made from the server; only Unsplash needs a key (`UNSPLASH_ACCESS_KEY`). Only public news text, topic words and the reviewer's own draft leave the app; no client keywords. If any service fails, the draft is saved without that extra and the page says so in plain words.

**D-17 GitHub sign-in alongside email and password.** The login page has a "Continue with GitHub" button. It uses Supabase Auth's GitHub provider: the server action `signInWithGitHub` asks Supabase for the GitHub link, and GitHub returns the person to `app/auth/callback`, which exchanges the one-time code for a session, creates the person's `app_user` row and records the privacy-consent date the first time (the button says that continuing means agreeing to the privacy note). Email and password still work; an account with the same verified email is the same person. Turning it on needs a GitHub OAuth app whose callback is the Supabase project's `/auth/v1/callback`, the GitHub client ID and secret entered in Supabase (Authentication, Sign In / Providers), and the dashboard's `/auth/callback` address in the allowed redirect list. The client secret is kept only in Supabase.

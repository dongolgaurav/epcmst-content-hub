# Decisions

Each decision has a date and a reason. Newest first within each group.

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

## Decided (2026-10-08): Desk and News Hub redesign

`docs/DESIGN.md` replaced the "match epcmst.com" look (D-06) with a flat, bordered, editorial system. `docs/design-system.md` is marked superseded rather than deleted.

**D-10 Brand tokens hold 13 role-based colours, in light and dark pairs.** `bg`, `surface`, `ink`, `muted`, `line`, `accent` (+soft), `good`/`warn`/`bad` (+soft). Fonts are fixed by the design system (Barlow Condensed, IBM Plex Sans, IBM Plex Mono), not brand-configurable, so they are generated in `tokens.css` directly rather than read from the brand file.

**D-11 Text on a filled button reuses the `surface` token.** DESIGN.md's role table has no "text on a fill" role. `surface` is the lightest value in light mode and the darkest in dark mode, so it contrasts against `accent`/`good` in both themes without adding an undocumented role.

**D-12 Fonts are self-hosted, not fetched from Google Fonts at runtime.** The dashboard (Next) uses `next/font/google` and assigns the generated family onto `--font-display`/`--font-body`/`--font-mono` via inline style on `<html>`, overriding the literal-name fallback in `tokens.css`. The hub (Astro) imports `@fontsource/*` packages, which register the literal font names, so no override is needed there.

**D-13 Shared components are plain React, in `packages/hub-kit`, rendered by Astro through `@astrojs/react` with no `client:*` directive.** They render to static HTML on the hub (no JavaScript ships for them) and run normally in the dashboard. A component needing interactivity (`ReviewChecklist`'s checked state) is only ever imported by the dashboard, so Astro never bundles it.

**D-14 Coverage and Settings pages are kept, minimally restyled.** DESIGN.md's Dashboard section only specifies the Desk (pipeline, scorecards, signal queue, review gate); it does not describe these two screens, and its scope note says to replace the dashboard's screens with "the Desk" and the hub's with "the News Hub". Keeping the two routes working (per "keep ... routes") over silently deleting them was a judgement call. Flagged for the owner to confirm or redirect.

**D-15 The hub's header never shows admin tabs.** DESIGN.md says the News Hub's tabs are "hidden for readers who are not admins". The hub has no session/auth concept today, and adding one was out of scope for a visual task. Every hub reader is treated as a non-admin, which satisfies the rule without adding new functionality.

**D-16 The Desk's "Signal queue" lists existing drafts and lower-ranked opportunities, not raw signals.** The `signal` table is always empty until signal capture (O-02) is built. The queue shows `content_item` rows awaiting review (status `review`) and `opportunity` rows not yet drafted (status `new`), which is the closest real mapping onto the reference's one-list-many-statuses pattern.

**D-17 The checklist is interactive; approving, saving, redrafting and rejecting are not.** Ticking the four manual checklist items is pure client state and enables the "Approve and publish" button's look. Clicking any action button only shows a note that it is wired in a later step — no database write happens yet, consistent with "keep ... the approval rule ... and the data layer" as not-yet-wired.

**D-18 "Review time per article" always shows "–".** No timestamp captures when Max actually opens a draft versus when it was created, so computing an elapsed time would overstate idle time as review time. Keyword coverage and approval rate are computed for real, from `keyword_coverage`/`content_item` and the `review` table.

## Open (to confirm)

**O-01 Database state.** Whether the Phase 0 migration was applied to a database. Decides whether the first migration is a new one or a replacement. Owner to confirm.

**O-02 News search provider.** Not chosen. The signal-capture step depends on it.

**O-03 Sponsor approval for external LLM use.** Needed before any real client keyword data goes to Gemini.

**O-04 Review flags.** These come from the client's keyword list and are open questions for the sponsor, not decisions: `too_generic_to_target_alone`, near-duplicate groups, the likely typo "Specialized ECPM consultancy" (probably "EPCM"), "SeeRem construction software" (product or partner?), and "Carbon capture solutions" (service or market?).

**O-05 Stream fit.** The `stream_fit_proposed` values are the agent's suggestions, not the client's.

**O-06 Voice angle.** `voice.angle_prompt` is "TBD in Max's words". The required angle is provisional.

**O-07 Vercel plan.** Cron frequency and function duration depend on the plan. Check before enabling the scheduled job.

**O-08 Coverage and Settings pages (D-14).** Confirm whether they should stay as their own routes or fold entirely into the Desk.

**O-09 Hub admin view (D-15).** Confirm whether the hub should ever show admin tabs, which would need a cross-app session check that does not exist today.

## Later phases

- Service updates stream (`apps/hub/src/pages/resources/service-updates/`).
- FAQ stream (`apps/hub/src/pages/resources/faq/`).
- GitHub publishing (`packages/publisher/src/github.ts`).
- Search Console integration for gap analysis.
- Notifications, through the extension point in `packages/core/src/notifications.ts`.

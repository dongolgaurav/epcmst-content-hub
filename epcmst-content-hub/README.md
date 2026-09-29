# EPCMst Content Ops Hub (v2)

Next.js (App Router) app that turns EPCMst's content pipeline into an
end-to-end organic growth engine: web-driven ideation → keyword-driven AI
drafting → real-time Zod schema validation → human review → GitHub PR +
Vercel preview publish. See `docs plan` in this repo's git history / the
build plan for the full architecture.

## Status

**Phase 0 (scaffold) is done and working end-to-end:**

- Google sign-in (NextAuth v5), requesting Docs/Sheets/Drive/Search Console
  readonly scopes for later ingestion/gap-analysis phases.
- Postgres schema (Drizzle) for `content_items`, `research_results`,
  `keyword_taxonomy`, `validation_results`, plus NextAuth's own tables.
- EPCMst's 7-category curated keyword list, seedable into `keyword_taxonomy`.
- A real Zod schema validation gate (`lib/content-schema.ts`) — currently a
  **placeholder** mirror of an Astro `content/config.ts`; replace field-for-
  field once the real `epcmst-site` repo is wired in, then build
  `scripts/verify-schema-sync.ts` to keep them from drifting.
- Dashboard: sign in → create a draft content item (seed topic, sector,
  region) → see it on the status board → open it and see the validation
  gate flag its (currently empty) frontmatter.

**Not built yet** (next phases, in order): SerpApi Trends/PAA research +
Gemini brainstorm, Gemini keyword-driven generation, Google Docs/Sheets
ingestion, the review workflow (approve/request changes), GitHub PR publish,
Vercel webhook sync. These need the API keys below before they can run.

## Local setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values (see table
   below for where each one comes from).
3. `npm run db:generate && npm run db:migrate` — creates the schema in your
   Postgres database.
4. `npm run db:seed` — loads EPCMst's keyword taxonomy from
   `data/keyword-taxonomy.seed.json`.
5. `npm run dev` — open `http://localhost:3000`, sign in with Google, create
   a content item.

## External services & setup steps

| Service | Purpose | Setup |
|---|---|---|
| Supabase or Neon | Postgres for hub state | Create a project, copy the connection string into `DATABASE_URL` |
| Google Cloud project | OAuth login + Docs/Sheets ingestion + Search Console API | Create an OAuth 2.0 Client (Web application), add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI, enable the Docs, Sheets, Drive, and Search Console APIs; copy Client ID/Secret into `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` |
| — | Session signing secret | `openssl rand -base64 32` into `AUTH_SECRET` |
| Gemini (Google AI Studio) | Content + frontmatter generation | Create an API key at aistudio.google.com, put it in `GEMINI_API_KEY` |
| SerpApi | Google Trends (regional) + Google Search incl. People Also Ask | Sign up at serpapi.com, put the key in `SERPAPI_API_KEY` |
| GitHub | Commit MDX, open PRs against `epcmst-site` | Create a fine-grained PAT scoped to just that repo (Contents + Pull requests: write), put it in `GITHUB_TOKEN`, and set `GITHUB_OWNER`/`GITHUB_REPO` |
| Vercel | Preview build status for `epcmst-site` | Create an API token, find the project ID, put both in `VERCEL_API_TOKEN`/`VERCEL_PROJECT_ID`; once the webhook route is built, register it in the Vercel project's webhook settings |

All keys are read from environment variables — nothing is hardcoded. In
production (Vercel), set the same variables as Project Environment Variables.

## Project structure

```
app/
  dashboard/            status board, new-item form, item detail page
  api/auth/[...nextauth] NextAuth route handler
  actions/               Server Actions (e.g. createDraftContentItem)
lib/
  db/                    Drizzle schema + client
  content-schema.ts       Zod validation gate (placeholder — sync with epcmst-site)
  dal.ts                 session verification (Data Access Layer)
data/keyword-taxonomy.seed.json  EPCMst's curated keyword list
scripts/seed-keyword-taxonomy.ts  seeds the table above
```

## Notes for future work in this repo

- This project runs **Next.js 16**, which has real breaking changes from
  older Next.js versions (async `params`/`cookies`/`headers`, `middleware`
  renamed to `proxy`, Turbopack by default, etc.) — read
  `node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`
  before assuming older patterns still apply.
- Zod v4 is installed — error customization uses `{ error: '...' }` instead
  of `{ message: '...' }`, and helpers like `z.iso.date()` replace some v3
  chained validators. Check `node_modules/zod` docs if a validator doesn't
  behave as expected.

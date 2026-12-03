# Industry.com Content Hub

**Private repository. Do not make it public: it is built for a client under an NDA.**

Industry.com finds the day's industry news, drafts an article for each useful story with a first "Our perspective" paragraph written by AI, and waits for a person to approve and publish it to a public news site. Everything specific to a client, including which client it is, lives in configuration files, not in code.

- **Dashboard (private, where articles are reviewed):** https://epcmst-content-hub.vercel.app
- **Public news site:** https://epcmst-content-hub-apphub.vercel.app

Start with this file, then `CLAUDE.md` for the project rules and `docs/decisions.md` for why things are the way they are.

---

## 1. Stack and how the parts fit

A pnpm monorepo with two deployed apps and shared packages.

| Folder | What it is | Built with |
|---|---|---|
| `apps/dashboard` | The private dashboard: sign-in, Home, Research, Inbox, Review, My decisions, Settings, all API routes and the daily scheduled run | Next.js 16 (App Router), React 19, Tailwind |
| `apps/hub` | The public news site: homepage, news list, article pages | Astro (server output) on Vercel |
| `apps/mobile` | A Capacitor shell that wraps the live dashboard as an Android app (test builds only) | Capacitor 7 |
| `packages/core` | Database schema, the publish rule, the public read rule, the workspace settings loader, AI prompts and scoring, shared integrations | TypeScript, Drizzle ORM, Zod |
| `packages/publisher` | Where a published article goes: `hub` (the public site, used live), `export` (files), `github` (phase 2, off) | TypeScript |
| `packages/hub-kit` | The public site's layout and components | Astro |
| `packages/design-tokens` | Brand colours and type, built from the workspace brand file | TypeScript |
| `config/workspaces/` | One settings file per client. Only `_template.yaml` and `example.yaml` (invented data) are committed | YAML |
| `supabase/migrations/` | The SQL that creates the database | SQL |

**Outside services:** Supabase (Postgres database and sign-in), Vercel (hosting and the daily schedule), Brave Search API (news), the Bing and Google News feeds (backup news), OpenRouter (AI scoring and writing), Statistics Canada (construction price figures), open.canada.ca (related government datasets), LanguageTool (spelling check), Unsplash (header photos).

### The life of an article

```
Morning schedule (Vercel Cron)  or  Research page
        │
        ▼
Search each topic for recent news (Brave, then the news feeds)
        │   drop stories outside the chosen country, and stories already saved
        ▼
AI scores each story 0–1 with a reason           (packages/core/src/content/score-relevance.ts)
        │   code keeps only scores ≥ threshold, at most N a day
        ▼
Draft: summary + AI perspective + figures + related data + photo
        │   saved with status "in_review"
        ▼
Reviewer edits, checks spelling, approves        (status "approved", a review row)
        │
        ▼
Publish                                          (publishApprovedItem → status "published")
        │
        ▼
Public site reads published articles only        (read-only database login)
```

---

## 2. Run it locally

**You need:** Node 22, pnpm 10.9 (`corepack enable` gives you the version in `package.json`), and access to a Supabase project (section 4).

```sh
pnpm install
```

Create two settings files from the template. Fill in values as section 3 describes; never commit them (they are ignored by Git).

```sh
cp .env.example apps/dashboard/.env.local
cp .env.example apps/hub/.env
```

Start the apps:

```sh
pnpm dashboard:dev   # http://localhost:3000
pnpm hub:dev         # http://localhost:4321
```

Run the checks:

```sh
pnpm typecheck
pnpm test
```

Live news search is off unless `LIVE_SEARCH_ENABLED=true`; with it off, the Research page says so instead of searching.

---

## 3. Environment variables

Set these in `apps/dashboard/.env.local` and `apps/hub/.env` locally, and in each Vercel project under **Settings → Environment Variables**. Values are never written here. "Secret" means: store it as a Secret in Vercel and never put it in a committed file.

### Dashboard (`apps/dashboard`, Vercel project `epcmst-content-hub`)

| Name | What it is for | Where to get it | Secret | Required |
|---|---|---|---|---|
| `DATABASE_URL` | The dashboard's database connection (owner role) | Supabase → Project Settings → Database → Connection pooling string | Yes | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | The Supabase project address, for sign-in | Supabase → Project Settings → API | No (safe in the browser) | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | The public sign-in key; row-level security protects the data | Supabase → Project Settings → API (anon / publishable key) | No (safe in the browser) | Yes |
| `WORKSPACE_SLUG` | Which workspace settings file and database workspace to use | Your choice; `example` for the demo | No | Yes |
| `LIVE_SEARCH_ENABLED` | `true` to search real news; anything else turns search off | — | No | Yes, for live search |
| `BRAVE_SEARCH_API_KEY` | Brave news search (the main source) | brave.com/search/api, create an app | Yes | No (falls back to the free feeds) |
| `LLM_PROVIDER` | Which AI: `openrouter`, `synthetic` (no outside calls) or `gemini` (not built) | — | No | Yes |
| `OPENROUTER_API_KEY` | The AI service key. **Set a credit limit on the key** in OpenRouter | openrouter.ai → Keys | Yes | With `openrouter` |
| `OPENROUTER_MODEL` | The main AI model id | openrouter.ai/models | No | With `openrouter` |
| `OPENROUTER_FALLBACK_MODELS` | More model ids, comma-separated; all are asked at once and the first good answer wins | openrouter.ai/models | No | No |
| `UNSPLASH_ACCESS_KEY` | Header photos | unsplash.com/developers, create an app, copy the Access Key | Yes | No (drafts are saved without a photo) |
| `PUBLISH_ADAPTER` | Where Publish sends an article: `hub` on Vercel | — | No | Yes (`hub`) |
| `HUB_PUBLIC_URL` | The public site's address, for links from the dashboard | Your hub's Vercel address | No | Yes |
| `CRON_SECRET` | Proves the daily run is Vercel calling. Without it the scheduled route refuses every call | Make a long random string yourself | Yes | For the schedule |
| `EXPORT_DIR` | Folder for the `export` adapter (local use only) | — | No | No |
| `BRAND_YAML` | On Vercel, the full text of the workspace brand file (the brand file is not committed for a real client) | `config/workspaces/<workspace>.brand.yaml` | Treat as confidential | Only for a real client |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | A Gemini provider (a stub, not used) | — | Key: yes | No |
| `FEATURE_GITHUB_PUBLISH`, `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BASE_BRANCH` | Phase 2 GitHub publishing, off unless the flag is `true` | GitHub fine-grained token, one repository | Token: yes | No |

### Public site (`apps/hub`, Vercel project `epcmst-content-hub-apphub`)

| Name | What it is for | Where to get it | Secret | Required |
|---|---|---|---|---|
| `HUB_DATABASE_URL` | Read-only connection as `hub_reader`; can read published articles only | Build it from the pooling string with the user `hub_reader.<project-ref>` and the password you set (section 4) | Yes | Yes |
| `HUB_WORKSPACE` | Which workspace to show; also decides which settings file's market figures are built in | Same as `WORKSPACE_SLUG` | No | Yes |

Only `NEXT_PUBLIC_*` values reach the browser. A pattern scan of the repository and of the live site's browser code found no secret values.

---

## 4. Database setup and seed data

1. **Create a Supabase project.** Under **Authentication → Sign In / Providers**, turn on Email. For the demo, turn off "Confirm email" so new accounts can sign in at once.
2. **Apply the migrations in order**, in the Supabase SQL editor or with `psql "$DATABASE_URL" -f <file>`:
   - `supabase/migrations/0000_replace_phase0_schema.sql`: creates all tables. On an **existing** database it first drops old Phase 0 tables: only run it on a new project or after checking.
   - `supabase/migrations/0001_enable_row_level_security.sql`: turns on row-level security for every table, with own-records rules.
   - `supabase/migrations/0002_hub_reader.sql`: creates the public site's read-only login, `hub_reader`, without a password.
3. **Give `hub_reader` a password** yourself in the SQL editor: `ALTER ROLE hub_reader WITH PASSWORD '<choose one>';` Never commit it.
4. **Load data:**
   - `pnpm db:seed` loads the example keyword taxonomy (**synthetic**).
   - `pnpm --filter @content-hub/core seed:demo` loads synthetic news items and story ideas for a demo (**synthetic**); `seed:wipe` removes them.
   - Real articles come from the news search itself (Research, Run now, or the morning run).
5. **Sign-in redirect addresses**, under **Authentication → URL Configuration**: Site URL = the dashboard address; add `<dashboard address>/auth/confirm` to Redirect URLs, so password-reset links work.

To change the schema: edit `packages/core/src/db/schema.ts`, run `pnpm --filter @content-hub/core db:generate` (writes a new SQL file, touches nothing), review it, then apply it as in step 2. Business rules are never put in database triggers or functions.

---

## 5. Deployment

**Vercel** builds both apps from the `main` branch of this repository; every push to `main` deploys both.

| Vercel project | Root directory | Framework |
|---|---|---|
| `epcmst-content-hub` (dashboard) | `apps/dashboard` | Next.js |
| `epcmst-content-hub-apphub` (public site) | `apps/hub` | Astro |

- **The daily run** is set in `apps/dashboard/vercel.json` (`0 13 * * *`, 13:00 UTC, about 6–7 AM Mountain; on the Hobby plan it can fire any time within that hour). It calls `/api/cron/auto-run` with `CRON_SECRET`. Vercel now labels this "Cron Jobs (legacy)"; it works, but moving to Vercel Schedules is a next step.
- **After changing an environment variable**, redeploy the deployment marked **Current** at the top of the Deployments list, or push a commit. Redeploying an older deployment puts older code live.
- **Mobile test app:** GitHub → Actions → "Android app (test build)" → Run workflow, then download `android-app` from the run. It wraps the live dashboard; see `apps/mobile/README.md`.

**Custom domain with Cloudflare (not set up yet):**
1. Register or move the domain to Cloudflare.
2. In each Vercel project → Settings → Domains, add a subdomain, for example `app.<domain>` for the dashboard and `news.<domain>` for the public site.
3. In Cloudflare DNS, add the CNAME records Vercel shows, with the proxy (orange cloud) **off** so Vercel can issue certificates.
4. Update `HUB_PUBLIC_URL`, the Supabase Site URL and redirect address (section 4, step 5), then redeploy.

---

## 6. Code map: where the logic lives

| What | Where |
|---|---|
| **The publish rule**: the only code that marks an article published; refuses anything not approved | `packages/core/src/publish/invariant.ts` (`publishApprovedItem`) |
| **The public read rule**: the public site reads only published articles | `packages/core/src/read/public.ts` |
| The approval check (keyword, source, perspective of 40+ characters) | `packages/core/src/draft-guard.ts` (`checkDraftDepth`) |
| Saving drafts, approve / reject / save, photo changes | `packages/core/src/review/drafts.ts` |
| AI relevance score and the code that picks winners | `packages/core/src/content/score-relevance.ts` |
| AI perspective prompt and its checks | `packages/core/src/content/suggest-perspective.ts` |
| AI service (all models asked at once, retries, time limit) | `packages/core/src/llm/openrouter.ts`, `provider.ts` |
| Statistics Canada figures | `packages/core/src/integrations/statcan.ts` |
| Workspace settings (topics, location, limits, voice, figures) | `packages/core/src/config/workspace.ts`, `config/workspaces/example.yaml` |
| Database schema | `packages/core/src/db/schema.ts` |
| The automatic run (search → score → pick → draft → save → log) | `apps/dashboard/lib/news-agent/auto-run.ts` |
| News search, country filter, recent-news filter | `apps/dashboard/lib/news-agent/search.ts`, `query.ts`, `locations.ts` |
| Photo, related data and other extras on new drafts | `apps/dashboard/lib/news-agent/enrich.ts` |
| Outside services (Open Government, LanguageTool, Unsplash) | `apps/dashboard/lib/integrations/` |
| Sign-in check on every page and API route | `apps/dashboard/proxy.ts`, `apps/dashboard/lib/session.ts` |
| Screens | `apps/dashboard/app/(app)/…`, `apps/dashboard/app/welcome`, `privacy`, `login` |
| Public site pages | `apps/hub/src/pages/` |

Every folder under `apps/*/app`, `apps/hub/src/pages` and the packages has its own README with the same eight headings.

### Endpoints

All dashboard endpoints check the session and answer 401 to anyone not signed in (tested live). The full table, with who may call each, is in the product documentation.

`GET /api/drafts` · `GET /api/drafts/<id>` · `POST /api/drafts/<id>/publish` · `POST /api/research` · `POST /api/research/decision` · `POST /api/auto-run` · `GET /api/cron/auto-run` (secret, not session) · `GET /api/runs` · `GET /api/market-figures` · `POST /api/check-writing` · `GET /api/photos?q=` · `GET /auth/confirm` (emailed link)

---

## 7. Known issues

- Free AI models are sometimes busy or slow. The app asks several at once, retries and stops after 30 seconds; a draft can still arrive without a perspective, and the page says so.
- Related public data is matched on the topic, not the headline, so it is sometimes only loosely related.
- The country filter matches place names; the Research page lists out-of-country stories after the in-country ones (only the morning run removes them).
- The same story from two outlets can be saved twice (duplicates are detected by link only).
- The body editor shows the `## Our perspective` heading as text; removing it blocks approval.
- The "drafted by" label always names the main AI model, even when a backup model wrote the text.
- No unpublish; one role; settings are changed in the settings file, not on screen.
- Password-reset emails use Supabase's built-in sender, which reliably reaches only the project team.
- Vercel labels the daily run "Cron Jobs (legacy)".
- Building the public site locally on Windows fails at the final packaging step (a file-permission limit on symbolic links); Vercel's Linux build is unaffected.

## 8. Next steps

1. The client's own keyword list, once the sponsor approves sending it to the search and AI services (`data_policy.external_llm_approved`).
2. From the client's latest feedback: a weekly run that keeps the best 3, and a setting to switch photos off.
3. Editable topics and limits on the Settings page (needs a settings table and a migration).
4. Unpublish; an email service (for example Resend) for password resets and an optional morning summary.
5. Short social posts per article (copy-out), and moving the schedule to Vercel Schedules.

## 9. Data and confidentiality

- Articles are real public news found by the app; each links to its source.
- Synthetic: the example workspace, its keyword taxonomy, and the seeded news items and story ideas.
- Real client files (`config/workspaces/<client>*.yaml`, `clients/`) are ignored by Git and are not used by the live app. See `docs/confidentiality.md`.
- More: `docs/architecture.md`, `docs/deployment.md`, `docs/decisions.md`, `docs/design-system.md`.

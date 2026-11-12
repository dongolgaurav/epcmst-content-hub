# Deployment

Two Vercel projects, both built from this repository. Each project sets its own root directory.

| Vercel project | Root directory | Framework | Reads from |
|---|---|---|---|
| Dashboard | `apps/dashboard` | Next.js | Database (owner role), Supabase Auth |
| Hub | `apps/hub` | Astro (server output, Vercel adapter) | Database (read-only role) |

The monorepo's packages are resolved from the workspace. Vercel installs from the repository root, so set the install command to `pnpm install` at the root.

## Environment variables

Every variable is listed in `.env.example` with its use and whether it is secret.

Set these in each Vercel project under **Settings → Environment Variables**.

**Dashboard**: `DATABASE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `WORKSPACE_SLUG`, `LLM_PROVIDER`, `GEMINI_API_KEY` (when used), `GEMINI_MODEL` (when used), `PUBLISH_ADAPTER`, `EXPORT_DIR`, `FEATURE_GITHUB_PUBLISH`, `CRON_SECRET`.

**Hub**: `HUB_DATABASE_URL`, `HUB_WORKSPACE`.

The dashboard also uses `PUBLISH_ADAPTER=hub` (publish to the public site) and `HUB_PUBLIC_URL` (the hub's address, not secret, so the dashboard can link to a published article).

Only `NEXT_PUBLIC_*` values are sent to the browser. Everything else is secret.

## Supabase connection

- Create one Supabase project for the workspace.
- `DATABASE_URL` uses the pooled connection string with the owner role. Prepared statements are off (see `packages/core/src/db/client.ts`).
- `HUB_DATABASE_URL` uses a separate login, `hub_reader`, created by migration `0002_hub_reader.sql`. It can read only published articles, and only the columns the public pages show. The migration creates it without a password: set one in Supabase (`ALTER ROLE hub_reader WITH PASSWORD '...'`), then build the connection string from the pooler string with the user changed to `hub_reader.<project-ref>`. The hub must never receive the owner credential.
- Under **Authentication → Sign In / Providers**, switch on the Email provider. Switch off "Confirm email" for the course demo, so a new account can sign in straight away.
- Migrations are generated into `supabase/migrations/`. They are applied only when the owner confirms the database state (see `docs/decisions.md`, O-01).

## Scheduled signal capture

Signal capture runs as a Vercel Cron job on the dashboard project. The route checks `CRON_SECRET` before it does any work.

**Check before enabling:** cron frequency and function duration depend on the Vercel plan. Confirm the plan's limits for cron jobs and for function duration before setting the schedule. A run that takes longer than the limit will stop early.

## Local setup

1. `pnpm install` at the repository root.
2. Copy `.env.example` to `apps/dashboard/.env.local` and `apps/hub/.env`, and fill in the values.
3. `pnpm db:seed` loads the example keyword taxonomy into the database.
4. `pnpm dashboard:dev` starts the dashboard. `pnpm hub:dev` starts the hub.

## Notes

- The export adapter writes files to `EXPORT_DIR`. On Vercel, the filesystem is temporary, so export files must be downloaded or sent somewhere durable. This is an open question for the owner.
- Cron frequency and function duration: check the plan (decision O-07).

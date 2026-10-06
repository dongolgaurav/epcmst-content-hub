# Core

## Purpose
The shared rules and data access for the whole project: the database schema, the publish rule, the public read rule, the workspace config loader, the draft depth check and the language model provider interface.

## Who uses it
A developer, and every app and agent package.

## Inputs
- The database connection string (DATABASE_URL for the dashboard, HUB_DATABASE_URL for the hub).
- Workspace config files in `config/workspaces/`.
- Seed data in `seed/`.

## Outputs
- Typed database tables (`src/db/schema.ts`), the single schema source.
- `publishApprovedItem`: the only code that marks an item published.
- `getPublishedArticles` and `getPublishedArticle`: the only public read functions.
- `loadWorkspaceConfig`, `checkDraftDepth`, `selectLlmProvider`.

## How it works
1. `src/db/schema.ts` defines every table once. `drizzle.config.ts` generates SQL into `supabase/migrations/`.
2. `src/publish/invariant.ts` checks for a recorded approval before it writes the published status.
3. `src/read/public.ts` filters to published items for every public read.
4. `src/config/workspace.ts` validates the workspace file and returns a typed config.
5. `src/llm/` chooses a provider from LLM_PROVIDER. A provider that sends data out is refused until the workspace allows it.

## Data touched
All tables. Writes go through the functions above.

## States
- Empty: an empty result from a read is returned as an empty list.
- Loading: not applicable to this package. Callers show their own loading state.
- Failed: a database error is thrown to the caller. A missing approval throws `PublishBlockedError`.

## Status
working for the schema, the publish rule, the read rule and the config loader (checked against a real workspace file, read-only). Database access has not been run against a live database yet. Migrations are not generated or applied (see docs/decisions.md, O-01).

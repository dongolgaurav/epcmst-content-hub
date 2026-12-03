# Migrations

## Purpose
Holds the SQL that creates and changes the database. It is generated from the schema in `packages/core/src/db/schema.ts`.

## Who uses it
A developer, when the schema changes.

## Inputs
- The schema in `packages/core/src/db/schema.ts`.

## Outputs
- Numbered SQL files, created by `pnpm --filter @content-hub/core db:generate`.

## How it works
1. Change the schema in `packages/core/src/db/schema.ts`.
2. Generate the SQL. This writes a new file here and does not touch the database.
3. Review the file.
4. Apply it to Supabase only when the owner has confirmed the database state.

## Data touched
The files only. Applying a migration changes the database, so it is a separate, deliberate step.

## States
- Empty: no migrations yet. The first one waits for the owner to confirm the current database state (docs/decisions.md, O-01).
- Loading: not applicable.
- Failed: a failed generation leaves no file behind.

## Status
applied. The live database has `0000_replace_phase0_schema.sql` (all tables), `0001_enable_row_level_security.sql` (row-level security on every table) and `0002_hub_reader.sql` (the public site's read-only login). Apply them in that order to a new project; the root README, section 4, has the steps.

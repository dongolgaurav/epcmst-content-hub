# Hub

## Purpose
The public news section of the site, served from the database. It stands in for the client's own site until the client places the exported files there.

## Who uses it
Readers and search engines.

## Inputs
- Published news articles, through the public read functions in packages/core.
- HUB_DATABASE_URL (read-only role) and HUB_WORKSPACE (workspace slug).

## Outputs
- `/resources/news` (index) and `/resources/news/<slug>` (article pages).
- `/resources/service-updates` and `/resources/faq` are later phases and have no pages yet.

## How it works
1. Astro renders each page on the server, on request, so a newly approved article appears straight away.
2. Pages read published articles only. Drafts and review records are never read.
3. `src/middleware.ts` returns 404 for any path ending in `/README`. The folder READMEs are for developers and must not be public.

## Data touched
- content_item, workspace (read only)

## States
- Empty, failed and not-configured states are described in `src/pages/resources/news/README.md`.

## Status
working design (docs/DESIGN.md). Builds and typechecks (the Vercel adapter's packaging step needs Linux or a symlink-capable Windows setup; this is a known local limitation, not a code issue). Pages use the shared components and brand tokens. No published articles yet.

# Scheduled automatic news run

## Purpose
Routes that the daily schedule calls, not people. `auto-run` runs the automatic news run each morning.

## Who uses it
Vercel's scheduler (see `apps/dashboard/vercel.json`). Nobody signs in.

## Inputs
- The `Authorization: Bearer <CRON_SECRET>` header that Vercel adds.
- The same workspace settings as "Run now".

## Outputs
- New drafts in the Inbox and one line in the activity log per run.

## How it works
1. The proxy lets `/api/cron` through without a session.
2. The route compares the header with `CRON_SECRET`. No secret set, or a wrong one: it refuses.
3. It runs the same `runAutomaticSearch` as the Run now button.

## Data touched
- content_item (read, write)
- activity (write)
- Outside services: Brave news search, the AI service (OpenRouter)

## States
- No secret set: 503 "The schedule is not set up."
- Wrong secret: 401.
- Ran: the run summary.

## Status
working. Built on 2026-11-19. Needs `CRON_SECRET` set in Vercel.

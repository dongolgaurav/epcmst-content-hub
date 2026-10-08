# Dashboard

## Purpose
The private screens where the owner approves, edits or rejects drafts the agent made.

## Who uses it
Max (the owner). A developer during setup.

## Inputs
- Sign-in through Google, limited to the email in ALLOWED_EMAIL.
- Drafts, opportunities and coverage from the database.

## Outputs
- Approvals, edits and rejections, saved as review records.
- Publishing, through the shared publish rule in packages/core.

## How it works
1. Max signs in through Supabase Auth with Google (`app/login`, `app/auth/callback`).
2. `proxy.ts` refreshes the session and sends signed-out visitors to the sign-in page.
3. Each page checks the session and the allowed email again (`lib/session.ts`).
4. Max works through the inbox, one draft at a time, and sees coverage and settings.

## Data touched
- app_user, content_item, review, opportunity, keyword_coverage, workspace (through packages/core)

## States
- Empty, loading and failed states are described in each screen's README.

## Status
working design (docs/DESIGN.md). Builds and typechecks. The Desk, Coverage, Settings and Login use the shared components in packages/hub-kit and the brand tokens. Approve, save, redraft and reject are wired in the next step.

# Inbox

## Purpose
The Desk's landing page: the pipeline strip, the three scorecards, the signal queue and the review gate, with nothing selected in the gate. See `docs/DESIGN.md`.

## Who uses it
Max (the only user in v1).

## Inputs
- Pipeline counts, scorecard figures, the keyword list, drafts awaiting review and lower-ranked opportunities, and recent activity, all from the database.

## Outputs
- The pipeline strip and scorecards.
- The signal queue: drafts with an "Open draft" link to `/review/[id]`, and lower-ranked ideas with a "Draft" button.
- The review gate's empty state, since nothing is selected here.

## How it works
1. The shared layout checks sign-in before this page renders.
2. `DeskView` (in `components/DeskView.tsx`) loads everything and renders the full Desk.
3. This route calls it with nothing selected, so the review gate shows "Pick a signal...".
4. `/review/[id]` renders the exact same `DeskView`, with that draft open in the gate — see its own README.

## Data touched
- content_item, opportunity, keyword, keyword_category, review, activity, workspace (all read)

## States
- Empty: "Nothing is waiting for your review yet." / "No signals match these keywords yet."
- Loading: "Loading…" (the route group's loading state)
- Failed: "No workspace is set up yet." if the workspace itself is missing.

## Status
working design (docs/DESIGN.md). Pipeline counts, coverage and approval-rate scorecards, and the signal queue, read real data. Scanning for new signals, adding or removing a keyword, and drafting an idea on demand are shown but not wired yet.

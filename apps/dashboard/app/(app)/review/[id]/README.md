# Review draft (the Desk, with a draft open)

## Purpose
The same Desk as `/inbox` — pipeline strip, scorecards, signal queue — with this one draft open in the review gate. See `docs/DESIGN.md`.

## Who uses it
Max.

## Inputs
- The draft ID from the web address.
- The draft's title, body, target keywords, social variants and source link.

## Outputs
- The review gate: an editable title and body, the four-item approval checklist (plus two automatic, locked items for the target keyword and the perspective section), and the Approve, Save edits, Redraft and Reject buttons.

## How it works
1. The shared layout checks sign-in. This page reads the draft and passes its ID to `DeskView` as the selection.
2. `DeskView` renders the full Desk with this draft's row highlighted and its fields open in the gate.
3. The four manual checklist items are real client-side state: ticking all of them, with the two automatic items already true, turns on "Approve and publish".
4. Clicking any action button shows a note that it is wired in a later step. Nothing is saved, approved, redrafted or rejected yet — this is still true even when the button looks enabled.

## Data touched
- content_item, opportunity, keyword, keyword_category, review, activity, workspace, social_variant (all read)

## States
- Empty: "This draft is not available. It may have been removed." (shown in the review gate panel, not a separate page)
- Loading: "Loading…" (the route group's loading state)
- Failed: "No workspace is set up yet." if the workspace itself is missing.

## Status
working design (docs/DESIGN.md). The checklist is interactive. Approve, Save edits, Redraft and Reject are visible and show a status note, but do not write to the database yet.

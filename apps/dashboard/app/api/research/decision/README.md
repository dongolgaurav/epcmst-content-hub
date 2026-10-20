# Research decision

## Purpose
Saves Max's decision on one researched draft: approve (with any edits) or reject.

## Who uses it
The Research page, when Max presses Approve or Reject on a draft. Currently anyone with the dashboard URL, because sign-in is switched off.

## Inputs
- The decision: approve or reject.
- The draft as shown on screen, including any edits and the "Our perspective" note.
- An optional one-line take.

## Outputs
- On success: the saved status ("approved" or "rejected") and the saved item's id.
- On failure: a plain-language message and nothing is changed.

## How it works
1. Checks the request: a headline, some text, a real source link, and not a sample draft.
2. For approve, checks the draft is deep enough: a target keyword, an "Our perspective" note of at least 40 characters, and a source link. This check runs here on the server, so the screen cannot skip it.
3. Saves the draft, records the review and logs the activity in one step. If the same source was saved before, that item is updated instead of duplicated.
4. Never publishes. Publishing stays a separate step.

## Data touched
Writes one content item, one review and one activity entry, and creates the owner user the first time. Reads the workspace named by WORKSPACE_SLUG (default "example"), which must already exist.

## States
- Perspective missing or too short: approval is refused with a message saying what to add.
- Already published: the decision is refused.
- Workspace not set up, or the database unreachable: a plain message, nothing saved.

## Status
working (job B4). Decisions are attributed to one fixed owner until sign-in is restored.

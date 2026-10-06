# Inbox

## Purpose
Shows the drafts waiting for Max's approval, with the reason each one was picked.

## Who uses it
Max (the only user in v1).

## Inputs
- Drafts with status "in_review" from the content items table.
- For each draft: its score reason, matched keywords and source link.

## Outputs
- A list of draft cards, each with a REVIEW button that opens the review screen.
- An "Other story ideas" list with a "Draft this" action for lower-ranked ideas.

## How it works
1. Max signs in with Google. Anyone else is sent back to the sign-in page.
2. The page loads drafts that are waiting for review, newest first.
3. Each card shows the title, the matched keywords and the reason it was picked.
4. Max opens a draft with REVIEW, or asks for a lower-ranked idea to be drafted.

## Data touched
- content_item (read)
- opportunity (read)
- app_user (read, through the sign-in check)

## States
- Empty: "Nothing is waiting for your review yet. New drafts will appear here."
- Loading: "Loading drafts…"
- Failed: "Drafts could not be loaded. Refresh the page to try again."

## Status
stubbed. The page checks sign-in and shows the empty state. It does not read drafts yet.

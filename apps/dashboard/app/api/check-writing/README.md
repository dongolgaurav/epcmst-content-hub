# Spelling and grammar check

## Purpose
Checks a draft's title and body for spelling and grammar problems before it is approved.

## Who uses it
The reviewer, through the "Check spelling and grammar" button on the Review page.

## Inputs
- A signed-in session.
- The draft's current title and body, as typed in the editor.

## Outputs
- A list of problems: what is wrong, the words around it, and up to three suggested fixes.

## How it works
1. Checks the session.
2. Sends the text from the server to LanguageTool's free public service (Canadian English).
3. Returns the problems for the page to list. Nothing is changed in the draft.

## Data touched
- None in the database.
- Outside service: LanguageTool (the draft text only; public news text and the reviewer's own words).

## States
- Checking: the button shows "Checking…".
- No problems: "No spelling or grammar problems found."
- Problems: a list with suggested fixes.
- Service down or busy: "The spelling and grammar check is not available right now. You can still edit and approve."

## Status
working. Built on 2026-11-24.

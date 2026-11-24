# Run now (automatic news run)

## Purpose
Starts the automatic news run straight away, so the reviewer can fill the Inbox without waiting for the morning schedule.

## Who uses it
The reviewer, through the "Run now" button on the Inbox.

## Inputs
- A signed-in session.
- The topics, location, relevance threshold and daily draft limit in the workspace settings (`auto_search` and `scoring`).

## Outputs
- New drafts in the Inbox, each with a relevance score, a reason, an AI perspective, a header photo (Unsplash) and related government datasets (Open Government portal).
- A short summary for the button to show: found, already saved, picked, drafted, and any problems.

## How it works
1. Checks the session.
2. Runs `runAutomaticSearch` in `lib/news-agent/auto-run.ts`: search each topic for recent news, skip stories already saved, score the rest with the AI, let code pick the best few, draft them with a perspective and save them.
3. Records the run in the activity log, shown on My decisions and Home.

## Data touched
- content_item (read to skip saved stories; write new drafts)
- activity (write one line per run)
- Outside services: Brave news search, the AI service (OpenRouter), Statistics Canada, the Open Government portal, Unsplash

## States
- Working: the button shows "Searching…" (it can take a couple of minutes).
- Done: a summary of what was found and drafted.
- Problem: a plain message; the reasons are in the server log.

## Status
working. Built on 2026-11-19.

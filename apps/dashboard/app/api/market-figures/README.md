# Market figures API

## Purpose
Returns the Statistics Canada figures listed in the workspace settings.

## Who uses it
Signed-in people, and any tool or page the team builds on top of the app. Each route answers 401 "Sign in to continue." without a session.

## Inputs
- A signed-in session (the sign-in cookie).
- `GET /api/market-figures`

## Outputs
- JSON. Errors are a plain message under `error`.

## How it works
1. Checks the session first.
2. Reads through the same core functions as the screens (`packages/core`), so the rules are the same: publishing goes through `publishApprovedItem`, which refuses anything not approved.

## Data touched
- content_item, activity (read); content_item status (write, publish only).
- Statistics Canada for market figures.

## States
- 401 without a session, 400 for a malformed id, 404 when not found, 409 when publishing is refused, 500 or 502 when something fails.

## Status
working. Built on 2026-11-27.

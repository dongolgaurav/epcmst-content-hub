# Settings

## Purpose
Shows the workspace's settings: enabled content types, news sources, voice, brand and how many drafts to write per run.

## Who uses it
Max, and a developer when setting up a new workspace.

## Inputs
- The workspace configuration file (config/workspaces/<workspace>.yaml).
- The brand file (config/workspaces/<workspace>.brand.yaml).
- The workspace row in the database.

## Outputs
- A read-only view of the current settings.
- Editing is a later step.

## How it works
1. The page checks sign-in.
2. It reads the workspace configuration file and the brand file.
3. It shows each setting in plain language.
4. Only the news content type is switched on in v1. Other content types are shown as "later phase".

## Data touched
- config/workspaces/*.yaml (read)
- workspace (read)

## States
- Empty: "No workspace is set up yet. Ask your developer to add a configuration file."
- Loading: "Loading settings…"
- Failed: "Settings could not be loaded. Check the configuration file."

## Status
design done (docs/DESIGN.md). Read only: content types and brand wordmark. Not described in docs/DESIGN.md's Dashboard section; kept as its own route and restyled with the same tokens (see docs/decisions.md, D-14).

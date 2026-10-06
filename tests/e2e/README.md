# End-to-end tests

## Purpose
Checks the whole pipeline in one run: keyword, article, scored idea, draft, approval, the hub page showing the article, and the export file appearing.

## Who uses it
A developer, before each release.

## Inputs
- The example workspace (`config/workspaces/example.yaml`). Fictional data only.
- The synthetic language model provider. No external calls.

## Outputs
- A pass or fail result per step.

## How it works
1. Seeds the example keyword list.
2. Runs signal capture on a fixed set of stub articles.
3. Scores, drafts and approves one item.
4. Publishes it and checks the hub page shows it.
5. Checks the export file exists.

## Data touched
- The test database (not the client's). Export files in a temporary folder.

## States
- Empty: a run with no stub articles should produce no drafts. The test checks this.
- Loading: not applicable.
- Failed: the failing step and its output are printed.

## Status
not started. Written in the vertical slice step.

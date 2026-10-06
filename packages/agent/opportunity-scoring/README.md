# Opportunity scoring

## Purpose
Ranks story clusters by how useful they are to write about, and stores a plain-language reason for each rank.

## Who uses it
The agent, on each run. Max sees the reasons in the inbox.

## Inputs
- Story clusters from signal capture.
- Current keyword coverage, to find gaps.
- The relevance threshold from the workspace configuration.

## Outputs
- Opportunity records with a score, a relevance value and a score reason.
- Clusters below the threshold go under "Lower-ranked ideas". They are not deleted.

## How it works
1. Checks how relevant each cluster is to the workspace's region and services, as set in its config.
2. Scores freshness.
3. Counts the keyword matches and their categories.
4. Gives extra weight to a cluster that fills a gap in keyword coverage.
5. Writes the reason in plain language, for example: "Matches 'example advisory firm'. Fills a gap: project announcements."
6. Splits the results into ranked opportunities and lower-ranked ideas.

The model may suggest scores, but the threshold is a configured number. The model never decides pass or fail.

## Data touched
- opportunity (write)
- signal (read)
- keyword_coverage (read)

## States
- Empty: "No opportunities yet. Scoring runs after new articles are found."
- Loading: "Ranking ideas…"
- Failed: the run stops and records the error in the activity log.

## Status
stubbed. scoreClusters returns an empty list.

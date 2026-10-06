# Measurement

## Purpose
Counts how many published articles cover each keyword, and feeds those counts back into scoring so gaps get priority.

## Who uses it
The agent (after each publish) and the coverage screen for Max.

## Inputs
- Published content items and their target keywords.
- The keyword list for the workspace.

## Outputs
- One coverage count per keyword, stored for scoring and for the coverage screen.

## How it works
1. Reads published articles only.
2. Counts the articles for each keyword.
3. Stores the counts.
4. Scoring reads the counts on its next run, so keywords with no coverage rank higher.

## Data touched
- keyword_coverage (write)
- content_item (read, published only)
- keyword (read)

## States
- Empty: "No articles have been published yet, so every keyword has no coverage."
- Loading: "Counting coverage…"
- Failed: the counts are not updated, and the last known counts stay on screen.

## Status
stubbed. computeCoverage returns an empty list.

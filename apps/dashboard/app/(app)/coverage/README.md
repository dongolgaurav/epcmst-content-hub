# Coverage

## Purpose
Shows how many published articles cover each keyword category, and which categories have gaps.

## Who uses it
Max.

## Inputs
- Published articles, with their target keywords.
- The keyword categories for the workspace.

## Outputs
- One card per keyword category with a count of articles and a gap marker.
- A list of articles published over time.

## How it works
1. The page counts published articles for each keyword category.
2. A category with no articles in the last period is marked as a gap.
3. Max sees the cards and the timeline. There are no developer terms on this screen.

## Data touched
- keyword_coverage (read)
- keyword and keyword_category (read)
- content_item (read, published items only)

## States
- Empty: "Coverage appears once articles are published."
- Loading: "Counting coverage…"
- Failed: "Coverage could not be counted right now. Try again shortly."

## Status
working. Counts published articles per keyword category from the database, and marks categories with no coverage as gaps. Not described in docs/DESIGN.md's Dashboard section (its scorecard shows the overall percentage); kept as its own route for the per-category detail (see docs/decisions.md, D-14).

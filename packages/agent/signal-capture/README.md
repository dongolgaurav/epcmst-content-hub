# Signal capture

## Purpose
Finds new industry news articles that use the workspace's keywords, and groups duplicate coverage of the same story.

## Who uses it
The agent, on a schedule. Max sees the results only as opportunities in the inbox.

## Inputs
- The workspace configuration: keyword categories, standalone-query rules, near-duplicate groups and extra signal queries.
- A news search provider (not chosen yet; see docs/decisions.md).

## Outputs
- Signal records: one per article, with the keywords it matched.
- Story clusters: articles about the same event, grouped together.

## How it works
1. Builds search queries from the keyword categories. Too-generic terms are never searched on their own.
2. For each near-duplicate group, searches with one representative term only.
3. Adds a news word and a region word to each query, so results are news and not marketing pages.
4. Adds the extra signal queries from the configuration.
5. Drops any article that matches no keyword.
6. Groups articles about the same event into one cluster.

## Data touched
- signal (write)
- keyword and keyword_category (read)

## States
- Empty: "No new articles matched the keywords this time."
- Loading: "Searching for news…"
- Failed: the run stops and records the error in the activity log. Max is not shown a technical message.

## Status
stubbed. buildQueries returns an empty list.

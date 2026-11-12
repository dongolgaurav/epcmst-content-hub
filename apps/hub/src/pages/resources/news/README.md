# News

## Purpose
Public news section of the site: an index of published articles, and one page per article.

## Who uses it
Readers and search engines. Max sees the result, but does not use this page.

## Inputs
- Published news articles, read from the database through the public read function.
- The hub's read-only database connection (HUB_DATABASE_URL) and the workspace name (HUB_WORKSPACE).

## Outputs
- index.astro: the news list at /resources/news, with a card for each article.
- [slug].astro: one article at /resources/news/<slug>, with a "perspective" section and a source link. A missing article returns 404.

## How it works
1. The page asks the public read function for published news articles only.
2. Drafts, rejected items and review records are never read here.
3. The index shows the title and description of each article, newest first.
4. An article page shows the full text and the source link, and nothing internal.

## Data touched
- content_item (read, published items only)
- workspace (read)

## States
- Empty: "No news has been published yet."
- Loading: not shown. The page is rendered on the server before it is sent.
- Failed: "News could not be loaded right now. Please try again shortly." (index) or "This article could not be loaded right now." (article)
- Not configured: "The news feed is not configured yet." (when HUB_DATABASE_URL is missing)

## Status
working. Pages use the shared hub components. The "Our perspective" text the reviewer writes inside the body is split out and shown as its own callout, so it does not also appear as a heading in the main text. The topic filter reads a topic field from each article if there is one.

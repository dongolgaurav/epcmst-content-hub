# Publisher

## Purpose
Turns an approved draft into a published item. Export files are the v1 default. A GitHub pull request is planned for phase 2 and is off by default.

## Who uses it
The system, after Max approves a draft. Max does not run this directly.

## Inputs
- An approved content item. Only approved items reach this code.
- PUBLISH_ADAPTER: "export" (default), "github", or "hub" (publish to the public news site, which reads published articles from the database; needs no files and works on Vercel).
- EXPORT_DIR: the folder that export files are written to.
- FEATURE_GITHUB_PUBLISH: must be "true" before the GitHub adapter does anything.

## Outputs
- Export adapter: a markdown file with the article's frontmatter, plus social copy, in the export folder.
- GitHub adapter (phase 2): a pull request on the client's repository.
- Hub adapter: the article's public address on the hub, for example `/resources/news/<slug>`.
- A publish record linking the item, the approval and the output.

## How it works
1. The shared publish function in packages/core checks that an approval exists. If not, it stops.
2. The chosen adapter writes the output. Export writes a file. GitHub is refused unless its feature flag is on.
3. Only after the output is written does the item's status change to published, and a publish record is saved.
4. Social posts are copied out for Max to post by hand. Nothing is posted automatically in v1.

## Data touched
- content_item (read, and status set to published by the shared publish function only)
- publish_record (write)
- social_variant (read)

## States
- Empty: "Nothing has been published yet."
- Loading: "Publishing…"
- Failed: "The page could not be published. Nothing changed. Try again." The reason is recorded in the activity log.

## Status
stubbed. The export and GitHub adapters are placeholders. The approval check is written in packages/core.

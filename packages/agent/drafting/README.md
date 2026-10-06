# Drafting

## Purpose
Writes a draft news page for an opportunity, with page details, short social posts and a perspective section.

## Who uses it
The agent, on each run (the top opportunities) and on demand. Max reviews the drafts.

## Inputs
- One opportunity and its matched keywords.
- The voice settings: the required angle and the perspective heading.
- The language model provider, chosen by environment setting.

## Outputs
- A draft with a title, slug, description, body, target keywords and frontmatter.
- Short social posts: one for LinkedIn and one for X.
- A draft goes into the inbox only if it passes the depth check.

## How it works
1. Asks the model for the draft as structured data, not free text.
2. Runs the depth check: the draft needs a target keyword, a filled-in perspective section and a source link.
3. A draft that fails the check is kept out of the inbox.
4. Never copies text from the source article. It summarises and credits the source.
5. Adds a link to a relevant high-intent service page where one exists.
6. Saves the draft and its social posts, ready for review.

## Data touched
- content_item (write, as a draft)
- social_variant (write)
- opportunity (read, and status update)
- activity (write)

## States
- Empty: "No drafts yet. Drafts appear after an opportunity is chosen."
- Loading: "Writing draft…"
- Failed: "The draft could not be written. It was not added to the inbox." The reason is recorded in the activity log.

## Status
stubbed. draftOpportunity throws "not implemented". Tests use the synthetic provider.

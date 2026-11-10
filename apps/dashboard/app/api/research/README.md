# Research API

## Purpose
Runs a research job and returns drafts: it searches for news, reads the top articles and builds one short draft for each.

## Who uses it
The Research page's form (`components/ResearchForm.tsx`). Not meant to be called directly by a person.

## Inputs
JSON body, in one of two shapes:
- Picker: `{ keyword, angle, regionId? }`. The keyword must be on the workspace's keyword list and not marked too general. The angle is what to look for, up to 120 characters. The region must be one of the workspace's regions. All three are checked on the server against the workspace file.
- Plain topic (used when no workspace file can be read): `{ topic }`, up to 80 characters.

## Outputs
- `{ topic, query, regionDropped?, saveNote?, drafts: [...] }` on success. `topic` is the chosen keyword, and `query` is the search text shown to the user. Each real draft also carries `contentItemId` and `savedStatus` once it is in the Inbox. `saveNote` appears if saving failed.
- `{ error }` with 400 for a bad choice, 404 when nothing was found, 502 when the news search fails.

## How it works
1. Checks the request and resolves the region (place names and news edition) from the workspace file.
2. Searches Bing News, then Google News if needed. Each gets its own version of the query, because Bing ignores OR groups. Stories that mention the region are listed first.
3. Reads the top 3 articles and builds a draft for each with the synthetic drafter (no language model).
4. With live search off (`LIVE_SEARCH_ENABLED` not "true"), returns 3 clearly marked sample drafts.

## Data touched
Reads the workspace file. For real drafts it writes one Inbox item per article (status "in review") and an activity entry, and leaves an article that was already saved untouched. Sample drafts are never saved. Decisions are saved in `decision/`.

## States
- Bad keyword, angle or region: 400 with a plain message.
- No stories found: 404 suggesting a different angle or region.
- News search down: 502.
- Success: 200 with up to 3 drafts.

## Status
working (search, drafting, the picker, and saving drafts to the Inbox).

# Research

## Purpose
Lets Max choose a keyword, what news to look for and where, then run the news agent on it. Searches for the topic and shows a short draft for each article it reads.

## Who uses it
Max (currently anyone with the URL — there is no sign-in gate right now).

## Inputs
- A keyword from the workspace list (the keyword the article should rank for), what to look for (a preset angle or his own words), and a region. If no workspace file can be read, a plain topic box (up to 80 characters) is shown instead.

## Outputs
- A run status line (searching/reading/drafting, done, or an error).
- Up to 3 drafts, each with a headline, summary, up to three short paragraphs and a source line. With live search off they are 3 clearly marked "Sample" drafts. With it on, they are "Auto-drafted from source", built from the article's own sentences (no language model); a draft whose article could not be read says "Source text unavailable".

## How it works
1. Max picks a keyword, an angle and a region. A line under the form shows the exact search.
2. The page checks a keyword and angle are chosen before sending anything.
3. It calls `/api/research` with the topic and shows a single running status while it waits.
4. Shows the drafts that come back, or a plain-language error.

## Data touched
Reads the workspace file (keywords, angles, regions). Real drafts (not samples) are added to the Inbox as soon as they are made, so they are kept if the page is closed. A source already saved is left as it is. Pressing Approve or Reject on this page saves the decision through the research decision route.

## States
- Empty or too-long topic: a plain-language message, no request is sent.
- Running: "Searching, reading and drafting…".
- Done: a count of drafts, shown above the draft cards.
- Failed: a plain-language error in a bordered notice.

## Status
working. Real drafts go to the Inbox and each links to the full review page. Approve (needs an "Our perspective" note), Edit and Reject also work here. Sample drafts are never saved. Publishing is a separate step, not built here.

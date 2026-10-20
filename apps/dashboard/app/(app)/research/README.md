# Research

## Purpose
Lets Max type any topic and run the news agent on it, with no stored keyword list involved. Searches for the topic and shows a short draft for each article it reads.

## Who uses it
Max (currently anyone with the URL — there is no sign-in gate right now).

## Inputs
- One topic typed into the box, up to 80 characters, not empty.

## Outputs
- A run status line (searching/reading/drafting, done, or an error).
- Up to 3 drafts, each with a headline, summary, up to three short paragraphs and a source line. With live search off they are 3 clearly marked "Sample" drafts. With it on, they are "Auto-drafted from source", built from the article's own sentences (no language model); a draft whose article could not be read says "Source text unavailable".

## How it works
1. Max types a topic and presses Research.
2. The page checks the topic isn't empty and isn't over 80 characters before sending anything.
3. It calls `/api/research` with the topic and shows a single running status while it waits.
4. Shows the drafts that come back, or a plain-language error.

## Data touched
None. Nothing is read from or saved to the database yet.

## States
- Empty or too-long topic: a plain-language message, no request is sent.
- Running: "Searching, reading and drafting…".
- Done: a count of drafts, shown above the draft cards.
- Failed: a plain-language error in a bordered notice.

## Status
working (job B3, synthetic drafter). Approve, Edit and Reject are still switched off, and drafts are not saved yet (job B4).

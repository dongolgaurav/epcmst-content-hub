# Research

## Purpose
Lets Max type any topic and run the news agent on it, with no stored keyword list involved. Step B1: shows the whole screen working against sample data.

## Who uses it
Max (currently anyone with the URL — there is no sign-in gate right now).

## Inputs
- One topic typed into the box, up to 80 characters, not empty.

## Outputs
- A run status line (searching/reading/drafting, done, or an error).
- Up to 3 drafts, each with a title, body and source line. In this step, all 3 are clearly marked "Sample".

## How it works
1. Max types a topic and presses Research.
2. The page checks the topic isn't empty and isn't over 80 characters before sending anything.
3. It calls `/api/research` with the topic and shows a single running status while it waits.
4. Shows the drafts that come back, or a plain-language error.

## Data touched
None yet. This step makes no database read or write.

## States
- Empty or too-long topic: a plain-language message, no request is sent.
- Running: "Searching, reading and drafting… (this step uses sample data only)".
- Done: a count of drafts, shown above the draft cards.
- Failed: a plain-language error in a bordered notice.

## Status
working for sample data (step B1). Real search is job B2. Real drafting and saving to the review queue is job B3.

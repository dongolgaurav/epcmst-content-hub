# Photo search

## Purpose
Finds header photos on Unsplash so the reviewer can change the one picked automatically.

## Who uses it
The reviewer, through "Change photo" on the Review page.

## Inputs
- A signed-in session.
- `q`: what the photo should show (up to 100 characters). It starts as the draft's topic.

## Outputs
- Up to 6 landscape photos, each with the photographer's name and links, for the credit line Unsplash requires.

## How it works
1. Checks the session.
2. Searches Unsplash from the server with `UNSPLASH_ACCESS_KEY`. The key never reaches the browser.
3. The reviewer clicks a photo; the Review page saves it with the `choosePhoto` action, which also tells Unsplash the photo was used.

## Data touched
- None in the database here. The choice is saved by the Review page.
- Outside service: Unsplash (the search words only).

## States
- No key set: "Photo search is not set up yet."
- Unsplash down or limit reached: "Photos cannot be searched right now. The article can be published without one."
- Results: a grid of 6 photos.

## Status
working. Built on 2026-11-24. Needs `UNSPLASH_ACCESS_KEY` set in Vercel.

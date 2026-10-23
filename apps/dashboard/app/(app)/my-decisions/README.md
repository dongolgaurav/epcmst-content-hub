# My decisions

## Purpose
Shows the signed-in person the drafts they have approved, rejected or sent back, newest first.

## Who uses it
Any signed-in person. Each person sees only their own decisions.

## Inputs
The signed-in session.

## Outputs
A list of up to 50 decisions, each with the article title, the decision, the reason and take if given, and the date.

## How it works
1. Reads the `review` table through the person's own session, not the owner connection.
2. The database's Row Level Security rules return only the rows that belong to that person, so the page code does no filtering of its own.

## Data touched
Reads `review`, and the title of each article from `content_item`. Writes nothing.

## States
- No decisions yet: a message pointing to the Research page.
- Failed to load: a plain message asking the person to refresh.

## Status
working.

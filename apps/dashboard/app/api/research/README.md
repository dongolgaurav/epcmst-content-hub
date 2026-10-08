# Research API

## Purpose
Runs a research job for a typed-in topic and returns drafts. Step B1: returns sample data only, so the screen can be tested before real search and drafting exist.

## Who uses it
The Research page's form (`components/ResearchForm.tsx`). Not meant to be called directly by a person.

## Inputs
- JSON body: `{ "topic": string }`. Rejected if empty or over 80 characters.

## Outputs
- `{ topic, drafts: [...] }` on success.
- `{ error: string }` with a 400 status for an empty or too-long topic, or a body that isn't valid JSON.

## How it works
1. Reads the topic from the request body.
2. Rejects it if empty or longer than 80 characters.
3. Builds 3 sample drafts, each clearly marked `sample: true` and labelled "SAMPLE" in its own text.
4. Returns them. Nothing is searched, drafted by a model, or saved yet.

## Data touched
None. No database read or write happens in this step.

## States
- Empty topic / too long: 400 with an `error` message.
- Success: 200 with 3 sample drafts.

## Status
stubbed (step B1). Real search is job B2, real drafting and saving is job B3.

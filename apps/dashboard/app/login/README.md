# Sign in

## Purpose
Signs Max in with his Google account, through Supabase Auth.

## Who uses it
Max.

## Inputs
- Max's choice of Google account.
- An error flag in the web address when access was refused.

## Outputs
- A redirect to the sign-in callback, which completes the sign-in.
- The message "This Google account does not have access to the content hub." when the account is not allowed.

## How it works
1. Max presses "Sign in with Google".
2. Supabase sends him to Google, then back to the callback page.
3. The callback checks his email against the allowed address.

## Data touched
- Supabase Auth user records (managed by Supabase, not by this app).

## States
- Empty: not applicable.
- Loading: "Loading…" while the page prepares the sign-in button.
- Failed: the "not allowed" message when the account is not Max's.

## Status
stubbed. Written, but not yet run against a real Supabase project.

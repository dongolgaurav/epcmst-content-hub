# Sign-in callback

## Purpose
Finishes Google sign-in: checks the account is allowed, and creates Max's app user record the first time.

## Who uses it
The system, during Max's sign-in. Max never sees this page.

## Inputs
- The one-time code that Supabase sends back after Google sign-in.
- The allowed email address (ALLOWED_EMAIL).

## Outputs
- A signed-in session, then a redirect to the inbox.
- A redirect to the sign-in page with a "not allowed" flag when the account is not allowed.

## How it works
1. Exchanges the one-time code for a session.
2. Compares the signed-in email with ALLOWED_EMAIL, ignoring case.
3. If the email does not match, signs the session out and sends the user back.
4. If it matches, creates or updates the app user record and sends Max to the inbox.

## Data touched
- app_user (write: create or update on sign-in)

## States
- Empty: not applicable.
- Loading: the browser shows a blank page for a moment while the redirect happens.
- Failed: sends the user back to the sign-in page without an error message.

## Status
stubbed. Written, but not yet run against a real Supabase project.

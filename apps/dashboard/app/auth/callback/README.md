# GitHub sign-in return

## Purpose
Where GitHub sends a person back after they agree to sign in with their GitHub account. It finishes the sign-in and opens the dashboard.

## Who uses it
Anyone who presses "Continue with GitHub" on the login page. It is not meant to be opened by hand.

## Inputs
- The address GitHub and Supabase send back: a one-time `code`, or an `error` if the person cancelled or GitHub sign-in is switched off.
- An optional `next` path.

## Outputs
- A signed-in session, then a redirect to Home (or the `next` page).
- The person's own user row, created the first time.
- The date they agreed to the privacy note, kept with the account the first time.
- On any failure, a redirect to the login page with a plain message.

## How it works
1. The login page's "Continue with GitHub" button asks Supabase for a GitHub sign-in link and sends the person to GitHub.
2. GitHub asks the person to allow the sign-in, then returns them to Supabase, which returns them here with a one-time code.
3. The code is exchanged for a session. The person's email comes from their GitHub account.
4. If the account has no consent date yet, today's date is saved: the login page says beside the button that continuing means agreeing to the privacy note.
5. The person's user row is created or updated, then they go to Home.
6. The `next` path is only followed if it is a path on this site.

## Data touched
Supabase Auth (session and account details) and the `app_user` table.

## States
- Signed in: on to Home.
- Cancelled, GitHub sign-in switched off, or the code expired: back to the login page with "GitHub sign-in did not finish".
- GitHub gave no email address: signed straight out, back to the login page with a message.

## Status
working once GitHub is switched on in Supabase (Authentication, Sign In / Providers) and this address is in the allowed redirect list.

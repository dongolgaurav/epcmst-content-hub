# Confirm an emailed link

## Purpose
Where the password-reset email's link lands. It checks the link and signs the person in just long enough to choose a new password.

## Who uses it
Anyone who clicks the link in a reset email. It is not meant to be opened by hand.

## Inputs
- The link's address: either a one-time `code`, or a `token_hash` with `type=recovery`, and a `next` path.

## Outputs
- A signed-in session, then a redirect to the `next` page (the reset page).
- On any failure, a redirect to the forgot-password page with an "expired" notice.

## How it works
1. A `code` link (opened in the same browser that asked for the reset) is exchanged for a session.
2. A `token_hash` link (works in any browser, such as asking on a laptop and opening on a phone) is checked with Supabase.
3. The `next` path is only followed if it is a path on this site. A link to anywhere else is ignored.

## Data touched
Supabase Auth only.

## States
- Link valid: on to the reset page.
- Link expired, used before, or invalid: back to the forgot-password page.

## Status
working. Both link types are handled, so it works whichever way the Supabase email template is set.

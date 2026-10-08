# Sign out

## Purpose
Ends Max's session when he presses "Sign out" in the header.

## Who uses it
Max.

## Inputs
A form submission (POST) from the header. No fields.

## Outputs
A cleared session, and a redirect to the sign-in page.

## How it works
1. The header's "Sign out" button submits a plain HTML form to this address.
2. The route clears the Supabase session.
3. It sends Max back to the sign-in page.

## Data touched
None directly. Supabase clears its own session record.

## States
- Empty: not applicable.
- Loading: the browser shows a blank moment during the redirect.
- Failed: if sign-out fails, Max is still redirected to the sign-in page.

## Status
working.

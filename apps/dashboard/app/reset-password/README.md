# Reset password

## Purpose
Lets a person choose a new password after opening the emailed link, or change it while signed in.

## Who uses it
Someone who arrived from the emailed link (it signs them in), or any signed-in person.

## Inputs
- A new password (at least 8 characters), typed twice.
- A signed-in session, which the emailed link provides. The sign-in gate sends anyone else to the login page.

## Outputs
- The new password saved in Supabase. The temporary sign-in from the emailed link is ended, and the person is sent to the login page with "Password updated. Sign in with your new password."

## How it works
1. The page shows two fields.
2. On save, the server checks the length and that both match, then asks Supabase to update the password.
3. It makes sure the person's own user row exists, then signs the person out and opens the login page, so they sign in fresh with the new password.
4. If no one is signed in when saving (the link expired), it sends them back to ask for a new link.

## Data touched
Supabase Auth (the password), and the person's own row in `app_user` if it was missing.

## States
- Passwords too short or not matching: a plain message.
- Same as the current password: asks for a different one.
- Save failed: asks them to try again or request a new link.

## Status
working.

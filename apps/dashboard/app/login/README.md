# Login

## Purpose
Lets a person create an account, sign in, and sign out.

## Who uses it
Anyone visiting the dashboard without a session. Signed-in people are sent on to the inbox.

## Inputs
- An email address and a password (at least 8 characters to create an account).

## Outputs
- On success: a session cookie, and a redirect to the inbox.
- On failure: a plain-language message under the form.

## How it works
1. The page shows one form, with a link to switch between "Sign in" and "Create an account".
2. The form calls a server action in `actions.ts`, which asks Supabase Auth to check or create the account.
3. On first sign-in the person's own user row is created, so their decisions can be recorded under their name.
4. Sign out (in the header) clears the session and returns here.
5. "Forgot your password?" opens the forgot-password page, which emails a link to choose a new one.
6. "Continue with GitHub" sends the person to GitHub to sign in; GitHub returns them to `/auth/callback`, which finishes the sign-in (see that folder's README). Beside the button, the page says that continuing means agreeing to the privacy note. If it does not finish, the page shows a plain message.

## Data touched
Supabase Auth (the account and session) and the `app_user` table (one row per person).

## States
- Wrong email or password: "That email and password do not match an account."
- Email already used: asks the person to sign in instead.
- Account creation switched off in Supabase: says so.
- Too many attempts: asks the person to wait a minute.
- Arrived after choosing a new password: "Password updated. Sign in with your new password."

## Status
working. Anyone can create an account (decision D-10).

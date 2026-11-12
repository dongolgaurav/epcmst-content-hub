# Forgot password

## Purpose
Lets someone who cannot remember their password ask for an emailed link to choose a new one.

## Who uses it
Anyone, signed in or not. It is linked from the sign-in page.

## Inputs
- The email address they signed up with.

## Outputs
- The same message whether or not an account exists: "If an account exists for that email, a reset link is on its way." This stops the page being used to find out who has an account.
- An email from Supabase with a one-time link that opens `/auth/confirm`.

## How it works
1. The person enters their email.
2. The server asks Supabase to email a reset link, and tells it to send the person back to this site's `/auth/confirm` page.
3. Supabase only follows that address if it is on its allowed redirect list (set in the Supabase dashboard under Authentication, URL Configuration).
4. The person opens the link, which signs them in just long enough to choose a new password.

## Data touched
Supabase Auth only. Nothing in the app's own database.

## States
- Bad email: "Enter a valid email address."
- Too many requests: asks the person to wait a few minutes. Supabase limits how many emails it sends.
- Email service down: "Could not send the email right now. Try again later."
- Arrived from a link that did not work: "That link has expired or was already used. Request a new one below."

## Status
working. Email delivery depends on the Supabase email settings: its built-in sender is limited and only reaches addresses on the project's team. A custom email service (SMTP) is needed before other people can receive reset links.

# App screens (route group)

## Purpose
Groups the dashboard screens so they share one header and one sign-in check. The brackets in the folder name keep it out of the web address.

## Who uses it
Any signed-in person. Max is the intended user.

## Inputs
A signed-in session. `layout.tsx` checks it before any screen is drawn, and sends anyone else to the login page.

## Outputs
- The research, inbox, review, coverage, my decisions and settings screens, each at its usual address (for example `/inbox`).
- A header showing who is signed in, with a Sign out button.

## How it works
1. The sign-in check runs first. With no session, the visitor goes to `/login`.
2. The shared header and the work area are drawn around whichever screen is requested.
3. While a screen loads, `loading.tsx` shows "Loading…".
4. `page.tsx` is the Home screen at `/`, where signing in lands: today's new drafts, articles ready to publish (with Publish), the last automatic run, quick actions, Statistics Canada figures and the topics watched.

## Data touched
The signed-in person's email, for the header. Each screen reads its own data.

## States
- Signed out: redirected to the login page.
- Empty, loading and failed: handled by each screen. The group itself shows "Loading…" while a screen loads.

## Status
working. Email and password sign-in through Supabase Auth.

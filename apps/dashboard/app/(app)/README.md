# App screens (route group)

## Purpose
Groups the dashboard screens so they share one header. The brackets in the folder name keep it out of the web address.

## Who uses it
Max (the owner). Currently anyone with the URL — see Status.

## Inputs
None. There is no sign-in check right now.

## Outputs
- The inbox, review, coverage and settings screens, each at its usual address (for example `/inbox`).

## How it works
1. The shared header and the work area are drawn around whichever screen is requested.
2. While a screen loads, `loading.tsx` shows "Loading…".

## Data touched
None directly. Each screen reads its own data.

## States
- Empty, loading and failed: handled by each screen. The group itself shows "Loading…" while a screen loads.

## Status
working, but **not gated**. Google sign-in through Supabase was removed (the Google Cloud OAuth setup was blocking the project and was deferred). `proxy.ts`, `lib/session.ts`, `lib/supabase/`, `app/login/` and `app/auth/callback/` were all deleted, listed in the removing commit. Anyone with the URL can reach every screen until a real gate is added back.

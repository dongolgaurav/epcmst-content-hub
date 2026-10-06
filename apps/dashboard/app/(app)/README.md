# App screens (route group)

## Purpose
Groups the signed-in screens so they share one header and one sign-in check. The brackets in the folder name keep it out of the web address.

## Who uses it
Max (the owner).

## Inputs
- The signed-in session and the allowed email (checked in `layout.tsx`).

## Outputs
- The inbox, review, coverage and settings screens, each at its usual address (for example `/inbox`).

## How it works
1. Every request into this group first checks the session and the allowed email.
2. A signed-out visitor is sent to the sign-in page.
3. The shared header and the work area are drawn around the screen.
4. While a screen loads, `loading.tsx` shows "Loading…".

## Data touched
None directly. Each screen reads its own data.

## States
- Empty, loading and failed: handled by each screen. The group itself shows "Loading…" while a screen loads.

## Status
working. Layout and loading state are in place. Screens inside are described in their own READMEs.

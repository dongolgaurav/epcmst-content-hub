# Landing page

## Purpose
Explains what the app is and who it is for, to anyone who arrives without signing in.

## Who uses it
Visitors who are not signed in, including a reviewer seeing it for the first time.

## Inputs
- `HUB_PUBLIC_URL`, to link to the public news site.

## Outputs
- The page, with Sign in, Create an account, the public news site and the privacy note.

## How it works
1. A signed-out visitor opens `/`.
2. The proxy shows this page at the same address (a rewrite to `/welcome`).
3. A signed-in person opening `/` gets Home instead.

## Data touched
None.

## States
- One state: the page. Without `HUB_PUBLIC_URL` the public-site links are left out.

## Status
working. Built on 2026-11-27.

# Mobile app shell

## Purpose
Wraps the dashboard's live website in a real Android and iOS app (Capacitor). The app is just the site in a native window, so it has no business logic of its own.

## Who uses it
A developer, to build the Android or iOS app. Reviewers then use the built app like the website.

## Inputs
- `config/workspaces/<slug>.mobile.yaml`: the app id, the live site address, and the offline wording.
- `config/workspaces/<slug>.brand.yaml`: the app name (the wordmark) and colors.
- `config/workspaces/<slug>.logo-icon*.svg`: the logo, for the app icon and splash screen.

## Outputs
- `android/` and `ios/`: the native projects, built from the config above.
- `www/index.html`: the page the app shows when the site cannot load.

## How it works
1. `capacitor.config.ts` reads the workspace files and sets the app id, name, and site address (`server.url`).
2. The app opens the live site. If it cannot load, it shows `www/index.html` instead (`errorPath`).
3. `pnpm --filter @content-hub/mobile www` rewrites the offline page. `assets` redraws the icon and splash screen from the logo. `sync` copies the latest into both native projects.
4. Building the app needs the tools for each platform: Android Studio (Java and the Android SDK) for Android, and a Mac with Xcode for iOS.

## Data touched
None. The app only loads the website, which does its own sign-in and data access.

## States
- Site reachable: the app shows the dashboard.
- Site unreachable: the offline page, with a Try again button.

## Status
set up, synced and built for Android. The Android test app is built on GitHub: open the Actions tab, choose "Android app (test build)", press Run workflow, then download `android-app` from the finished run. It was run on a Pixel 7 in Appetize on 2026-11-16 and showed the sign-in page. Not built for iOS (needs a Mac). The app id is `ca.mru.industrycom` for now. It is permanent once an app is in a store.

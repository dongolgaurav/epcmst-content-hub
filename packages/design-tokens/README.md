# Design tokens

## Purpose
Turns the brand values into a Tailwind preset, so both apps share one set of colours and type.

## Who uses it
A developer, and both apps when they style their pages.

## Inputs
- Brand values from `config/workspaces/<workspace>.brand.yaml`.

## Outputs
- A Tailwind preset that both apps import.

## How it works
1. Reads the brand file for the current workspace.
2. Maps each value to a named token (for example `primary`, `charcoal`, `surface-light`).
3. Components use token names only. No colour is typed into a component.

## Data touched
- Brand files in `config/workspaces/` (read).

## States
- Empty: if no brand file is found, the neutral placeholder tokens are used.
- Loading: not applicable.
- Failed: a malformed brand file stops the build with a message naming the file.

## Status
stubbed. The preset is empty. Token values are added in the design-system step.

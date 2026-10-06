# Config

## Purpose
Holds everything that is specific to one client: keyword targets, news sources, stream names, voice, publishing target and brand tokens.

## Who uses it
A developer, when setting up a workspace. The owner may read it in the settings screen.

## Inputs
- `workspaces/_template.yaml`: the blank template to copy.
- `workspaces/example.yaml`: fictional data for development.
- `workspaces/<client>.yaml` and `workspaces/<client>.brand.yaml`: real client files. Gitignored.

## Outputs
- Typed configuration, read by `packages/core/src/config/workspace.ts`.

## How it works
1. Copy `_template.yaml` to `<client>.yaml` and fill it in.
2. Add the brand values to `<client>.brand.yaml`.
3. Set the workspace slug in the apps' environment variables.
4. Keep `data_policy.external_llm_approved: false` until the sponsor approves external LLM use.

## Data touched
None. The files are read, never written by the app.

## States
- Empty: a missing file stops the app with a message naming the file.
- Loading: not applicable.
- Failed: a file that does not match the schema stops the app with the field that failed.

## Status
working. The loader reads `epcmst.yaml` without changes. Example and template are committed. Real client files are gitignored.

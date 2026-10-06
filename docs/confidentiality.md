# Confidentiality

## This repository is private

The repository is private. It must stay private. No workflow may publish it, and no public mirror may exist. The sponsor's NDA covers the client's data and the work built for them.

## What counts as client data

- The client's keyword list, categories and near-duplicate groups.
- The client's brand values, including colours and the wordmark.
- The client's voice and angle wording.
- The client's news sources and search queries.
- Any article, draft or review about the client.
- The client's site URLs and repository names, until they are public.

## Where client data may live

| Location | Tracked by git | Notes |
|---|---|---|
| `config/workspaces/epcmst.yaml` | No (gitignored) | Keyword configuration, provided by the sponsor |
| `config/workspaces/epcmst.brand.yaml` | No (gitignored) | Brand tokens |
| `clients/` | No (gitignored) | Any other real client data, such as the real keyword taxonomy |
| The database | Not in git | Rows created for the client |
| `exports/` | No (gitignored, to be added) | Exported files for the client's site |

Only `config/workspaces/_template.yaml` and `config/workspaces/example.yaml` are tracked. They contain invented data.

## What is not allowed

- Real client data in code, tests, fixtures, seed files or README examples. Use synthetic data.
- Real client data in a file that is tracked by git.
- Real client keyword data sent to an external service, including a language model provider, without the sponsor's permission. The workspace flag `data_policy.external_llm_approved` stays `false` until the sponsor approves.
- The client's real logo. The wordmark is a text placeholder.

## Deletion at project end

All client data is deleted at project end. `scripts/purge-client-data` removes `clients/` and the real configuration files, and reports what it removed. It also needs the database rows for the client to be removed, which is a separate step.

## Committed secrets found in history

A scan of the full git history found three commits that contain secrets. The scan reports only the file, the commit and the kind of secret. No values are recorded here.

| Commit | File | Kind of secret |
|---|---|---|
| `569ee0f` | `epcmst-content-hub/.env.tokens.local` | Vercel API token |
| `cc4c3aa` | `epcmst-content-hub/.env.tokens.local` | Supabase personal access token |
| `df0b17c` | `epcmst-content-hub/.env.example` | Placeholder only (checked: the value is empty) |

The first two commits were removed from the working tree in `15d1e1a`, but the values remain in history.

**Action for the owner:**
1. Rotate the Vercel token and the Supabase access token.
2. Decide whether to rewrite history. This is the owner's decision. It has not been done.
3. Delete `apps/dashboard/.env.tokens.local` once the tokens are rotated. It is kept until then.

## Gitignore rules

The root `.gitignore` covers `.env*` (except `.env.example`), `clients/`, `config/workspaces/epcmst*.yaml` and `.vercel/`.

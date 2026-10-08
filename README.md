# Content Hub

**Private repository. Client-confidential under an NDA. Do not make this repository public.**

A keyword-driven news content hub with an approval dashboard for a small expert organisation. The agent finds new industry news that uses the client's keywords, drafts a page and short social posts, and the client's owner approves each one. Approved pages appear on the public hub at once, and can be exported for the client's own site.

The first client is EPCMst (SEEDA). Everything client-specific is configuration, not code.

## How the pieces fit

| Part | Folder | What it is for |
|---|---|---|
| Content hub (public) | `apps/hub` | The news pages readers and search engines see |
| Dashboard (private) | `apps/dashboard` | Where the owner approves drafts |
| Core | `packages/core` | Database schema, publish rule, public read rule, config loader |
| Agents | `packages/agent/*` | Finds news, scores ideas, drafts pages, counts coverage |
| Publisher | `packages/publisher` | Export files (v1), GitHub pull requests (phase 2, off) |
| Design tokens | `packages/design-tokens` | Brand colours and type as a Tailwind preset |
| Config | `config/workspaces/` | One file per client. Only `_template.yaml` and `example.yaml` are committed. |

Start with `CLAUDE.md` for the project rules and `docs/architecture.md` for how it works.

## Status

Phase 0 scaffold, step 3. The monorepo is in place and builds. The dashboard and hub pages are stubs that show their empty states. Signal capture, scoring, drafting and publishing are stubs. The vertical slice is the next step.

## Getting started

```sh
pnpm install
pnpm typecheck
pnpm build
```

To run locally, copy `.env.example` into the app folders (see `docs/deployment.md`), then:

```sh
pnpm dashboard:dev   # dashboard on http://localhost:3000
pnpm hub:dev         # hub on http://localhost:4321
```

## Docs

- `CLAUDE.md`: project rules
- `docs/architecture.md`: how the pipeline and surfaces fit together
- `docs/decisions.md`: decisions made, and open questions
- `docs/success-criteria.md`: proposed targets, pending a baseline
- `docs/confidentiality.md`: what counts as client data, and where it may live
- `docs/DESIGN.md`: the design spec (the Desk and the News Hub). `docs/design-system.md` is superseded.
- `docs/deployment.md`: Vercel projects, environment variables, database connection, cron
- `docs/history/`: the Phase 0 README, agent notes and migration, kept for reference

# auto-checklist

Local-first MCP service template for capturing agent handoff items.

The clarified product direction is:

- coding agents leave structured checklist items for a human
- the system stores the full answer text, a short summary, and follow-up items together
- data stays on the user's machine by default
- a lightweight local UI can exist for review, but it is not the core product

## Workspace

- `apps/mcp-server`: local MCP server for capture and retrieval
- `apps/web`: optional local viewer for checklist review
- `packages/checklist-core`: shared types and checklist helpers
- `docs`: second brain for planning, ADRs, tickets, logs, and troubleshooting
- `scripts`: small repo automation

## Getting Started

1. `corepack enable`
2. `corepack prepare pnpm@latest --activate`
3. `pnpm install`
4. `pnpm dev:mcp`
5. optionally `pnpm dev:web`

## Working Rules

- create or update a task file in `docs/tasks/` before substantial work
- update planning files when scope changes
- record architectural pivots in `docs/adr/`
- record repeatable failures in `docs/troubleshooting.md`
- commit in task-sized increments

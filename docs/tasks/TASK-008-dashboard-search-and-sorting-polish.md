# Ticket: dashboard search and sorting polish

- `Status`: open
- `Owner`: coding-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `apps/web/app/page.tsx`, `packages/checklist-core/src/server.ts`

## Goal

Improve dashboard findability with lightweight search and better ordering controls.

## Why now

Filtering alone will not be enough once captures and items grow. Users need quick ways to find a specific handoff or cluster of work.

## Scope

- Add simple search over capture summaries or item titles
- Improve ordering choices for recent captures or attention items
- Keep the interaction local-first and fast

## Done When

- A user can find a known capture or item faster than manual scrolling
- Default sorting still prioritizes urgent human work
- The feature does not make the dashboard materially harder to understand

## Notes

- Search depth can stay shallow for v1
- Avoid introducing a separate indexing layer in this ticket

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.

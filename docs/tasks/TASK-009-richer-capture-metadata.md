# Ticket: richer capture metadata

- `Status`: open
- `Owner`: coding-agent
- `Priority`: P2
- `Created`: 2026-03-22
- `Related`: `packages/checklist-core/src/index.ts`, `packages/checklist-core/src/server.ts`

## Goal

Make stored captures easier to trace by expanding metadata usage beyond the current minimum fields.

## Why now

The schema already allows optional session-related metadata, but the product does not yet use it in a meaningful way.

## Scope

- Decide how `conversationId`, `agentSessionId`, or similar metadata should appear
- Store and expose that metadata where it improves traceability
- Keep backward compatibility with existing captures

## Done When

- Additional metadata is visible or queryable where it helps debugging
- Existing captures remain readable
- The value of each added field is clear to the operator

## Notes

- Avoid collecting metadata that has no user or debugging value
- Keep the capture contract stable for existing agents

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.

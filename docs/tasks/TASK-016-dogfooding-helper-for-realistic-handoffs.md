# Ticket: dogfooding helper for realistic handoffs

- `Status`: done
- `Owner`: coding-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `README.md`, `docs/tasks/TASK-012-end-to-end-dogfooding-and-issue-sweep.md`

## Goal

Make realistic local handoff replay possible without writing a one-off MCP client script.

## Why now

TASK-012 confirmed that end-to-end validation is possible, but the current repo has no operator-facing helper for generating realistic captures unless a real coding agent is already connected.

## Scope

- define a small local helper path for replaying realistic handoff fixtures
- keep the flow local-only and shell-friendly
- support repeatable validation against a temp `AUTO_CHECKLIST_HOME`

## Done When

- a user can seed realistic handoff captures without hand-writing MCP client code
- the helper path is documented and uses the current MCP contract
- the flow remains safe for local test data and does not touch real operator data by accident

## Notes

- prefer fixture replay or a simple CLI over heavier automation
- do not add hosted services or broad setup tooling

## Updates

- 2026-03-22: Created from TASK-012 after dogfooding required a custom MCP client script.
- 2026-03-22: Added `scripts/dogfood-handoffs.mjs` plus package scripts for repeatable realistic local capture seeding.

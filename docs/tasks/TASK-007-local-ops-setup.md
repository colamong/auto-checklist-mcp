# Ticket: local ops setup

- `Status`: open
- `Owner`: coding-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `docs/planning/mcp-contract-and-storage.md`, `docs/standards.md`

## Goal

Make local operator setup predictable across development, test, and real usage.

## Why now

The product is local-first, so path separation and operator habits are part of the product quality, not a side concern.

## Scope

- Improve the way `AUTO_CHECKLIST_HOME` is explained or scripted
- Clarify how to separate real data from test data
- Add repeatable local run guidance for the MCP server and dashboard

## Done When

- A user can run the app without mixing test and real data
- The setup steps are documented in one obvious place
- The guidance matches the current runtime behavior

## Notes

- Keep the setup simple and shell-friendly
- Prefer convention and examples over heavy tooling

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.

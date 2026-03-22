# Ticket: MCP client integration example

- `Status`: done
- `Owner`: coding-agent
- `Priority`: P0
- `Created`: 2026-03-22
- `Related`: `docs/planning/mcp-contract-and-storage.md`

## Goal

Provide a concrete client-side integration example so coding agents can call `capture_handoff` without guessing the payload shape.

## Why now

The MCP server exists, but the last mile from an agent workflow to a valid tool call is still implicit.

## Scope

- Add one or more agent-facing examples for `capture_handoff`
- Cover both `needs_human` and `follow_up` item kinds
- Explain minimum required fields and common mistakes

## Done When

- A coding agent can copy the example and produce a valid handoff call
- The example matches the implemented MCP schema exactly
- The docs make it clear when to emit one capture versus multiple captures

## Notes

- Keep the example short and operational
- Do not invent extra payload fields beyond the implemented contract

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.
- 2026-03-22: Documentation updated to match the implemented `capture_handoff` schema and include copy-paste examples.

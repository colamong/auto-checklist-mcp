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

## Validated Workflow Notes

Live stdio validation against the local MCP server confirmed that the documented payload shape is already sufficient for representative Codex-style and Claude Code-style handoff payloads.

Use this checklist when emitting `capture_handoff`:

- send one capture per finished answer, not one capture per item
- always include `workspacePath`
- keep `rawResponse` as the verbatim finished answer text
- include `priority` on every item
- use `kind` with `needs_human` or `follow_up`
- only include `conversationId` and `agentSessionId` when the agent actually has them

Do not rely on memory for the item shape:

- do not use legacy fields such as `needsHumanAction`
- do not send an empty `items` array

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.
- 2026-03-22: Documentation updated to match the implemented `capture_handoff` schema and include copy-paste examples.
- 2026-03-22: Live MCP validation confirmed the example works for representative Codex-style and Claude Code-style stdio handoff payloads.

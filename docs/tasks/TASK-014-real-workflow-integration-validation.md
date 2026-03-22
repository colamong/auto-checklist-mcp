# Ticket: real workflow integration validation

- `Status`: done
- `Owner`: planning-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `apps/mcp-server/src/index.ts`, `docs/planning/mcp-contract-and-storage.md`

## Goal

Validate that representative coding-agent handoff payloads can consistently call into the MCP server without manual cleanup or repeated confusion.

## Why now

The product only works if agents can use it naturally. Integration friction at the prompt or tool-call level will reduce adoption even if the app itself is solid.

## Scope

- test representative agent-style handoff payloads against the MCP tool contract
- check whether the current usage guidance is enough for reliable `capture_handoff` usage
- document recurring integration mistakes and improve usage guidance

## Done When

- at least one representative handoff payload per target agent type has been validated against the live MCP server
- common MCP call failures or payload ambiguities are documented
- any required prompt or contract clarifications are captured as follow-up work

## Notes

- focus on live MCP integration behavior, not isolated schema correctness
- keep the current MCP contract stable unless representative agent-style usage proves it insufficient

## Validation Method

Validated the live local MCP server over stdio with a temp `AUTO_CHECKLIST_HOME` and direct MCP client calls that mirrored completed handoff payloads from real coding-agent workflows.

- server command: `node --import tsx apps/mcp-server/src/index.ts`
- temp storage root: `/var/folders/xy/vlpdwl3939b2w_9v3qwh0v380000gn/T/auto-checklist-task014-VdvRlk`
- write path under test: `capture_handoff`
- read-path checks: `list_attention_items`, `get_capture`
- note: this validated live MCP behavior with representative Codex-style and Claude Code-style handoff payloads, not a full interactive agent-session harness

## Validated Workflows

### 1. Codex-style handoff

Validated a realistic `codex` handoff with one `needs_human` item and one `follow_up` item.

Observed result:

- `capture_handoff` succeeded
- returned `captureId`: `capture_1774159017792_ca450595`
- returned `itemCount`: `2`
- returned `openCount`: `1`

### 2. Claude Code-style handoff

Validated a realistic `claude-code` handoff with trace metadata and two human-attention items.

Observed result:

- `capture_handoff` succeeded
- returned `captureId`: `capture_1774159017798_f4a73513`
- returned `itemCount`: `2`
- returned `openCount`: `3`
- `get_capture` preserved `conversationId: conv_task014_001`
- `get_capture` preserved `agentSessionId: session_task014_001`

## Recurring Mistakes Observed

### 1. Missing `workspacePath`

This is still the most likely payload-construction mistake when the agent focuses on item content and forgets project identity.

Observed server response:

- validation failed with an explicit `workspacePath` required error

### 2. Legacy item field names or incomplete item shape

Using older names such as `needsHumanAction`, or omitting `priority`, still happens when an agent reconstructs the payload from memory instead of copying the documented schema.

Observed server response:

- validation failed on invalid `kind`
- validation failed on missing or invalid `priority`

## Conclusion

The current MCP contract is sufficient for representative agent-style handoff payloads. Both Codex-style and Claude Code-style handoffs worked against the live stdio server without contract changes.

The main integration risk is not schema insufficiency but payload drift:

- forgetting `workspacePath`
- using legacy field names instead of `kind`
- leaving out `priority`
- paraphrasing `rawResponse` instead of preserving the finished answer

## Guidance Changes Justified By Validation

No MCP contract change is justified.

A small agent-facing usage checklist is justified because the validation failures came from payload construction drift, not runtime design problems.

## Updates

- 2026-03-22: Real-workflow integration validation ticket created.
- 2026-03-22: Validated one realistic Codex-style handoff and one realistic Claude Code-style handoff payload against the live local stdio MCP server.
- 2026-03-22: Confirmed the current MCP contract is stable; only usage guidance needed a small workflow checklist refresh.

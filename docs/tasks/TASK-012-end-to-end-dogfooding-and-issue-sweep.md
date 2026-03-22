# Ticket: end-to-end dogfooding and issue sweep

- `Status`: done
- `Owner`: planning-agent
- `Priority`: P0
- `Created`: 2026-03-22
- `Related`: `README.md`, `docs/planning/mcp-contract-and-storage.md`

## Goal

Run the product through real local handoff flows and turn the resulting friction into concrete follow-up work.

## Why now

After the current implementation backlog is complete, the next risk is not missing features but unknown breakpoints in real usage.

## Scope

- exercise the MCP handoff flow with real or realistic agent output
- verify that captures, attention items, detail review, and triage all work together
- collect product and operational issues discovered during use
- split confirmed issues into new small tasks

## Done When

- at least a few realistic handoff runs have been tested end to end
- user-facing breakpoints are documented
- new issues are captured as explicit follow-up tasks instead of loose notes

## Validation Runs

Validated the product against a temp `AUTO_CHECKLIST_HOME` with three realistic MCP handoff runs over stdio:

1. `codex` handoff in the main workspace with one `needs_human` item and one `follow_up` item
2. `claude-code` handoff in the main workspace with two human-decision items and trace metadata
3. `codex` handoff in a second workspace to verify workspace separation

Verified end to end:

- MCP client could discover `capture_handoff`, `list_attention_items`, `get_capture`, and `update_item_status`
- `capture_handoff` persisted all three captures and returned stable `captureId` values
- `list_attention_items` prioritized urgent items and respected `workspacePath` plus `source` filters
- `get_capture` returned the full raw response and nested item list for a selected capture
- `update_item_status` changed one item to `done` and preserved a human note
- `checklist://attention` reflected the post-triage attention state
- dashboard query data (`getDashboardSnapshot`) still matched the triaged storage state for search and recent-capture surfacing

## Confirmed Breakpoints

### 1. Dogfooding without a real agent is awkward

To run realistic handoff validation, a custom MCP client script had to be written just to emit sample captures. The repo does not yet provide an operator-facing helper for replaying realistic handoff fixtures into local storage.

This is real workflow friction because validation and onboarding currently depend on ad hoc scripting instead of a repeatable repo path.

### 2. MCP read path is too narrow once a capture ID is lost

The MCP flow can read attention items and fetch a capture by `captureId`, but there is no MCP or shell-friendly way to list or search recent captures directly.

During dogfooding, `get_capture` remained usable only because the capture IDs were still in scope from the fresh write results. After a session gap, an operator or another tool would need the dashboard or direct storage access to rediscover the right capture.

## Follow-up Tasks

- [TASK-016](/Users/minseok/git/auto-checklist/docs/tasks/TASK-016-dogfooding-helper-for-realistic-handoffs.md): add a repeatable local dogfooding helper for realistic handoff captures
- [TASK-017](/Users/minseok/git/auto-checklist/docs/tasks/TASK-017-capture-lookup-read-path.md): add a capture lookup/read path beyond known `captureId` values

## Notes

- prioritize actual workflow friction over speculative cleanup
- this is a validation ticket, not a feature ticket

## Updates

- 2026-03-22: Post-backlog validation ticket created.
- 2026-03-22: Verified three realistic MCP handoff runs end to end against temp local storage.
- 2026-03-22: Split confirmed friction into follow-up tasks for dogfooding helpers and capture lookup.

# Ticket: v1 release readiness

- `Status`: done
- `Owner`: planning-agent
- `Priority`: P0
- `Created`: 2026-03-22
- `Related`: `docs/standards.md`, `docs/planning/mcp-contract-and-storage.md`

## Goal

Define and verify the minimum conditions for calling the local MCP service v1-ready.

## Why now

Finishing implementation tasks is not the same as being ready for daily use. The release bar needs to be explicit.

## Scope

- define the v1 readiness checklist
- verify critical user flows against that checklist
- identify any blocking gaps between implemented behavior and release expectations

## Checklist

### Pass

- `capture_handoff` stores full response text, summary, workspace path, and checklist items in local SQLite
- `list_attention_items`, `get_capture`, and `update_item_status` cover the human review loop end to end
- `list_recent_captures` covers capture rediscovery without a remembered `captureId`
- backup and export flows exist and respect `AUTO_CHECKLIST_HOME`
- dashboard search, sorting, and trace metadata are available for local triage and rediscovery
- the local product keeps data on disk and does not rely on hosted sync or background services
- representative Codex-style and Claude Code-style runtime tests completed end to end against the live local MCP server

### Follow-up

- `TASK-018`: run the final go-live checklist before treating the service as daily-driver ready

### Fail

- none

## Done When

- a clear v1 readiness checklist exists
- each checklist item is marked pass, fail, or follow-up
- blocking issues are separated from nice-to-have improvements

## Release Call

v1-ready.

The local product loop is now complete enough to call the service v1-ready. Real end-to-end runtime validation succeeded with both Codex-style and Claude Code-style workflows, and the operator loop now covers capture, rediscovery, readback, human triage, backup, export, and repeatable dogfooding. The remaining work is operational hardening rather than a missing core product capability. Use [TASK-018](/Users/minseok/git/auto-checklist/docs/tasks/TASK-018-v1-final-go-live-checklist.md) as the final go-live gate before treating it as a daily-driver tool.

## Notes

- optimize for operational confidence, not launch theater
- keep the checklist short and enforceable

## Updates

- 2026-03-22: Release-readiness ticket created for the post-implementation phase.
- 2026-03-22: Readiness checklist recorded; v1 release call remains blocked pending real workflow integration validation.
- 2026-03-22: Real Codex and Claude Code end-to-end MCP tests passed; release call moved to v1-ready.

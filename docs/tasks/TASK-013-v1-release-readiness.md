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
- backup and export flows exist and respect `AUTO_CHECKLIST_HOME`
- dashboard search, sorting, and trace metadata are available for local triage and rediscovery
- the local product keeps data on disk and does not rely on hosted sync or background services

### Follow-up

- `TASK-014`: validate real coding-agent workflows against the MCP tool contract
- `TASK-015`: turn repeated usage findings into the next backlog after v1

### Fail

- `v1-ready` release call now: not yet
- reason: the product has proven local workflow pieces, but the real agent integration path is still not validated enough to treat the release bar as closed

## Done When

- a clear v1 readiness checklist exists
- each checklist item is marked pass, fail, or follow-up
- blocking issues are separated from nice-to-have improvements

## Release Call

Not v1-ready yet.

The core local product loop is in place and the storage/backup/export paths are working, but the release bar still needs one more validation pass on real coding-agent workflows. The cleanest next gate is [TASK-014](/Users/minseok/git/auto-checklist/docs/tasks/TASK-014-real-workflow-integration-validation.md), followed by [TASK-015](/Users/minseok/git/auto-checklist/docs/tasks/TASK-015-post-v1-backlog-from-usage.md) once repeated usage is observed.

## Notes

- optimize for operational confidence, not launch theater
- keep the checklist short and enforceable

## Updates

- 2026-03-22: Release-readiness ticket created for the post-implementation phase.
- 2026-03-22: Readiness checklist recorded; v1 release call remains blocked pending real workflow integration validation.

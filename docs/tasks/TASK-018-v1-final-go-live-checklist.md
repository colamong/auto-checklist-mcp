# Ticket: v1 final go-live checklist

- `Status`: open
- `Owner`: planning-agent
- `Priority`: P0
- `Created`: 2026-03-22
- `Related`: `docs/tasks/TASK-013-v1-release-readiness.md`, `docs/planning/mcp-contract-and-storage.md`

## Goal

Run one short, explicit final checklist before treating the local MCP service as ready for everyday use.

## Why now

The core product is now v1-ready, but go-live confidence still depends on one disciplined pass over the exact operator behaviors that matter most.

## Scope

- verify the final operator flow with real or realistic captures
- confirm storage and cleanup habits are understood
- separate any last blocking issue from non-blocking polish

## Done When

- the final checklist is marked pass or follow-up item by item
- no blocking issue remains in the everyday local operator workflow
- any remaining non-blocking issue is captured as a new task instead of left implicit

## Final Checklist

- save at least one real or realistic handoff through the MCP write path
- rediscover the same capture with `list_recent_captures`
- read the full capture with `get_capture`
- triage one `needs_human` item through `update_item_status`
- confirm the dashboard reflects the updated triage state
- verify the active storage root with `pnpm storage:info`
- run either `pnpm storage:backup` or `pnpm storage:export`
- confirm test data is isolated from real operator data
- verify the operator understands how to remove temp test storage after validation

## Notes

- this is a release gate, not a feature ticket
- keep the checklist short enough that it actually gets used

## Updates

- 2026-03-22: Final go-live checklist created after the release call moved to v1-ready.

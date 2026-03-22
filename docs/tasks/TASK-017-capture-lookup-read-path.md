# Ticket: capture lookup read path

- `Status`: done
- `Owner`: coding-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `apps/mcp-server/src/index.ts`, `docs/tasks/TASK-012-end-to-end-dogfooding-and-issue-sweep.md`

## Goal

Let an operator or another local tool rediscover captures without already knowing a `captureId`.

## Why now

TASK-012 showed that `get_capture` works once a `captureId` is known, but the MCP read path is too narrow after a session gap because recent capture lookup and search are only available through the dashboard or direct storage access.

## Scope

- define a local read path for recent capture lookup or search
- keep the lookup shape aligned with the existing capture metadata and dashboard search model
- avoid exposing raw SQLite details

## Done When

- an operator can find the right capture again without relying on a remembered `captureId`
- the read path stays local-first and easy for another tool to consume
- the behavior is documented against the current MCP contract

## Notes

- keep this focused on read-path discoverability, not notification or sync
- prefer explicit filters or search over broad data dumps

## Updates

- 2026-03-22: Created from TASK-012 after end-to-end dogfooding exposed capture rediscovery friction.
- 2026-03-22: Added `list_recent_captures` and `checklist://captures/recent` so operators can rediscover captures without a remembered `captureId`.

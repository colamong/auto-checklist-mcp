# Ticket: backup and export flow

- `Status`: done
- `Owner`: coding-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `docs/planning/mcp-contract-and-storage.md`

## Goal

Provide a clear and usable path for backing up or exporting local capture data.

## Why now

The service stores meaningful handoff history locally. Without a backup/export path, operators can lose useful context or hesitate to trust the tool.

## Scope

- Define or implement a backup/export flow for the SQLite data
- Prefer a simple local-first approach over hosted sync
- Document where the exported or copied data comes from

## Done When

- A user can preserve local capture history without manually reverse engineering the app
- The flow respects `AUTO_CHECKLIST_HOME`
- The solution is simple enough to support and explain
- The documented path clearly points to `$AUTO_CHECKLIST_HOME/auto-checklist.db` or the `~/.auto-checklist/auto-checklist.db` default
- The documented operator path names `pnpm storage:info`, `pnpm storage:backup`, and `pnpm storage:export` as the recommended flow

## Notes

- The current CLI is the recommended path; manual copy and `sqlite3` dump remain explicit fallback options
- Do not introduce remote storage in this ticket

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.
- 2026-03-22: Documented the local SQLite backup path and portable export flow using the current `AUTO_CHECKLIST_HOME` layout.
- 2026-03-22: Updated documentation to prefer the current local CLI backup/export commands and keep manual fallback steps explicit.

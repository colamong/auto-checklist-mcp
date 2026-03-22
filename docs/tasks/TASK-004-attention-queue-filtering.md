# Ticket: attention queue filtering

- `Status`: open
- `Owner`: coding-agent
- `Priority`: P0
- `Created`: 2026-03-22
- `Related`: `apps/web/app/page.tsx`, `packages/checklist-core/src/server.ts`

## Goal

Add filtering controls so the local dashboard can narrow the attention queue by workspace, source, and status.

## Why now

The dashboard works for a small number of items, but it will become noisy once multiple workspaces and agent captures accumulate.

## Scope

- Add filter inputs or controls to the local web dashboard
- Support at least `workspacePath`, `source`, and active `status`
- Connect the filters to the existing storage-backed query path

## Done When

- A user can narrow the queue without editing the URL manually
- The filtered result reflects SQLite-backed data, not client-side mock data
- Empty states still make sense under active filters

## Notes

- Keep the default view centered on human-attention items
- Reuse the current attention query semantics unless the product plan changes

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.

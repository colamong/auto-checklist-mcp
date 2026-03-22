# Ticket: capture detail usability

- `Status`: open
- `Owner`: coding-agent
- `Priority`: P0
- `Created`: 2026-03-22
- `Related`: `apps/web/app/page.tsx`

## Goal

Improve the capture detail experience so users can review context and triage items faster.

## Why now

The raw response, summary, and item editing flow already exist, but the current detail view is still a first pass.

## Scope

- Tighten the capture detail layout and hierarchy
- Make raw response, summary, metadata, and triage controls easier to scan
- Reduce friction between reading context and updating item status or notes

## Done When

- A user can understand one capture without jumping around the screen
- Triage actions feel connected to the response that generated them
- The detail view remains usable on both desktop and mobile

## Notes

- Preserve the rule that `rawResponse` remains immutable
- Avoid redesigning the whole dashboard if local improvements are enough

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.

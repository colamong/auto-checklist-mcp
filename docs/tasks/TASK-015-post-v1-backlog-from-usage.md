# Ticket: post-v1 backlog from usage

- `Status`: done
- `Owner`: planning-agent
- `Priority`: P1
- `Created`: 2026-03-22
- `Related`: `docs/worklog.md`, `docs/tasks/README.md`, `docs/tasks/TASK-011-notification-strategy.md`, `docs/tasks/TASK-012-end-to-end-dogfooding-and-issue-sweep.md`, `docs/tasks/TASK-013-v1-release-readiness.md`, `docs/tasks/TASK-014-real-workflow-integration-validation.md`

## Goal

Turn real usage findings into a disciplined post-v1 backlog.

## Backlog

### Confirmed Bugs

- None confirmed. TASK-014 validated representative Codex-style and Claude Code-style payloads against the live server, and the observed failures were payload drift rather than a broken MCP contract.

### Operational Issues

1. P1: Add a capture lookup/read path beyond known `captureId` values. Follow-up task: [TASK-017](/Users/minseok/git/auto-checklist/docs/tasks/TASK-017-capture-lookup-read-path.md). Evidence: TASK-012 showed that `get_capture` works only while the `captureId` is still in scope; after a session gap, rediscovery falls back to the dashboard or direct storage access. Rationale: this is the highest-value remaining issue because it affects normal local operator use, not just validation convenience.

2. P1: Add a repeatable local dogfooding helper. Follow-up task: [TASK-016](/Users/minseok/git/auto-checklist/docs/tasks/TASK-016-dogfooding-helper-for-realistic-handoffs.md). Evidence: TASK-012 showed that realistic validation required a one-off MCP client script just to replay captures. Rationale: this is confirmed operational friction for onboarding and repeated validation, but it sits behind capture rediscovery because it does not block the core operator review loop once real data already exists.

### Product Enhancements

- None confirmed. TASK-014 did surface payload drift risks, but the required guidance refresh was already handled in [TASK-003](/Users/minseok/git/auto-checklist/docs/tasks/TASK-003-mcp-client-integration-example.md) rather than left as a new backlog item.

### Out Of Scope Or Low-Signal

- Notifications stay deferred unless the explicit promotion criteria from TASK-011 are met. Current evidence does not show repeated missed items under the dashboard loop.
- No MCP contract change is justified by the observed usage.
- No broad dashboard redesign is justified. TASK-013 already treated dashboard search, sorting, and trace metadata as part of the v1-ready bar.
- No hosted sync, daemon, or background notification behavior should be introduced. That would break the local-first, operator-controlled model already established in TASK-011.

## Why now

Once the service is usable, the next wave of work should come from observed pain and repeated behavior rather than guesswork.

## Scope

- review dogfooding and validation findings
- separate bugs, operational issues, and product enhancements
- prioritize the next backlog based on repeated real-world need

## Done When

- a new backlog exists that is explicitly grounded in usage
- low-signal ideas are separated from high-signal repeated issues
- the next implementation phase has a clear priority order

## Notes

- avoid reopening broad speculative planning
- prefer evidence from repeated usage over one-off preferences

## Updates

- 2026-03-22: Post-v1 backlog ticket created.
- 2026-03-22: Converted usage evidence into a ranked post-v1 backlog and marked the ticket done.

# auto-checklist

Local-first MCP tool for saving coding-agent handoffs so a human does not miss follow-up work.

## Purpose

`auto-checklist` stores one finished agent response as a single local capture:

- the full raw response text
- a short summary
- checklist items that still need human action
- follow-up items that can wait for later

The product is meant for workflows like Codex or Claude Code where the agent finishes a task, leaves loose ends, and the human needs a reliable local queue to review later.

## What It Includes

- `apps/mcp-server`
  - local MCP server for capture, lookup, and status updates
- `apps/web`
  - local review UI for triage, notes, filters, ordering, theme, and language preferences
- `packages/checklist-core`
  - shared storage, types, and SQLite-backed logic
- `scripts`
  - dogfooding, backup, export, and small repo helpers
- `docs`
  - planning, tasks, worklog, and operating notes

## Core Flow

1. An agent calls `capture_handoff`
2. The full response and checklist items are saved into local SQLite
3. The user opens the local dashboard
4. The user reviews the attention queue, updates status, and leaves notes
5. The user can rediscover old captures later through recent captures or MCP read tools

## Local Setup

1. `corepack enable`
2. `corepack prepare pnpm@latest --activate`
3. `pnpm install`
4. optionally set `AUTO_CHECKLIST_HOME=/custom/path`

Run the local MCP server:

```bash
pnpm dev:mcp
```

Run the local dashboard:

```bash
pnpm dev:web
```

Run both in parallel:

```bash
pnpm dev
```

## Local Storage

- default root: `~/.auto-checklist`
- override with: `AUTO_CHECKLIST_HOME=/custom/path`
- database path: `$AUTO_CHECKLIST_HOME/auto-checklist.db`
- storage engine: SQLite

Recommended practice:

- use a temp root for testing
- use a separate root for real daily usage
- keep `rawResponse` immutable
- only edit item `status` and `userNote`

## MCP Tools

- `capture_handoff`
  - store one agent response and its checklist items
- `list_recent_captures`
  - rediscover captures without already knowing `captureId`
- `list_attention_items`
  - read open human-action items
- `get_capture`
  - fetch the full stored capture
- `update_item_status`
  - update one item status and optional human note

## `capture_handoff` Payload

```json
{
  "source": "codex",
  "workspacePath": "/Users/minseok/git/auto-checklist",
  "summary": "Two follow-up items still need human review.",
  "rawResponse": "Full agent response text...",
  "capturedAt": "2026-03-22T12:00:00.000Z",
  "conversationId": "conv_123",
  "agentSessionId": "session_456",
  "items": [
    {
      "title": "Check environment variables before release",
      "details": "A human should verify the final production values.",
      "kind": "needs_human",
      "priority": "high"
    },
    {
      "title": "Refine dashboard copy later",
      "details": "This can wait for a follow-up iteration.",
      "kind": "follow_up",
      "priority": "medium"
    }
  ]
}
```

Required fields:

- `source`
- `workspacePath`
- `summary`
- `rawResponse`
- `items`

Each item must include:

- `title`
- `details`
- `kind`
- `priority`

Optional fields:

- `capturedAt`
- `conversationId`
- `agentSessionId`

Rules:

- `kind` must be `needs_human` or `follow_up`
- `items` must contain at least one item
- `workspacePath` acts as the project identifier
- `rawResponse` should be stored verbatim

## Dashboard Usage

The web UI is triage-first:

- top utility bar
  - search
  - status filter
  - advanced filters
  - theme/settings
- left queue
  - attention items that still need a human
  - queue order control in the queue header
- right detail
  - selected capture
  - quick status actions
  - note editing
  - raw response and trace metadata
- lower secondary section
  - recent captures

Preferences supported in the dashboard:

- theme
  - light
  - dark
  - system
- accent color
- font size
- language

Language behavior:

- default: browser language when supported
- fallback: English
- user override: saved locally in cookies

Supported languages:

- English
- Korean
- Japanese
- Simplified Chinese
- German
- French

## Dogfooding And Validation

See the built-in fixture descriptions:

```bash
pnpm dogfood:describe
```

Seed realistic local captures into a temp root:

```bash
AUTO_CHECKLIST_HOME=/tmp/auto-checklist-demo pnpm dogfood
```

Then validate with:

- `list_recent_captures`
- `list_attention_items`
- `get_capture`
- the local dashboard

## Backup And Export

Inspect the active storage root:

```bash
pnpm storage:info
```

Create a SQLite backup:

```bash
pnpm storage:backup
```

Create a JSON export:

```bash
pnpm storage:export
```

Outputs go under:

- `$AUTO_CHECKLIST_HOME/backups`
- `$AUTO_CHECKLIST_HOME/exports`

Both commands accept `--output <path>`.

## Test Data Cleanup

Prefer temp roots such as:

```bash
AUTO_CHECKLIST_HOME=/tmp/auto-checklist-live
```

After testing:

```bash
rm -rf /tmp/auto-checklist-live
```

If test data was written into the real default root, inspect and back up first:

```bash
pnpm storage:info
pnpm storage:backup
```

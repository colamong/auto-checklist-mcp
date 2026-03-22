# auto-checklist

Local-first MCP service template for capturing agent handoff items.

The clarified product direction is:

- coding agents leave structured checklist items for a human
- the system stores the full answer text, a short summary, and follow-up items together
- data stays on the user's machine by default
- a lightweight local UI can exist for review, but it is not the core product

## Workspace

- `apps/mcp-server`: local MCP server for capture and retrieval
- `apps/web`: optional local viewer for checklist review
- `packages/checklist-core`: shared types and checklist helpers
- `docs`: second brain for planning, ADRs, tickets, logs, and troubleshooting
- `scripts`: small repo automation

## Getting Started

1. `corepack enable`
2. `corepack prepare pnpm@latest --activate`
3. `pnpm install`
4. optionally set `AUTO_CHECKLIST_HOME=/custom/path`
5. `pnpm dev:mcp`
6. optionally `pnpm dev:web`

## MCP Tools

- `capture_handoff`: store one agent response plus follow-up items
- `list_attention_items`: read open items that still need human attention
- `get_capture`: read the full stored capture by id
- `update_item_status`: change an item status and save a human note

## Capture Payload

The copy-paste `capture_handoff` payload is:

```json
{
  "source": "codex",
  "workspacePath": "/Users/minseok/git/auto-checklist",
  "summary": "사람 확인이 필요한 후속 작업 2건",
  "rawResponse": "전체 답변 원문...",
  "capturedAt": "2026-03-22T12:00:00.000Z",
  "conversationId": "conv_123",
  "agentSessionId": "session_456",
  "items": [
    {
      "title": "환경 변수 확인",
      "details": "실제 배포 전에 사람이 직접 확인",
      "kind": "needs_human",
      "priority": "high"
    },
    {
      "title": "대시보드 문구 다듬기",
      "details": "다음 고도화 작업으로 미뤄도 된다",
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
- each item must include `title`, `details`, `kind`, and `priority`

Optional fields:

- `capturedAt`
- `conversationId`
- `agentSessionId`

Rules:

- `rawResponse` is the immutable full answer text
- `workspacePath` acts as the project/workspace identifier
- `items.kind` must be either `needs_human` or `follow_up`
- use at least one item per capture
- keep multiple follow-up items from the same finished answer in one capture
- create a new capture only when the agent has produced a different finished answer or a separate session handoff
- do not add extra payload fields

Common mistakes:

- omitting `workspacePath`
- using `needsHumanAction` instead of `kind`
- leaving out `priority`
- sending an empty `items` array
- rewriting `rawResponse` instead of storing it verbatim

## Local Storage

- default storage root: `~/.auto-checklist`
- override with `AUTO_CHECKLIST_HOME=/custom/path`
- current storage engine: SQLite
- database file: `$AUTO_CHECKLIST_HOME/auto-checklist.db`
- use separate paths for real data and test data

Operational guidance:

- keep `rawResponse` unchanged after capture
- edit only item status and `userNote`
- back up the SQLite file if the handoff history matters

## Backup And Export

Use the CLI first:

1. `pnpm storage:info` to inspect the real storage root and database path
2. `pnpm storage:backup` to create a local SQLite backup
3. `pnpm storage:export` to create a local JSON snapshot

The local source of truth is still the SQLite database file at:

`$AUTO_CHECKLIST_HOME/auto-checklist.db`

If `AUTO_CHECKLIST_HOME` is not set, the default location is:

`~/.auto-checklist/auto-checklist.db`

### Recommended CLI Flow

`pnpm storage:info` prints the active storage layout, including:

- `root`
- `databasePath`
- `backupDirectory`
- `exportDirectory`

`pnpm storage:backup` writes a `.sqlite` backup under:

`$AUTO_CHECKLIST_HOME/backups/auto-checklist-backup-<timestamp>.sqlite`

`pnpm storage:export` writes a JSON snapshot under:

`$AUTO_CHECKLIST_HOME/exports/auto-checklist-export-<timestamp>.json`

Both commands accept `--output <path>` if you want to place the result somewhere else.

### Export Format

`pnpm storage:export` writes a portable JSON bundle for archive or handoff to another tool.

Top-level fields:

- `schemaVersion`: current format version, starting at `1`
- `kind`: `auto-checklist.export`
- `exportedAt`
- `counts`
- `captures`

Each capture preserves:

- `id`
- `source`
- `workspacePath`
- `summary`
- `rawResponse`
- `capturedAt`
- `createdAt`
- optional `conversationId`
- optional `agentSessionId`
- nested `items`

Each item preserves:

- `id`
- `captureId`
- `title`
- `details`
- `kind`
- `status`
- `priority`
- `source`
- `userNote`
- `createdAt`
- `updatedAt`

The export file intentionally does not include `storageRoot`, `databasePath`, SQLite table names, or backup/export file paths.

### Fallback Manual Flow

If you need the raw database file itself, stop the local server and copy it to another local path.

```bash
export AUTO_CHECKLIST_HOME="${AUTO_CHECKLIST_HOME:-$HOME/.auto-checklist}"
mkdir -p "$HOME/Backups/auto-checklist"
cp "$AUTO_CHECKLIST_HOME/auto-checklist.db" \
  "$HOME/Backups/auto-checklist/auto-checklist-$(date +%Y-%m-%d-%H%M%S).db"
```

If you need a SQL dump instead of the CLI JSON export, use SQLite directly.

```bash
export AUTO_CHECKLIST_HOME="${AUTO_CHECKLIST_HOME:-$HOME/.auto-checklist}"
sqlite3 "$AUTO_CHECKLIST_HOME/auto-checklist.db" .dump \
  > "$HOME/Backups/auto-checklist/auto-checklist-$(date +%Y-%m-%d-%H%M%S).sql"
```

### Notes

- all paths respect `AUTO_CHECKLIST_HOME`
- neither the CLI flow nor the manual fallback uploads data anywhere
- if `sqlite3` is not installed, prefer `pnpm storage:export` or the backup flow

## Working Rules

- create or update a task file in `docs/tasks/` before substantial work
- update planning files when scope changes
- record architectural pivots in `docs/adr/`
- record repeatable failures in `docs/troubleshooting.md`
- commit in task-sized increments

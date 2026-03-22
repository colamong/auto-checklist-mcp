# MCP Contract and Storage

## Purpose

This note is the short operating contract for coding agents and human operators.

## Current MCP Contract

### Write path

Use `capture_handoff` when an agent finishes work and needs to preserve follow-up items for a human.

### Read path

Use:

- `list_recent_captures` to rediscover recent captures without a remembered `captureId`
- `list_attention_items` to read outstanding human-attention items
- `get_capture` to fetch the full raw response once the target capture is known

Required fields:

- `source`
- `workspacePath`
- `summary`
- `rawResponse`
- `items`

Optional fields:

- `capturedAt`
- `conversationId`
- `agentSessionId`

### Item rules

Each item must include:

- `title`
- `details`
- `kind`
- `priority`

`kind` values:

- `needs_human`: the user must verify, decide, or do something directly
- `follow_up`: later improvement, refactor, or product polish candidate

`priority` values:

- `low`
- `medium`
- `high`
- `critical`

## Example Payload

```json
{
  "source": "claude-code",
  "workspacePath": "/Users/minseok/git/auto-checklist",
  "summary": "직접 확인이 필요한 항목 1건과 후속 고도화 1건",
  "rawResponse": "전체 답변 원문...",
  "capturedAt": "2026-03-22T12:00:00.000Z",
  "conversationId": "conv_123",
  "agentSessionId": "session_456",
  "items": [
    {
      "title": "실제 저장 경로 확인",
      "details": "사용자가 AUTO_CHECKLIST_HOME 위치를 직접 검증해야 한다",
      "kind": "needs_human",
      "priority": "high"
    },
    {
      "title": "필터 UI 개선",
      "details": "workspace 기반 탐색이 더 쉬워지도록 다음 단계에서 다듬는다",
      "kind": "follow_up",
      "priority": "medium"
    }
  ]
}
```

## Common Mistakes

- omitting `workspacePath`
- omitting `priority` on an item
- using `needsHumanAction` instead of `kind`
- sending an empty `items` array
- adding extra fields not present in the current MCP schema
- rewriting `rawResponse` instead of preserving it verbatim

## When To Emit One Capture Versus Multiple

- use one capture for one finished agent answer in one workspace
- keep multiple checklist items from that same answer in the same `items` array
- emit a new capture only when the raw answer changed, a different agent session ended, or a later handoff needs its own immutable record

## Storage Rules

- default root is `~/.auto-checklist`
- `AUTO_CHECKLIST_HOME` overrides the default root
- current database file is `auto-checklist.db`
- storage is local-only and should not be treated as a hosted service

## Operator Rules

- treat `rawResponse` as immutable record data
- use `workspacePath` as the primary project/workspace label
- update `status` and `userNote` during triage instead of rewriting captured text
- separate production and test data with different `AUTO_CHECKLIST_HOME` values

## Export Share Format

Use a portable JSON bundle for archive and tool-to-tool handoff. It should be readable without SQLite knowledge and should not expose local storage internals.

### Shape

- top-level `schemaVersion`
- top-level `kind`: `auto-checklist.export`
- top-level `exportedAt`
- top-level `counts`
- top-level `captures[]`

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
- nested `items[]`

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

### Example

```json
{
  "schemaVersion": 1,
  "kind": "auto-checklist.export",
  "exportedAt": "2026-03-22T12:00:00.000Z",
  "counts": {
    "captures": 1,
    "items": 2
  },
  "captures": [
    {
      "id": "capture_001",
      "source": "claude-code",
      "workspacePath": "/Users/minseok/git/auto-checklist",
      "summary": "직접 확인이 필요한 항목 1건과 후속 고도화 1건",
      "rawResponse": "전체 답변 원문...",
      "capturedAt": "2026-03-22T12:00:00.000Z",
      "createdAt": "2026-03-22T12:00:01.000Z",
      "conversationId": "conv_123",
      "agentSessionId": "session_456",
      "items": [
        {
          "id": "item_001",
          "captureId": "capture_001",
          "title": "실제 저장 경로 확인",
          "details": "사용자가 AUTO_CHECKLIST_HOME 위치를 직접 검증해야 한다",
          "kind": "needs_human",
          "status": "open",
          "priority": "high",
          "source": "claude-code",
          "userNote": null,
          "createdAt": "2026-03-22T12:00:01.000Z",
          "updatedAt": "2026-03-22T12:00:01.000Z"
        },
        {
          "id": "item_002",
          "captureId": "capture_001",
          "title": "필터 UI 개선",
          "details": "workspace 기반 탐색이 더 쉬워지도록 다음 단계에서 다듬는다",
          "kind": "follow_up",
          "status": "open",
          "priority": "medium",
          "source": "claude-code",
          "userNote": null,
          "createdAt": "2026-03-22T12:00:01.000Z",
          "updatedAt": "2026-03-22T12:00:01.000Z"
        }
      ]
    }
  ]
}
```

### Excluded

- `storageRoot`
- `databasePath`
- backup/export file locations
- SQLite table names
- SQL row ordering or join details

## Backup and Debugging

- check `pnpm storage:info` first if you need the active storage layout
- backup source of truth: `$AUTO_CHECKLIST_HOME/auto-checklist.db`
- default backup source of truth when unset: `~/.auto-checklist/auto-checklist.db`
- recommended backup flow: `pnpm storage:backup`
- recommended export flow: `pnpm storage:export`
- both CLI commands accept `--output <path>` when the default backup or export directory is not what you want
- the backup command creates a local SQLite `.sqlite` copy; the export command writes a local JSON snapshot
- manual fallback backup: stop the local server and copy the SQLite file to another local path
- manual fallback export: use `sqlite3 "$AUTO_CHECKLIST_HOME/auto-checklist.db" .dump` to write a local SQL dump
- backup and export are local-only operations; they do not change the MCP contract or storage schema
- if data looks wrong, verify `AUTO_CHECKLIST_HOME` first before debugging the UI or the CLI output
- test runs should point at a temp directory, not the real operator database

## Test Data Cleanup

Recommended cleanup model:

- use a temp `AUTO_CHECKLIST_HOME` for validation runs whenever possible
- treat the default `~/.auto-checklist` path as real operator data once the service is in use

If a test run used a temp storage root such as `/tmp/auto-checklist-live`, remove the whole directory after you are done:

```bash
rm -rf /tmp/auto-checklist-live
```

If a test run accidentally wrote into the real default storage root:

1. inspect the active location with `pnpm storage:info`
2. create a backup first with `pnpm storage:backup`
3. either keep the capture as valid audit history, or remove it manually from SQLite only if you are certain it is disposable test data

Do not delete the real storage root casually once the service is carrying meaningful handoff history.

## Dogfooding Flow

Recommended local validation loop:

1. set a temp storage root with `AUTO_CHECKLIST_HOME`
2. run `pnpm dogfood:describe` to inspect the built-in realistic fixtures
3. run `pnpm dogfood` to seed repeatable local captures
4. use `list_recent_captures`, `list_attention_items`, `get_capture`, and the local dashboard to validate the review loop

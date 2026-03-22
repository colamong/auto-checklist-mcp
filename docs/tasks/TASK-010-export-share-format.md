# Ticket: export and share format

- `Status`: done
- `Owner`: coding-agent
- `Priority`: P2
- `Created`: 2026-03-22
- `Related`: `docs/planning/mcp-contract-and-storage.md`

## Goal

Define a stable format for exporting handoff data when it needs to move to another tool or archive.

## Why now

Backup and export solve local durability, but a portable format is needed before broader interoperability work can happen.

## Scope

- Choose one or more export formats such as JSON or Markdown
- Define what capture and item fields are preserved
- Keep the format easy for a human and another tool to consume

## Export Format

Use a portable JSON bundle, not a SQLite dump, for the share/export path.

Top-level fields:

- `schemaVersion`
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

Excluded from the share file:

- `storageRoot`
- `databasePath`
- SQLite table names
- backup/export file paths

Example:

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
        }
      ]
    }
  ]
}
```

## Done When

- Exported output preserves the useful context from a capture
- The format is stable enough to document for future integrations
- The format does not depend on internal-only implementation details

## Notes

- Prefer simple, durable formats
- Do not introduce hosted sync or collaboration in this ticket

## Updates

- 2026-03-22: Backlog ticket created from the current product plan.
- 2026-03-22: Portable JSON share format defined as a versioned capture bundle with nested items.
- 2026-03-22: Export implementation updated to emit the documented portable JSON bundle.

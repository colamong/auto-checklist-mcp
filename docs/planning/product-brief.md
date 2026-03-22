# Product Brief

## Problem

Coding agents often leave loose ends:

- a human needs to verify something later
- a follow-up improvement is suggested but not tracked
- the original answer contains important context that gets lost

The user repeatedly misses these handoff items, so the product must preserve them as first-class records.

## Product Shape

- local-first MCP service
- stores full answer text, short summary, and checklist items together
- optimized for agents such as Codex or Claude Code to write into
- optimized for a human to review later without re-reading every conversation

## Core Objects

- `captured response`: full agent answer plus summary and metadata
- `checklist item`: one follow-up item derived from the answer
- `source`: which agent left the handoff

## Initial Success Criteria

- an agent can save a handoff in one tool call
- stored data is durable in a local SQLite database
- a human can list open items later
- the original full response can always be traced back from a checklist item

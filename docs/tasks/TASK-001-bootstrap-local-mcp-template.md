# TASK-001: Bootstrap local MCP template

## Status

in_progress

## Context

We need a solid initial repository structure for a local-first MCP service that captures agent handoff items and stores full response context.

## Scope

- create repo skeleton
- set up docs second brain
- add MCP server scaffold
- keep optional lightweight web viewer

## Acceptance Criteria

- workspace structure matches local MCP-first scope
- planning and ADR files reflect the clarified product
- MCP server exposes capture and checklist retrieval primitives

## Notes

- original bootstrap assumption was file-based storage; this was later superseded by local SQLite storage
- revisit HTTP transport only after the local flow is working

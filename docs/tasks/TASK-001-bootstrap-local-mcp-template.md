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

- keep the current implementation minimal and file-based
- revisit HTTP transport only after the local flow is working

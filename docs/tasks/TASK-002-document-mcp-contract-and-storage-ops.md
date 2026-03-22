# TASK-002: Document MCP contract and storage operations

## Status

closed

## Context

The local MCP service is implemented, but the repo does not yet explain the agent payload contract or how local storage is managed. README and planning docs needed to be aligned with the current SQLite storage model and MCP tool contract.

## Scope

- document the `capture_handoff` payload contract
- document `AUTO_CHECKLIST_HOME` and SQLite storage behavior
- update README with MCP tool overview and usage examples
- align planning docs with the implemented storage model

## Acceptance Criteria

- README shows the current MCP tools and a valid capture payload example
- docs contain explicit local storage operating rules
- planning docs describe the current SQLite storage model
- terminology matches the implemented server and shared types

## Notes

- preserve the local-first product framing
- keep the guidance short enough for both a human operator and a coding agent

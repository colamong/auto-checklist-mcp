# ADR 0001: Local MCP-First Template

## Status

Accepted

## Context

The initial template investigation started from a production web SaaS baseline. The clarified product is not a hosted SaaS. It is a local-first MCP service for capturing human follow-up items left by coding agents.

## Decision

- keep a monorepo, but reduce the primary surface to `apps/mcp-server`
- keep `apps/web` only as an optional local viewer
- default to MCP `stdio` transport for local agent integration
- persist data as normal local files instead of a remote service or database

## Consequences

- the project stays easier to reason about during early validation
- local integrations with coding agents remain straightforward
- a future local UI can reuse shared domain types without forcing a hosted architecture


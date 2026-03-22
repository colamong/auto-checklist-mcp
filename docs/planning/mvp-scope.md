# MVP Scope

## In

- local MCP server over `stdio`
- file-based storage on the user's machine
- tools to capture, list, and update checklist items
- response archive with full raw text
- lightweight local viewer as an optional second surface

## Out For Now

- hosted sync
- multi-user collaboration
- remote auth
- complex workflow automation
- background extraction pipelines

## Notes

- `localhost` UI may become useful, but it should read from the same local source of truth.
- if HTTP transport is added later, it must stay loopback-only and not become an accidental internet service.


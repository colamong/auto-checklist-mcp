# Standards

This is the durable default. If a rule matters long term, put it here.

## Standards We Keep

- Prefer small PRs and small tickets.
- Prefer explicit names over clever abstractions.
- Prefer automation over tribal knowledge.
- Prefer links over duplicated explanations.
- Prefer local-first storage and auditable file formats.
- Keep the full agent response when a human follow-up item is captured.
- Default MCP transport to `stdio` for local agent integration.
- Keep Codex permission allowlists narrow and prefix-based.

## What Belongs Here

- Repo conventions
- Documentation conventions
- Operational checklists
- Code review expectations
- Release and incident hygiene
- Product assumptions that should stay true unless explicitly changed

## What Does Not

- Decisions in progress
- Temporary project-specific notes
- Ticket-level status updates

## Permission Defaults

Recommended `/permission` allowlists for this repo:

- `["pnpm", "install"]`
- `["pnpm", "--filter"]`
- `["pnpm", "dev"]`
- `["pnpm", "build"]`
- `["pnpm", "test"]`
- `["pnpm", "typecheck"]`

Optional if the user wants git write operations delegated:

- `["git", "status"]`
- `["git", "diff"]`
- `["git", "add"]`
- `["git", "commit"]`

Do not allow overly broad prefixes such as:

- `["node"]`
- `["python"]`
- `["rm"]`

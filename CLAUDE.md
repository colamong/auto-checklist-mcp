# auto-checklist

## Project

- Monorepo for a local-first MCP handoff checklist tool.
- Main apps:
  - `apps/mcp-server`: local MCP server
  - `apps/web`: local review dashboard
  - `packages/checklist-core`: shared storage and domain logic
- Package manager: `pnpm`
- Node: `>=22`

## Development Commands

```bash
pnpm dev
pnpm dev:mcp
pnpm dev:web
pnpm build
pnpm lint
pnpm check
pnpm typecheck
pnpm test
pnpm format
pnpm dogfood:describe
pnpm storage:info
pnpm mvp:new "MVP title"
```

## Storage

- Default storage root: `~/.auto-checklist`
- Override with: `AUTO_CHECKLIST_HOME=/custom/path`
- Use a temp root for tests and demos when possible.

## gstack

- Use gstack for structured planning, review, QA, and browser work in this repo.
- This project uses namespaced gstack commands. Prefer `/gstack-*` commands, not bare `/qa` or `/review`.
- Use `/gstack-browse` for all browser work. Never use `mcp__claude-in-chrome__*`.
- Shared gstack source lives at `.agents/skills/gstack`.
- Claude-facing skill links live at `.claude/skills/` and point to the shared repo-local install.

Available gstack skills in this repo:

- `/gstack-office-hours`
- `/gstack-plan-ceo-review`
- `/gstack-plan-eng-review`
- `/gstack-plan-design-review`
- `/gstack-design-consultation`
- `/gstack-design-shotgun`
- `/gstack-review`
- `/gstack-ship`
- `/gstack-land-and-deploy`
- `/gstack-canary`
- `/gstack-benchmark`
- `/gstack-browse`
- `/gstack-connect-chrome`
- `/gstack-qa`
- `/gstack-qa-only`
- `/gstack-design-review`
- `/gstack-setup-browser-cookies`
- `/gstack-setup-deploy`
- `/gstack-retro`
- `/gstack-investigate`
- `/gstack-document-release`
- `/gstack-codex`
- `/gstack-cso`
- `/gstack-autoplan`
- `/gstack-careful`
- `/gstack-freeze`
- `/gstack-guard`
- `/gstack-unfreeze`
- `/gstack-upgrade`

## gstack Usage Guidance

- For a fresh MVP experiment, run `pnpm mvp:new "Title"` first, then tighten the generated `docs/mvps/.../spec.md` with `/gstack-office-hours`.
- Start product or feature framing with `/gstack-office-hours`.
- Review scope and product direction with `/gstack-plan-ceo-review`.
- Lock architecture and edge cases with `/gstack-plan-eng-review`.
- Run `/gstack-review` on code changes before shipping.
- Use `/gstack-qa` against a local or staging URL when UI behavior needs verification.
- Use `/gstack-qa-only` when you want findings without code changes.
- Use `/gstack-ship` after checks pass and the branch is ready for PR flow.
- Use `/gstack-investigate` before attempting repeated bug fixes without a clear root cause.
- Use `/gstack-codex` when you want a second model's review or challenge pass.

## Notes

- If gstack links look broken in Claude, verify `.claude/skills/gstack` points to `.agents/skills/gstack`.
- If Codex gstack assets need regeneration, run `cd .agents/skills/gstack && export PATH="$HOME/.bun/bin:$PATH" && ./setup --host codex --prefix`.

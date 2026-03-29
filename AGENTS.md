# auto-checklist agent guide

## Project

- Monorepo for a local-first MCP handoff checklist tool.
- Main apps:
  - `apps/mcp-server`: local MCP server
  - `apps/web`: local review dashboard
  - `packages/checklist-core`: shared storage and domain logic
- Package manager: `pnpm`
- Node: `>=22`

## Commands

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
- Prefer temp roots for tests, demos, and destructive validation.

## gstack Install

- Shared repo-local gstack source: `.agents/skills/gstack`
- Claude-facing links: `.claude/skills/`
- This repo uses namespaced gstack commands. Prefer `/gstack-*` commands.
- For browser work, use `/gstack-browse`. Never use `mcp__claude-in-chrome__*`.

## Auto Use Rules

Use gstack proactively when the task matches one of these situations.

- New project idea, MVP experiment, or "let's try shipping this in 1-2 weeks":
  first run `pnpm mvp:new "<title>"`, then use `/gstack-office-hours`
- New feature idea, vague product request, or scope discussion:
  use `/gstack-office-hours`
- Product direction, prioritization, or reshape-the-feature discussion:
  use `/gstack-plan-ceo-review`
- Architecture, edge cases, data flow, failure modes, or test-plan discussion:
  use `/gstack-plan-eng-review`
- UI/UX direction or design quality critique before implementation:
  use `/gstack-plan-design-review`
- Code review, bug hunt on a diff, regression risk scan:
  use `/gstack-review`
- Bug with unclear cause, repeated failed fixes, or need for root-cause tracing:
  use `/gstack-investigate`
- Real browser verification, local/staging QA, repro steps, screenshots, or flow testing:
  use `/gstack-qa`
- Browser verification needed but report-only is safer than auto-fixing:
  use `/gstack-qa-only`
- Need a direct browser tool for navigation, clicking, forms, screenshots, or inspection:
  use `/gstack-browse`
- Release prep, final checks, PR prep, merge/deploy flow:
  use `/gstack-ship`
- Post-merge deploy verification:
  use `/gstack-land-and-deploy`
- Security review or threat-model style audit:
  use `/gstack-cso`
- Performance regression or benchmarking request:
  use `/gstack-benchmark`
- Want a second model opinion, adversarial review, or cross-model challenge:
  use `/gstack-codex`
- Need docs updated after code changes:
  use `/gstack-document-release`
- Need a retrospective or summary of what changed across a sprint:
  use `/gstack-retro`

## Agent Behavior

- For new MVPs, scaffold the lightweight launch packet first instead of creating a heavy planning tree.
- Default to `docs/mvps/<date>-<slug>/spec.md` plus one generated task, not a full spec-kit workflow, unless the user asks for heavier planning.
- If the user request clearly matches an Auto Use Rule, prefer the matching gstack workflow over ad-hoc execution.
- If multiple rules match, prefer the narrowest skill that directly fits the request.
- If the task is risky or expensive to execute automatically, propose the matching gstack skill first instead of forcing it.
- For browser QA on local apps, infer likely local URLs from the repo and running services before asking.
- For implementation tasks, gstack should support the workflow, not block shipping simple code changes.

## Notes

- If Claude gstack links break, verify `.claude/skills/gstack` points to `.agents/skills/gstack`.
- If Codex gstack assets need regeneration, run:
  `cd .agents/skills/gstack && export PATH="$HOME/.bun/bin:$PATH" && ./setup --host codex --prefix`

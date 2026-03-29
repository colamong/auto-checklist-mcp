# AI project briefing board

## Snapshot

- Status: cycle-1 building
- Window: 1-2 weeks
- Owner: solo founder
- Launch channel: linkedin
- Target outcome: prove that AI project state can be explained to non-developers without extra narration

## User

- Primary user: a solo founder or builder using AI coding agents to move faster than their communication layer can keep up
- Secondary user: one non-technical reviewer, collaborator, advisor, or PM who needs to understand status in under five minutes
- Job to be done: turn scattered project artifacts into one believable status view before a review, demo, or async update

## Problem

- AI agents produce lots of useful output, but the current project state is spread across handoffs, task docs, specs, and notes.
- During briefings or async updates, non-developers cannot quickly tell what changed, what is blocked, or where human judgment is required.
- Builders also lose track of important decisions because the project memory exists, but it is not summarized into a clear operating view.

## Status Quo

- The builder manually explains status in meetings, Slack, DMs, or Looms.
- Non-technical reviewers skim raw docs, then still ask basic questions like "so where are we now?" or "what do you need from me?"
- Existing project memory is useful for storage, but weak as a live briefing layer.

## Desperate Specificity

- The sharpest first use case is a solo builder preparing for a weekly review, founder sync, or demo walkthrough.
- The board should be good enough that someone who did not read the raw handoff can still answer:
  - what stage the project is in
  - what is blocked
  - what decision is needed from a human
  - what should happen next this week

## Hypothesis

- If we turn AI project artifacts into a clear briefing board, people will immediately understand the value during status updates and review meetings.
- If the board reliably surfaces stage, blockers, human decisions, and next actions from real project artifacts, it is worth expanding.

## Why This Might Matter Now

- AI coding output is growing faster than human visibility.
- The bottleneck is shifting from "can the agent do work?" to "can humans trust and track the work?"
- If that shift is real, a briefing layer becomes a natural next product.

## Narrowest Promise

- Read this repo's existing lightweight workflow artifacts and produce one meeting-friendly board that answers:
  - Where are we now?
  - What is blocked?
  - What needs a human decision?
  - What should happen next?

## Narrowest Wedge

- One project
- One board
- One meeting-friendly view
- One lightweight workflow
- No external integrations
- No framework adapters
- No new capture format
- No separate PM workflow

## Scope Reduction Decision

- Build the smallest useful thing: one derived status board for this repo only.
- Use only existing project artifacts plus the current MVP packet.
- Prefer explicit signals over clever inference.
- The product does not need to be "smart" in cycle 1. It needs to be believable.

## Must Ship

- A derived `Current Stage` view based on real project artifacts
- A `Needs Human` list based on explicit human-action signals
- A `Next Actions` section that tells the builder what to do now
- A short `Briefing Summary` suitable for a quick sync or screen share
- A demo path using existing local data, seeded data, or both

## Nice To Have If Cheap

- A small `Blockers` section, only if the data supports it cleanly
- Lightweight evidence links back to source artifacts

## Explicitly Not In Scope

- Spec Kit, BMAD, or Task Master adapters
- Jira, Linear, or project management replacement workflows
- Forecasting, burndown charts, or roadmap planning
- Automatic prioritization beyond simple derived summaries
- Multi-project portfolio management
- Complex collaboration or permissions
- Anything that turns this into a generic PM platform

## What We Are Actually Selling

- Not a project management suite
- Not a universal workflow parser
- A status layer for AI-driven work that is easier to show than to explain

## Success Signal

- At least one non-technical viewer can look at the board and accurately explain the project's stage, blockers, and required human decisions without reading raw docs first.
- The board becomes useful enough that it can be shown in a real project review or meeting.
- The builder prefers showing the board over narrating from raw docs.

## Kill Signal

- If the board mostly duplicates what is already obvious from the existing task list and handoff views, or still requires a technical narrator to explain everything, this direction should be cut or reframed.
- If the clearest use case is still "just read the docs yourself," this is not a product.

## Open Questions

- Can `Current Stage` be derived cleanly enough from the existing docs plus capture signals without inventing a new authoring workflow?
- Is a compact single-page board clearer than a lane-based view for the first demo?

## Build Notes

- Local URL: likely `http://localhost:3000`
- Data source:
  - stored captures from the existing SQLite-backed workflow
  - `docs/mvps/2026-03-29-ai-project-briefing-board/spec.md`
  - `docs/tasks/TASK-*`
- Fastest path to a usable demo:
  - derive a small internal state model
  - map existing data into `Current Stage`, `Needs Human`, `Next Actions`, `Briefing Summary`
  - add `Blockers` only if there is a clean source of truth
  - render one clear single-page dashboard view

## Cycle 1 State Model

- `currentStage`
- `summary`
- `needsHuman[]`
- `nextActions[]`
- `blockers[]`
- `evidence[]`
- `updatedAt`

## Cycle 1 Source Rules

- `Current Stage`
  - derive from the current MVP packet status, task status, and recent implementation state
- `Needs Human`
  - derive first from explicit `needs_human` checklist items and clearly stated decision points in the MVP spec
- `Next Actions`
  - derive from the active task and immediate launch steps
- `Blockers`
  - show only explicit blockers, do not invent them from weak signals
- `Briefing Summary`
  - generate from the same underlying state, not from raw freeform narration

## Narrow Implementation Plan

### Architecture

- Keep the existing storage and dashboard stack.
- Add one new derived snapshot function in `packages/checklist-core/src/server.ts`.
- Extend shared types in `packages/checklist-core/src/index.ts`.
- Render the new board in `apps/web/app/page.tsx` above or near the current queue summary.
- Do not add a new database table, route, or background job in cycle 1.

### Data Flow

1. Read existing captures and active checklist items from the current SQLite-backed storage.
2. Read the current MVP spec and active task document from `docs/`.
3. Derive one small `briefing` object.
4. Render that object as a single-page dashboard section.
5. Link each section back to evidence so the summary feels trustworthy.

### Proposed Derived Shape

- `stage`
- `summary`
- `needsHuman`
- `nextActions`
- `blockers`
- `evidence`
- `updatedAt`

### Stage Derivation Rules

- `Shaping`
  - active MVP spec exists and implementation evidence is weak
- `Building`
  - an active task exists and unresolved work is the dominant signal
- `Blocked`
  - at least one explicit blocked item exists
- `Review`
  - implementation is present and review language appears in recent activity
- `QA`
  - QA activity is clearly the current focus
- `Ready To Share`
  - launch prep is active and no major open blocker is present

### Needs Human Rules

- Start with active `needs_human` items from stored captures.
- Add clearly stated human decisions from the current MVP spec only if they are explicit.
- Do not infer hidden decisions from vague prose.

### Next Actions Rules

- Pull from the active task's scope and acceptance criteria.
- Prefer imperative, short actions.
- Keep the list small, ideally 3 to 5 items.

### Blocker Rules

- Only show blockers when an item is explicitly blocked or a document states a clear blocker.
- If blocker evidence is weak, show no blockers rather than fake certainty.

### UI Shape

- One compact board section near the top of the dashboard.
- Layout:
  - top row: current stage, updated time, short summary
  - second row: needs human, next actions, blockers
  - bottom row: evidence links
- Optimize for a screen share, not dense admin tooling.

### Phase Order

1. add shared `briefing` types
2. add derived `getBriefingSnapshot` server function
3. read current MVP spec and active task file
4. derive `stage`, `needsHuman`, `nextActions`, optional `blockers`
5. render a first-pass board in the existing web app
6. verify the board against seeded or real local data

### Test Focus

- derived stage changes predictably from explicit signals
- no blocker is shown from weak evidence
- needs-human items map cleanly from stored captures
- the board renders safely when docs or captures are missing

### Main Risk

- Over-inference. If the board invents certainty from weak text signals, trust dies immediately.

### Engineering Principle

- Be conservative in what you claim.
- Missing data is better than fake confidence.

## Stage Heuristics For Cycle 1

- `Shaping`: spec exists but implementation has not clearly started
- `Building`: implementation tasks are active and unresolved
- `Blocked`: there is at least one high-signal blocker preventing progress
- `Review`: implementation is present and the focus is validation or bug review
- `QA`: browser verification or acceptance checking is underway
- `Ready To Share`: core flow works and launch prep is the main remaining work

## Human-In-The-Loop Moments

- choosing whether this direction is worth continuing
- deciding which blocker matters right now
- deciding whether a requirement is in scope or out of scope
- deciding whether the current state is good enough to share publicly

## Cycle 1 Acceptance

- One board can be generated from this repo's real artifacts
- The board shows believable stage, needs-human items, and next actions
- The board shows blockers only when there is strong evidence
- The board includes enough evidence that a viewer can trust the summary
- The result is clear enough for a quick meeting walkthrough

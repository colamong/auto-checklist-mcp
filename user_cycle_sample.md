# User Cycle Sample

## Goal

This is the best-practice first cycle for the new product direction:

- replace the current project direction
- build a better MVP
- keep the first cycle narrow
- use AI agents heavily
- keep human decision points visible

The product idea for cycle 1 is:

> Read AI development artifacts and visualize the current project state so non-developers can understand what is happening, what is blocked, what needs human input, and what should happen next.

## Best-Practice Framing

Do not pitch it like this:

> I want to support Spec Kit, BMAD, Task Master, and visualize all of them.

That is too broad for cycle 1.

Say it like this instead:

> I want to build a lightweight project briefing board for AI-driven development. It should read handoffs, MVP specs, and task docs, then show current stage, blockers, human decisions needed, and next actions in a way that non-developers can understand quickly.

Even tighter:

> The first MVP should only support this repo's lightweight workflow, not every framework. I want to prove that a briefing board is useful before adding adapters for Spec Kit, BMAD, or Task Master.

## Best-Practice Scope For Cycle 1

Keep the first cycle focused on these outcomes:

- show the current stage
- show blockers
- show decisions that require a human
- show next actions
- show a short meeting-friendly summary

Do not include these yet:

- universal framework support
- Jira or Linear replacement
- full roadmap planning
- timeline forecasting
- automatic prioritization
- advanced analytics

## What To Say First

Use this exact sequence.

### 1. Start The MVP Packet

Run:

```bash
pnpm mvp:new "AI project briefing board"
```

Then say:

```text
This replaces the current project direction.
Use the lightweight MVP flow, not a heavy spec process.
The product is a project briefing board for AI-driven development.
It should help non-developers understand current status, blockers, human decisions needed, and next actions.
Keep the first cycle narrow and practical.
Update the generated spec directly.
```

## Shape The Idea

### 2. Problem Shaping Prompt

Use:

```text
/gstack-office-hours
Read the generated docs/mvps/.../spec.md and rewrite it for a 1-2 week MVP.
Push back hard on the user, problem, promise, and success signal.
Do not let the scope expand into a general PM platform.
Update the file directly.
```

### 3. Scope Cutting Prompt

Use:

```text
/gstack-plan-ceo-review
Read docs/mvps/.../spec.md and cut scope until it fits a solo 1-2 week build.
The first cycle should only support this repo's lightweight workflow.
Do not add support for Spec Kit, BMAD, or Task Master yet.
Keep only the smallest feature set that proves the value of a project briefing board.
Update the file directly.
```

### 4. Optional Engineering Review Prompt

Use this only if the data model or parsing logic starts getting messy:

```text
/gstack-plan-eng-review
Read docs/mvps/.../spec.md and define the narrowest implementation plan.
Focus on the minimum data model, parsing approach, and UI shape needed for cycle 1.
Keep adapters and integrations optional unless absolutely required.
Update the spec or create a concise implementation plan.
```

## Build Phase

### 5. Build Prompt

Use:

```text
Implement the MVP described in docs/mvps/.../spec.md.
Keep scope tight.
Do not add framework adapters beyond this repo's current lightweight workflow.
Prioritize these views:
1. current stage
2. blockers
3. needs human
4. next actions
5. briefing summary
Update the matching TASK file as progress becomes clear.
```

### 6. If The Build Starts Drifting

Use:

```text
Stop expanding scope.
Re-read docs/mvps/.../spec.md and continue with the narrowest version that can be shown this week.
```

### 7. If The Logic Gets Confusing

Use:

```text
/gstack-investigate
Investigate the current parsing and state-model confusion before making more implementation changes.
Find the simplest stable shape for current stage, blockers, needs human, and next actions.
```

## Review And QA

### 8. Code Review Prompt

Use:

```text
/gstack-review
Review the current branch for correctness, regression risk, missing edge cases, and missing tests.
Focus on whether the briefing board can misrepresent project state or hide human decision points.
```

### 9. QA Prompt

Use:

```text
/gstack-qa http://localhost:3000
Test the core flow for the briefing board.
Verify that a non-developer could understand the current stage, blockers, needs-human items, and next actions.
Fix obvious issues and re-verify.
```

If you only want findings:

```text
/gstack-qa-only http://localhost:3000
Test whether the briefing board clearly communicates project status to a non-technical viewer.
Report issues without changing code.
```

## Meeting And Briefing Use

### 10. Pre-Meeting Summary Prompt

Use:

```text
Read the current project state and write a short meeting briefing.
The output should cover:
- what changed
- current stage
- blockers
- human decisions needed
- next actions
Keep it short enough to present in a quick sync.
```

### 11. PM-Or-Founder Check Prompt

Use:

```text
Act as a non-technical PM reviewing this board.
What would still be confusing?
What would make status, blockers, and decisions clearer in one glance?
```

## Human-In-The-Loop Rules

These are the situations where human input should be explicit in cycle 1:

- changing the product direction
- deciding whether the MVP should continue or be archived
- choosing which blockers matter now
- deciding which requested features stay out of scope
- deciding what gets shown in a meeting summary

The app should make these visible, not hide them behind agent output.

## What Success Looks Like

Cycle 1 is successful if:

- the board can read current lightweight project artifacts
- it shows a believable current stage
- it surfaces at least one clear human decision
- it makes blockers and next actions easy to understand
- you can use it in a quick review or briefing without extra explanation

## What To Avoid

Avoid prompts like:

> Make this a full operating system for all AI development workflows.

Better:

> Make this useful for one real workflow first. We can generalize later.

Avoid prompts like:

> Support Spec Kit, BMAD, Task Master, and custom docs from day one.

Better:

> Design the internal state model so adapters can be added later, but only implement the current lightweight workflow in cycle 1.

## Recommended Full First-Cycle Script

If you want one compact script to follow, use this order:

1. `pnpm mvp:new "AI project briefing board"`
2. `/gstack-office-hours` on the generated `spec.md`
3. `/gstack-plan-ceo-review` on the same `spec.md`
4. optional `/gstack-plan-eng-review` if implementation shape is unclear
5. direct implementation prompt
6. `/gstack-review`
7. `/gstack-qa http://localhost:3000`
8. launch or internal demo
9. record reactions in `notes.md`

## Final Best-Practice Prompt

If you want the single best starting prompt, use this:

```text
Start a new MVP for "AI project briefing board" using the lightweight MVP flow.
This replaces the current project direction.
The product should read AI development artifacts from this repo and visualize current stage, blockers, human decisions needed, and next actions in a way that non-developers can understand quickly.
Keep the first cycle narrow.
Do not build a generic PM platform.
Do not add Spec Kit, BMAD, or Task Master adapters yet.
Update the generated spec directly, then guide the build toward the smallest useful demo we can show this week.
```

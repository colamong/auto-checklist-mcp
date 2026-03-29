# USER GUIDE

## Purpose

This repo now supports a lightweight solo-founder workflow for fast, vibe-coded MVPs.

It is optimized for this pattern:

- one person
- limited time
- 1-2 week MVP cycles
- weak upfront certainty about the market
- ship fast, test demand, then either improve or archive

## What Is Automated

Use one command to scaffold a lightweight MVP packet:

```bash
pnpm mvp:new "Your MVP title"
```

This creates:

- `docs/mvps/<date>-<slug>/spec.md`
- `docs/mvps/<date>-<slug>/launch.md`
- `docs/mvps/<date>-<slug>/notes.md`
- `docs/tasks/TASK-xxx-build-<slug>-mvp.md`

This is intentionally thinner than full Spec Kit. It gives you just enough structure to avoid random wandering without forcing a heavy process.

## Default Workflow

### 1. Start A New MVP

Run:

```bash
pnpm mvp:new "AI landing page teardown"
```

Then open the generated `spec.md`.

### 2. Tighten The Idea

In Codex or Claude, use a prompt like:

```text
Read docs/mvps/<date>-<slug>/spec.md and tighten it for a 1-2 week MVP.
Use gstack. Push back on the problem, target user, promise, and success signal.
Update the file directly.
```

If you want to be explicit about the skill:

```text
/gstack-office-hours
Read docs/mvps/<date>-<slug>/spec.md, sharpen the problem and target user, and rewrite the file for a narrow MVP.
```

### 3. Cut Scope Hard

Use:

```text
/gstack-plan-ceo-review
Read docs/mvps/<date>-<slug>/spec.md and cut scope until it clearly fits a 1-2 week solo build.
Keep only the smallest promise worth testing.
```

### 4. Build

Use a direct build prompt:

```text
Implement the MVP described in docs/mvps/<date>-<slug>/spec.md.
Keep scope tight. Do not add extras.
Update docs/tasks/TASK-xxx-build-<slug>-mvp.md as you make meaningful progress.
```

If you hit a messy bug or keep guessing:

```text
/gstack-investigate
Investigate the root cause before changing more code.
```

### 5. Review Before Sharing

Use:

```text
/gstack-review
Review the current branch for production bugs, edge cases, regressions, and missing tests.
```

### 6. QA In A Real Browser

If the app is running locally:

```text
/gstack-qa http://localhost:3000
Test the primary user flow, fix obvious issues, and re-verify.
```

If you only want findings:

```text
/gstack-qa-only http://localhost:3000
Test the primary user flow and report bugs without changing code.
```

### 7. Prepare Launch Copy

Use:

```text
Read docs/mvps/<date>-<slug>/launch.md and turn it into a clean LinkedIn launch post.
Keep it short, concrete, and honest.
```

### 8. Log Market Signal

After posting or sharing:

- add reactions to `notes.md`
- record user quotes
- decide: continue, pause, or archive

## Best Commands To Use

For this workflow, these are the commands that matter most:

- `pnpm mvp:new "Title"`
- `/gstack-office-hours`
- `/gstack-plan-ceo-review`
- `/gstack-investigate`
- `/gstack-review`
- `/gstack-qa`
- `/gstack-qa-only`
- `/gstack-ship`

## Recommended Prompt Shortcuts

These are good plain-English prompts if you do not want to think about process.

### Start A New MVP

```text
Start a new MVP for "<idea>". Use the lightweight MVP flow, not a heavy spec process.
```

### Shape The MVP

```text
Make this MVP smaller, sharper, and more testable in the market.
```

### Build Fast

```text
Build the narrowest version that can be shared this week.
```

### Pre-Launch Check

```text
Review and QA this before I share the link publicly.
```

### Post-Launch Decision

```text
Read the notes for this MVP and tell me whether to double down, refine, or archive.
```

## When To Use Full Spec Kit Instead

Use a heavier workflow only if:

- the app has complex auth or billing
- the data model is non-trivial
- multiple integrations must be right on day one
- you already know the idea has traction
- you expect more than 1-2 weeks of build time

If none of those are true, stay with the lightweight MVP flow.

## Mental Model

Use this setup to answer only three questions:

1. Is the problem real?
2. Can I ship a small version fast?
3. Did anyone care enough to react?

Everything else is secondary.

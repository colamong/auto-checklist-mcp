# Demo Walkthrough: AI project briefing board

## Goal

- Show one believable blocked project state in under 2 minutes.
- Let a non-technical reviewer answer:
  - what stage the project is in
  - what is currently blocked
  - what decision is needed
  - what happens next

## Demo Setup

1. Seed the demo state into a clean local storage root.

```bash
AUTO_CHECKLIST_HOME=/tmp/auto-checklist-briefing-demo pnpm dogfood:briefing
```

2. Start the web app against that storage root.

```bash
AUTO_CHECKLIST_HOME=/tmp/auto-checklist-briefing-demo pnpm dev:web
```

3. Open `http://localhost:3000`

## Recommended Demo State

- Use the blocked state.
- It is better than the building state because the value is obvious:
  - one clear blocker
  - one clear human decision
  - one clear next step

## Two-Minute Talk Track

### 1. Set the context

Say:

`This board turns agent output and task docs into one project update that a non-developer can follow quickly.`

### 2. Read the summary line once

Point to the summary card and say:

`At a glance, the project is blocked, we know the main blocker, we know the next decision, and we know the next step.`

### 3. Walk the three spotlight cards

Read left to right:

- `What is blocked`
- `Decision to make`
- `What happens next`

Say:

`If a reviewer only reads these three cards, they should still understand the situation.`

### 4. Show trust, not magic

Scroll to `Source notes` and say:

`This is not guessing from thin air. The board shows which task and spec it used, plus the latest captured notes.`

### 5. Show operator depth only if asked

If someone asks where the details come from:

- show the attention queue
- open the selected captured response
- show the raw response

Do not start here. This is backup evidence, not the headline demo.

## Wording Guardrails

- Say `decision` instead of `needs human`
- Say `next step` instead of `next action`
- Say `source notes` instead of `evidence`
- Say `what is blocked` instead of `blockers` when speaking

## What To Watch For

- Can the reviewer repeat the stage in their own words?
- Can they identify the blocker without help?
- Do they understand that one decision is needed from a human?
- Do they understand the next step without reading the lower queue?

## If The Demo Feels Confusing

- Shorten the first next-step title
- Replace internal terms in captured titles
- Remove one spotlight card only if it is empty or repetitive
- Keep the board conservative, do not add more inference

## Success Signal

- Someone can summarize the board back to you in one sentence.
- They do not ask `so what do you need from me?` after seeing the top section.

## After The Demo

- Use [`24h-checklist.md`](/Users/minseok/git/auto-checklist/docs/mvps/2026-03-29-ai-project-briefing-board/24h-checklist.md) for a cold re-read the next day.

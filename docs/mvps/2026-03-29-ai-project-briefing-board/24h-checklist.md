# 24h Checklist

## Goal

- Look at the board like you did not build it.
- Check whether the top section explains the project without extra narration.

## Open The Board

1. Seed the demo data.

```bash
AUTO_CHECKLIST_HOME=/tmp/auto-checklist-briefing-demo pnpm dogfood:briefing
```

2. Start the web app with the same storage root.

```bash
AUTO_CHECKLIST_HOME=/tmp/auto-checklist-briefing-demo pnpm dev:web
```

3. Open `http://localhost:3000`

## Before You Start

- Wait at least 24 hours.
- Open the board in a fresh tab.
- Do not read the spec, task, or notes first.

## 90-Second Check

1. Look only at the top briefing section for 15 seconds.
2. Look away from the screen.
3. Write down these four answers from memory:
   - What stage is the project in?
   - What is blocked?
   - What decision is needed?
   - What happens next?
4. Look back at the board and compare.

## Pass Conditions

- You can answer all four questions without scrolling.
- The answers are close to what the board actually says.
- You do not need to translate jargon in your head.
- The board feels like a project update, not an internal tool.

## Fail Signals

- You think, `wait, what does this label mean?`
- You need the lower queue or raw note to understand the top section.
- The screen feels half Korean, half internal tooling English.
- You know the right answer only because you remember building it.

## What To Mark Down

- Any label that feels like internal team language
- Any sentence that sounds like a system log instead of a project update
- Any place where you want to explain the screen out loud
- Any repeated information between the top summary and spotlight cards

## What To Ignore

- Minor spacing opinions
- Color tweaks that do not affect understanding
- Ideas for future features

## Decision Rule

- If the top section still needs narration, fix wording first.
- If the wording is clear but trust feels weak, improve source notes and evidence language.
- If the top section is clear, move on to a real external walkthrough.

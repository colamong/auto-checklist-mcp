import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)

let dryRun = false
let channel = 'linkedin'
const titleParts = []

for (let index = 0; index < args.length; index += 1) {
  const arg = args[index]

  if (arg === '--dry-run') {
    dryRun = true
    continue
  }

  if (arg === '--channel') {
    channel = args[index + 1]?.trim() || channel
    index += 1
    continue
  }

  if (arg.startsWith('--channel=')) {
    channel = arg.slice('--channel='.length).trim() || channel
    continue
  }

  titleParts.push(arg)
}

const title = titleParts.join(' ').trim()

if (!title) {
  console.error('Usage: pnpm mvp:new "MVP title" [--channel linkedin] [--dry-run]')
  process.exit(1)
}

const rootDir = process.cwd()
const docsDir = path.join(rootDir, 'docs')
const mvpsDir = path.join(docsDir, 'mvps')
const tasksDir = path.join(docsDir, 'tasks')
const today = new Date().toISOString().slice(0, 10)

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 48) || 'untitled'

const baseDirName = `${today}-${slug}`
let mvpDir = path.join(mvpsDir, baseDirName)
let suffix = 2

while (fs.existsSync(mvpDir)) {
  mvpDir = path.join(mvpsDir, `${baseDirName}-${suffix}`)
  suffix += 1
}

const dirName = path.basename(mvpDir)
const entries = fs.existsSync(tasksDir) ? fs.readdirSync(tasksDir) : []
const ids = entries
  .map((entry) => entry.match(/^TASK-(\d{3})-/)?.[1])
  .filter(Boolean)
  .map((value) => Number(value))

const nextId = String((ids.length ? Math.max(...ids) : 0) + 1).padStart(3, '0')
const taskFileName = `TASK-${nextId}-build-${slug}-mvp.md`
const taskPath = path.join(tasksDir, taskFileName)

const specPath = path.join(mvpDir, 'spec.md')
const launchPath = path.join(mvpDir, 'launch.md')
const notesPath = path.join(mvpDir, 'notes.md')

const specContent = `# ${title}

## Snapshot

- Status: shaping
- Window: 1-2 weeks
- Owner: solo founder
- Launch channel: ${channel}
- Target outcome: ship fast, learn fast, keep docs thin

## User

- Who is this for?
- What job are they trying to get done?

## Problem

- What painful moment are we fixing?
- Why is the current workaround bad?

## Hypothesis

- If we ship this MVP, what reaction do we expect?
- What signal would tell us to keep going?

## Narrowest Promise

- The smallest thing this MVP must do well:

## Must Ship

- Core flow 1
- Core flow 2
- Basic analytics or feedback capture
- A shareable link or demo path

## Explicitly Not In Scope

- Payments unless they are the MVP
- Complex onboarding
- Multi-role permissions
- Anything that needs weeks of polish

## Success Signal

- One concrete signal that means "double down":

## Kill Signal

- One concrete signal that means "archive and move on":

## Open Questions

- Question 1
- Question 2

## Build Notes

- Local URL:
- Data source:
- Fastest path to a usable demo:
`

const launchContent = `# Launch Plan: ${title}

## Message

- Audience:
- Hook:
- Why now:
- Call to action:

## Distribution

- Primary channel: ${channel}
- Secondary channel:
- Where the link will point:

## Post Draft

\`\`\`
Working on: ${title}

Problem:

Who this is for:

What the MVP does:

Link:

If this is relevant to you, reply or DM me with:
\`\`\`

## Feedback To Collect

- What part felt useful?
- What confused people?
- Would they use it again?
- Would they pay, share, or ask for more?

## After Launch

- If signal is good:
- If signal is weak:
- If nobody cares:
`

const notesContent = `# Notes: ${title}

## Market Signals

- YYYY-MM-DD:

## User Quotes

- YYYY-MM-DD:

## Product Changes To Consider

- 

## Decision

- Continue | pause | archive
`

const taskContent = `# TASK-${nextId}: Build MVP - ${title}

## Status

todo

## Context

- Source doc: docs/mvps/${dirName}/spec.md
- Launch plan: docs/mvps/${dirName}/launch.md
- Goal: ship a narrow MVP quickly, validate demand, then either double down or archive.

## Scope

- Tighten the spec until it fits a 1-2 week window.
- Build only the narrowest useful flow.
- Add just enough polish for an external test.
- Ship with a link that can collect real feedback.

## Acceptance Criteria

- The core flow in the spec works end to end.
- The project has a shareable local or hosted demo path.
- Launch copy is drafted.
- The kill signal and success signal are explicit.

## Notes

- Run /gstack-office-hours and /gstack-plan-ceo-review against the spec before building.
- Run /gstack-review and /gstack-qa before sharing the link.
`

const writes = [
  { filePath: specPath, content: specContent },
  { filePath: launchPath, content: launchContent },
  { filePath: notesPath, content: notesContent },
  { filePath: taskPath, content: taskContent },
]

if (dryRun) {
  console.log('DRY RUN')
  console.log(`Would create MVP folder: ${path.relative(rootDir, mvpDir)}`)
  for (const write of writes) {
    console.log(`- ${path.relative(rootDir, write.filePath)}`)
  }
  process.exit(0)
}

fs.mkdirSync(mvpDir, { recursive: true })
fs.mkdirSync(tasksDir, { recursive: true })

for (const write of writes) {
  fs.writeFileSync(write.filePath, write.content)
}

console.log(path.relative(rootDir, mvpDir))
console.log(path.relative(rootDir, taskPath))

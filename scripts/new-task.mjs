import fs from 'node:fs'
import path from 'node:path'

const title = process.argv.slice(2).join(' ').trim()

if (!title) {
  console.error('Usage: pnpm task:new "Task title"')
  process.exit(1)
}

const tasksDir = path.join(process.cwd(), 'docs', 'tasks')
const entries = fs.existsSync(tasksDir) ? fs.readdirSync(tasksDir) : []
const ids = entries
  .map((entry) => entry.match(/^TASK-(\d{3})-/)?.[1])
  .filter(Boolean)
  .map((value) => Number(value))

const nextId = String((ids.length ? Math.max(...ids) : 0) + 1).padStart(3, '0')
const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .slice(0, 48)

const fileName = `TASK-${nextId}-${slug || 'untitled'}.md`
const filePath = path.join(tasksDir, fileName)

fs.mkdirSync(tasksDir, { recursive: true })
fs.writeFileSync(
  filePath,
  `# TASK-${nextId}: ${title}

## Status

todo

## Context

-

## Scope

-

## Acceptance Criteria

-

## Notes

-
`,
)

console.log(path.relative(process.cwd(), filePath))

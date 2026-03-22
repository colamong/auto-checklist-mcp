# Troubleshooting

Record failures that are likely to repeat.

## Format

- `Symptom`
- `Cause`
- `Fix`
- `Verification`
- `Prevention`

## Use This For

- Build failures with a non-obvious cause
- Runtime issues with a clear fix
- Environment setup traps
- Operational incidents that need a repeatable response

## Do Not Use This For

- One-off notes
- Decisions
- Task status

## Entries

### Accidental parent git repository

- Symptom: `git rev-parse --show-toplevel` from this folder resolved to `/Users/minseok` instead of this project.
- Cause: the home directory had already been initialized as a git repository.
- Fix: initialize `/Users/minseok/git/auto-checklist` as its own repository and work from that local `.git`.
- Verification: `git rev-parse --show-toplevel` inside this folder now resolves to `/Users/minseok/git/auto-checklist`.
- Prevention: verify repo root before the first commit on any new project.

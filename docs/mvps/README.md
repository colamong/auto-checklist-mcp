# MVPs

Lightweight launch packets for fast solo-founder experiments.

## Goal

Use this folder when you want to ship a small MVP in 1-2 weeks, test the market, and either double down or archive without carrying a heavy planning process.

## Create A New MVP Packet

```bash
pnpm mvp:new "Your MVP title"
```

This creates:

- `docs/mvps/<date>-<slug>/spec.md`
- `docs/mvps/<date>-<slug>/launch.md`
- `docs/mvps/<date>-<slug>/notes.md`
- a matching `docs/tasks/TASK-xxx-build-<slug>-mvp.md`

## Expected Workflow

1. Tighten `spec.md` with `/gstack-office-hours`
2. Cut scope with `/gstack-plan-ceo-review`
3. Build the narrowest useful flow
4. Run `/gstack-review`
5. Run `/gstack-qa` or `/gstack-qa-only`
6. Share the link
7. Record reactions in `notes.md`

## Rules

- Keep the promise narrow.
- Optimize for learning speed, not completeness.
- Write the kill signal before building.
- If the market signal is weak, archive quickly.

# TASK-020: Build MVP - AI project briefing board

## Status

in_progress

## Context

- Source doc: docs/mvps/2026-03-29-ai-project-briefing-board/spec.md
- Launch plan: docs/mvps/2026-03-29-ai-project-briefing-board/launch.md
- Notes log: docs/mvps/2026-03-29-ai-project-briefing-board/notes.md
- Goal: ship a narrow MVP quickly, validate whether a briefing board is more useful than raw handoff storage alone.

## Scope

- Derive one internal project-state model from real repo artifacts.
- Build a board that shows:
  - current stage
  - needs human
  - next actions
  - briefing summary
- Add blockers only if they can be backed by clear explicit signals.
- Keep support limited to this repo's lightweight workflow.
- Make the result understandable in a meeting without technical narration.

## Acceptance Criteria

- The app can derive one believable current-stage summary from existing project data.
- The app can display needs-human items and next actions with supporting evidence.
- The app can display blockers only when there is strong evidence for them.
- The dashboard is understandable enough for a non-technical viewer to follow in a quick review.
- The launch copy and success criteria are documented in the MVP packet.

## Notes

- Cycle 1 is not a generic PM platform.
- Do not add Spec Kit, BMAD, or Task Master adapters in the first build.
- Keep the state model adapter-friendly so other workflows can be added later if the core board proves useful.
- Prefer explicit status signals over clever inference in cycle 1.

## Implementation Order

1. Add shared briefing types in `packages/checklist-core/src/index.ts`.
2. Add a derived briefing snapshot helper in `packages/checklist-core/src/server.ts`.
3. Read the current MVP spec and active task doc as lightweight evidence sources.
4. Derive `currentStage`, `needsHuman`, `nextActions`, optional `blockers`, and `summary`.
5. Render the board in `apps/web/app/page.tsx` without creating a new route.
6. Validate using existing local data and seeded captures.

## Risks

- Weak inference can make the board feel fake.
- Parsing docs too aggressively can create noisy next actions.
- If the UI competes with the existing triage flow instead of complementing it, the page will feel confused.

## Current Next Actions

- 보드를 실제로 한 번 끝까지 시연해본다.
- 비개발자가 추가 설명 없이 단계, 막힌 이유, 결정할 일을 말할 수 있는지 본다.
- 아직도 내부 개발 체크리스트처럼 들리는 문구를 더 짧게 줄인다.
- 피드백을 받을 수 있는 데모용 스크린샷 세트를 준비한다.

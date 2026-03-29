# Notes: AI project briefing board

## Market Signals

- 2026-03-29: cycle 1 started. Initial thesis is that status visibility and human-decision tracking are more valuable than raw handoff storage alone.
- 2026-03-29: scope reduction decision. Cycle 1 will support only this repo's lightweight workflow and optimize for one believable status board, not universal framework support.
- 2026-03-29: first local briefing board implementation is in place. Current focus is tuning derivation quality and meeting readability.
- 2026-03-29: derivation tuning check passed for two concrete states. Default seeded data resolves to `Building`, and blocked seeded data resolves to `Blocked` with one explicit blocker.
- 2026-03-29: meeting-readability pass completed. The board now renders `Blocked by`, `Decision now`, and `Next move` as separate spotlight cards, and SSR output was verified against the blocked seeded state.
- 2026-03-29: cycle 1 blocker treatment is strong enough for now. The next validation step is whether a non-technical reviewer can follow the board without live narration.
- 2026-03-29: demo-ready walkthrough prepared in `demo-walkthrough.md`, with a repeatable blocked-state seed path via `pnpm dogfood:briefing`.
- 2026-03-29: wording pass completed for non-technical viewers. `Needs human`, `Next actions`, and `Evidence` were tightened into plainer briefing language, and the summary line now reads more like a spoken project update.
- 2026-03-29: added `24h-checklist.md` for a cold re-read the next day, and localized the top briefing summary, stage labels, source badges, and evidence labels to reduce internal-tool language in the Korean view.
- 2026-03-29: retitled lower-page sections into more presentation-friendly language, and verified the Korean SSR output after the copy changes.

## User Quotes

- 2026-03-29: No external quotes yet. Start by testing whether non-developers can understand the board without narration.

## Product Changes To Consider

- If cycle 1 works, add adapter-based ingestion instead of hardcoding one workflow forever.
- If cycle 1 fails, test whether the useful unit is a generated meeting brief rather than a persistent dashboard.
- Do not add adapters until the single-project board is clearly useful in a real review or briefing.

## Decision

- Continue: scope-reduced cycle 1

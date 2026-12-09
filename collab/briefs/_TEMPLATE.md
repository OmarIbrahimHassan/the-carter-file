# BRIEF-NNN · <short title>

**From:** Claude · **Date:** YYYY-MM-DD · **Branch:** `ag/brief-NNN-<slug>`
**Size:** S / M / L (one sitting max; split if bigger)
**Related:** ROADMAP item(s), decisions D-NNN

## Outcome
What the player (or Omar) can do when this is done, in one or two sentences.

## Context
Only what Antigravity needs. Link instead of repeating: MEMORY section, GAME_DESIGN section, a past REPORT.

## Where to work
- `docs/CODE_MAP.md` sections: …
- Data / functions to touch: `ROOMS[2].clues.qp`, `renderOv()` case `portal`, …
- Read only these line ranges of `index.html` unless you need more.

## Steps
1. …
2. …

## Must not change
- Game rules in AGENTS.md (no spying, no special powers, fictional).
- …

## Acceptance checks (tick in the report)
- [ ] …
- [ ] No console errors on load and through the changed flow.
- [ ] Works in Chrome and Edge at 1366×768 and on a phone-size window.
- [ ] Scoring total still matches `docs/GAME_DESIGN.md` (or both updated).
- [ ] `docs/CODE_MAP.md` updated if code moved.

## Hand back
Write `collab/reports/REPORT-NNN.md`, update `collab/STATUS.md`, push the branch, put the Vercel preview URL in the report.

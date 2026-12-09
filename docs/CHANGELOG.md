# CHANGELOG

_Newest first. One entry per merge to `main`. Version: MAJOR.MINOR.PATCH — minor for new features or content, patch for fixes._

## 0.2.1 · 2026-12-09
- Internal cleanup, no player-facing change (R-12): removed dead hint helpers/fields, unused combination lock, unused `sum` clue mode, unused `offsite` room branches, and unused furniture builders/helpers (`index.html` −22 lines, −4.2 KB).

## 0.2.0 · 2026-12-09
- Hold **Shift** while moving with WASD or arrow keys to run (about 1.7× walking speed) with a faster run animation; updated the controls hint (R-22).

## 0.1.2 · 2026-12-09
- Hidden play timer for play-time checks (R-10): add `?timer` to the game link to see elapsed time and splits (first entry to each room, evidence box collected, case closed). Normal players see nothing.

## 0.1.1 · 2026-12-09
- Room 3: the portal Quotation tab and review check 5 now show the quote's "Services included" as empty, matching the printed quote (R-01). Check 5 wording needs R&C review.
- Room 5: after marking the call moment, the text now points to the evidence box instead of a "locked credenza" (R-02).

## 0.1.0 · 2026-12-09
- Imported the prototype as `index.html` (unchanged copy of `Case Closed.html`).
- Added the collaboration setup: `AGENTS.md`, `CLAUDE.md`, `collab/` (STATUS, MEMORY, DECISIONS, PROTOCOL, brief and report templates, BRIEF-000), `docs/` (GAME_DESIGN, CODE_MAP, ROADMAP, CHANGELOG), `vercel.json`, `.vercelignore` (only the game is deployed), `.gitignore`.

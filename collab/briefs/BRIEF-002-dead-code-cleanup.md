# BRIEF-002 · Remove dead code

**From:** Claude · **Date:** 2026-12-09 · **Branch:** `ag/brief-002-dead-code-cleanup`
**Size:** M
**Related:** ROADMAP R-12, MEMORY "Dead or leftover code"

## Outcome
`index.html` is smaller and easier to work on. Players notice no difference at all.

## Context
- Start only after BRIEF-001 is merged: `git pull` on `main` first, then branch.
- The candidate list is in `collab/MEMORY.md` → "Dead or leftover code": `WHERE`, `dynamicHint`, `hintHTML` (returns ""), `gainHint`/`S.hints`, `r.lock`/`S.code` combination lock, clue mode `sum`, `offsite` rooms, `ROOMS[i].hint` (hints actually come from `HINT1`), `tallPlant`, `dchair`, `lamp`, `pendant`, `roomAt`.
- The list is a starting point, not proof. For each item, search every use before removing it.

## Where to work
- `docs/CODE_MAP.md` to find each item; search for each name. Read only those ranges.

## Steps
1. `git pull` on `main`, create the branch, set the `index.html` lock.
2. For each candidate: search all uses. Remove it only if nothing reachable calls or reads it. If removing one item would mean editing live logic (for example the `offsite` check inside `enterRoom`), simplify that expression without changing what players see.
3. Keep anything still used, and list it in the report with where it is used.
4. Do not remove `HINT1`, `S.hintUsed`, `S.hintTxt` or the hint button: they are live. Do not remove the `?timer` code (`TMR`, `tmark`).
5. One commit per group (hints, combination lock, `sum` mode, `offsite`, unused builders) so a single group can be reverted.
6. Update `docs/CODE_MAP.md` (line ranges and removed entries) and `collab/MEMORY.md` (clear the dead-code list, keep a line for anything left on purpose). Add CHANGELOG 0.2.1 ("Internal cleanup, no player-facing change"). Report the before/after line count and file size.

## Must not change
- Anything a player sees or does: texts, rooms, clues, scoring (243 / 146), hints, sounds, timing.
- Three.js version and the single-file structure (D-003, D-006).

## Acceptance checks (tick in the report)
- [ ] Full playthrough from lobby to Case Closed works, including Room 3 reset ("Help David push it through") and every clue mini-game type used.
- [ ] Hint button still works in a room; `?timer` still shows the timer.
- [ ] Maximum score still 243 and pass mark 146.
- [ ] No console errors on load or during the playthrough.
- [ ] Each removed name has zero remaining references (show the search in the report).
- [ ] CODE_MAP and MEMORY updated; file size before/after in the report.

## Hand back
Write `collab/reports/REPORT-002.md`, free the lock, update `collab/STATUS.md` (Needs review → REPORT-002), push, open a PR, add the preview URL. Merge only after Claude approves (D-016).

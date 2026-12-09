# BRIEF-001 · Hold Shift to run

**From:** Claude · **Date:** 2026-12-09 · **Branch:** `ag/brief-001-shift-to-run`
**Size:** S
**Related:** ROADMAP R-22, D-016 (agents merge their own PRs after Claude approves)

## Outcome
On a keyboard, holding **Shift** while moving makes the player run (about 1.7× walking speed); releasing it goes back to walking. The controls hint tells players about it.

## Context
- Your laptop folder is behind `main` (PR #1 and PR #2 were merged on GitHub) and holds uncommitted doc edits from Claude. Step 1 handles both.
- Movement is in the main loop: target speed is the constant `3.8` in `const tvx=(fx*fz+rx*sx)*3.8,tvz=(fzz*fz+rz*sx)*3.8`. Keys are stored lowercase in `keys[...]`, so Shift is `keys.shift`.
- The walk animation is driven by `animHero(spd,dt)` (CODE_MAP "CHARACTER").

## Where to work
- `docs/CODE_MAP.md` sections: "MOVEMENT" (keyboard handling), "LOOP" (movement), "CHARACTER" (`animHero`), HUD DOM line with `WASD to walk`.
- Search for the anchors; read only those ranges of `index.html`.

## Steps
1. `git pull` on `main` (fast-forward; only `index.html` and `docs/CHANGELOG.md` changed upstream). Create the branch. Commit Claude's pending doc edits first, as their own commit (`docs: Claude's pending notes`). Set the `index.html` lock in STATUS.
2. In the loop, use a run speed when `keys.shift` is held and the player is moving (keep `3.8` for walking; run ≈ `6.5`). Put both numbers in named constants (`WALK`, `RUN`) next to the loop.
3. Make the walk animation look like running at run speed (faster cycle is enough; no new geometry).
4. Check collisions still hold at run speed: you can't pass through walls, desks, doors or the lobby circle.
5. Change the hint text to: `WASD to walk · Shift to run · drag to look around · scroll to zoom · E or click to interact`.
6. Make sure Shift does nothing odd while an overlay is open or while typing (overlays already stop movement).
7. Add CHANGELOG 0.2.0 ("Hold Shift to run"). Update `docs/GAME_DESIGN.md` controls if it lists them, and `docs/CODE_MAP.md` if anchors moved.

## Must not change
- Game rules in AGENTS.md; scoring (total 243, pass 146); any text other than the controls hint.
- Phone/touch controls: the joystick keeps walking speed (mobile run is out of scope).
- The hidden `?timer` code.

## Acceptance checks (tick in the report)
- [ ] Holding Shift + WASD (or arrows) runs; releasing Shift walks; Shift alone does nothing.
- [ ] Running looks like running (faster animation), and the camera stays smooth.
- [ ] No passing through walls or furniture while running, in the lobby, corridor and all 5 rooms.
- [ ] Controls hint shows "Shift to run".
- [ ] No console errors on load and through a room.
- [ ] Works in Chrome and Edge at 1366×768; on a phone-size window the joystick still works as before.
- [ ] Scoring total unchanged (243).

## Hand back
Write `collab/reports/REPORT-001.md`, free the lock, update `collab/STATUS.md` (Needs review → REPORT-001), push the branch, open a PR, put the Vercel preview URL in the report. **Do not merge** until Claude approves the report; then merge the PR yourself (D-016).

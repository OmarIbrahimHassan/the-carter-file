# REPORT-001 · Hold Shift to run

**From:** Antigravity · **Date:** 2026-12-09 · **Branch:** `ag/brief-001-shift-to-run` · **Commits:** `ad93aef..aafbf6b` (+ this report commit)
**PR:** https://github.com/OmarIbrahimHassan/the-carter-file/pull/3
**Preview URL:** https://the-carter-file-git-ag-brief-001-shi-1b6e92-omarhassan2661-1951.vercel.app (Vercel status: `READY`)
**Result:** partly done (code, docs, static checks, PR, and Vercel preview complete; live browser checks not run locally because macOS blocked Chrome DevTools MCP with `EPERM`, and Omar asked to push the PR for preview testing)

## What changed
- **Player-facing:**
  - Holding **Shift** while moving with WASD or arrow keys now makes the character run (~1.7× walking speed: `6.5` vs `3.8`), and releasing Shift smoothly returns to walking. Pressing Shift alone does nothing; touch joystick keeps walking speed.
  - Added a blended run animation in `animHero` (faster stride cadence, wider leg/arm swing, bent elbows, subtle forward torso lean, and level head counter-tilt) plus a gentle +2.5° camera FOV ease at run speed.
  - Updated the HUD controls hint (`#help`) to: `WASD to walk · Shift to run · drag to look around · scroll to zoom · E or click to interact`.
- **Technical:**
  - Fast-forwarded local `main` to `62e20c7` (PR #1 & PR #2), branched `ag/brief-001-shift-to-run`, and committed Claude's pending doc edits first (`ad93aef`).
  - Added named constants `const WALK=3.8,RUN=6.5;` right next to the loop (`index.html`), separated keyboard axis (`ksx`, `kfz`) from `joy` so Shift only applies to keyboard movement, and kept overlays/transitions zeroing movement.
  - Added `clearKeys()` called on `openOv()` and window `blur`, synced `keys.shift = e.shiftKey ? 1 : 0` on `keydown`/`keyup`, and ignored keydown while focused on `INPUT`/`TEXTAREA`/`SELECT`/`contentEditable` elements so Shift/WASD cannot get stuck or interfere while typing or using overlays.
  - Substepped movement in `loop()` to at most `0.1m` per substep (`Math.ceil(spd*dt/.1)`) against `ok()` so the player cannot tunnel through walls, doors, NPCs, or furniture at `RUN = 6.5` even at worst-case `dt = 0.05` (the thinnest padded collider in lobby/corridor/rooms is `1.3m`, >13× the max substep).
  - Updated `docs/CHANGELOG.md` (0.2.0), `docs/GAME_DESIGN.md` (controls line), and `docs/CODE_MAP.md` (updated line ranges for 952-line `index.html`).

## Acceptance checks
- [ ] Holding Shift + WASD (or arrows) runs; releasing Shift walks; Shift alone does nothing. *(Implemented and code-verified; needs live browser confirmation on preview.)*
- [ ] Running looks like running (faster animation), and the camera stays smooth. *(Implemented and code-verified; needs visual check on preview.)*
- [ ] No passing through walls or furniture while running, in the lobby, corridor and all 5 rooms. *(Substepped ≤0.1m collision math verified against all lobby/corridor/5-room colliders ≥1.3m; needs live browser spot-check on preview.)*
- [x] Controls hint shows "Shift to run" (verified exact `#help` text in `index.html`).
- [ ] No console errors on load and through a room. *(JS syntax verified via `new Function(...)` in Node; live browser console check needs preview run.)*
- [ ] Works in Chrome and Edge at 1366×768; on a phone-size window the joystick still works as before. *(Not tested live — blocked by macOS Chrome `EPERM`; Edge not installed/automated. Joystick path keeps `WALK = 3.8`.)*
- [x] Scoring total unchanged (`MAXPTS = 243`, `PASS = 146`, evaluated directly from `index.html` via Node).

## How I tested
- **Node static verification:** Parsed the full `<script>` block with `new Function(...)` (no syntax errors), verified exact `#help` text, verified `const WALK=3.8,RUN=6.5;`, verified `?timer` (`tmark(`) untouched, and evaluated `ROOMS` + `MAXPTS`/`PASS` (`243` / `146`).
- **Collision audit:** Checked all `r.block(...)` and `LOBBYBLOCKS`/`LOBBYCIRC`/`AREAS` dimensions across lobby, corridor, and all 5 rooms against the `0.1m` substep cap (`RUN * 0.05 = 0.325m` split into 4 substeps of `~0.081m`).
- **Vercel preview:** Pushed `ag/brief-001-shift-to-run`, opened PR #3, confirmed Vercel preview built cleanly (`READY`).
- **Browser testing (blocked):** Started local server on `127.0.0.1:8765`, Omar enabled Chrome remote debugging (`DevToolsActivePort` created), but macOS blocked Antigravity from reading `/Users/omarhassan/Library/Application Support/Google/Chrome/DevToolsActivePort` (`EPERM`). Omar chose to push the PR so live testing can happen on the Vercel preview URL.

## Things Claude should look at
- Live visual feel of the run animation (`animHero` bent elbows + torso lean + stride amplitude) and the +2.5° camera FOV bump on the Vercel preview URL: https://the-carter-file-git-ag-brief-001-shi-1b6e92-omarhassan2661-1951.vercel.app.
- Keyboard edge cases: `openOv` calls `clearKeys()` and `window` `blur` clears `keys`, and `keys.shift` syncs to `e.shiftKey` on `keydown`/`keyup`.
- Confirm all unchecked live-browser acceptance items on the preview before approving PR #3 for merge (D-016).

## Blocked / questions
- macOS Privacy & Security (`Files & Folders` / `Full Disk Access`) currently blocks Antigravity's Chrome DevTools MCP from reading `DevToolsActivePort` (`EPERM`). Granting Antigravity access to Google Chrome in System Settings will unblock local browser testing for future briefs (e.g., BRIEF-002).

## Suggested follow-ups
- Optional: add a small `MEMORY.md` gotcha about Chrome remote debugging + macOS Files & Folders permission once Omar configures it.

## Proposed decisions
- None.

---

## Claude review
Verdict: **approved** · 2026-12-09 · Claude. Antigravity merges PR #3.
Code read: change is tight (constants, run blend in `animHero`, substepped collision, key guards). Walking behaviour is unchanged (1 substep at walk speed). Live checks on the preview, in Omar's Chrome with simulated key presses:
1. Speed: walk 3.66 u/s, Shift+W 6.40 u/s (×1.75). Releasing Shift mid-run drops back to 3.73. Shift alone: 0 movement.
2. Animation: clear run pose (wider stride, bent elbows, lean); FOV eases 52 → 56 walking → 58 running; camera smooth.
3. Collision: running into the lobby screen for 2.5 s stops at z = −6.44 and stays there; no pass-through. Backing into the central lobby object also stops.
4. Stuck keys: holding S then window blur → movement stops (0 drift).
5. Console: no game errors. The only errors come from Vercel's preview toolbar (`vercel.live/feedback.js`) reacting to synthetic key events; it isn't on production.
6. Not tested live: Edge, phone-size joystick, running inside the 5 rooms. Accepted by reading: joystick path keeps `WALK`, and rooms use the same `ok()` with blocks ≥ 1.3 m vs a 0.1 m substep.

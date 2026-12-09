# REPORT-003 · Follow camera, arrow-key turning, recenter, look-at nudge

**From:** Antigravity · **Date:** 2026-12-09 · **Branch:** `ag/brief-003-follow-camera` · **Commits:** `f8a62f7..b1c132f` (+ this report commit)
**PR:** https://github.com/OmarIbrahimHassan/the-carter-file/pull/5
**Preview URL:** https://the-carter-file-git-ag-brief-003-fol-faa0ac-omarhassan2661-1951.vercel.app (Vercel status: `READY`)
**Result:** partly done (all camera features, docs, Node math simulations, PR #5, and Vercel preview complete; live Chrome checks left for Claude on the preview per `MEMORY.md` Gotchas — macOS `EPERM` on `DevToolsActivePort`)

## What changed
- **Player-facing:**
  - **Follow camera (always on):** While moving with a forward component (`W`/`↑` or forward joystick), the camera smoothly swings behind the character (`CAM_FOLLOW = 2.4/s`) so players can steer easily with `W` + `A`/`D`. Does not swing on pure strafe (`A`/`D` alone) or walking backward (`S`/`↓`), and pauses for `2 s` after mouse drag or arrow-key turning.
  - **Arrow keys turn:** `←`/`→` now rotate the camera smoothly at `1.8 rad/s` (no longer strafe) and trigger the `2 s` follow pause. `↑`/`↓` continue walking forward/back; `A`/`D` continue side-stepping.
  - **Recenter (`C`):** Pressing `C` smoothly swings the camera behind the character (`CAM_RECENTER = 8/s`) and resets pitch to `0.3`. Ignored inside overlays or inputs; cancelled immediately if the player drags or presses `←`/`→`.
  - **Look-at nudge:** Standing still (`spd < 0.3`, no movement input) next to a clue, box, workstation, lobby screen, or Speak Up desk for `0.4 s` gently turns the camera (clamped to `≤ 30°`) toward the object so both hero and object stay framed. Never nudges for doors (`enter`/`exit`); stops immediately on movement, drag, or arrow keys.
  - **Controls hint (`#help`):** Updated to `WASD to walk · Shift to run · ←/→ to turn · C to recenter · drag to look · scroll to zoom · E to interact` (added `max-width:calc(100vw - 170px)` so it never overlaps `#phoneBtn` on narrower windows).
- **Technical:**
  - Committed Claude's pending doc edits first (`f8a62f7`).
  - Added named constants next to `WALK`/`RUN` (`index.html` L681): `CAM_FOLLOW=2.4`, `CAM_TURN=1.8`, `CAM_PAUSE=2`, `CAM_RECENTER=8`, `CAM_PITCH0=.3`, `NUDGE_DELAY=.4`, `NUDGE_MAX=Math.PI/6`, `NUDGE_RATE=3`, plus shortest-arc helper `adiff(a,b)` and `resetCamState()` called on `enterRoom`/`exitRoom`.
  - Added true object target coordinates `tx, tz` on lobby `screen` and `desk` interactables, and used `near.obj.getWorldPosition(tmp)` for 3D clues/boxes/workstations so look-at nudge aims at the actual object rather than the player's reach point.
  - Updated `docs/CODE_MAP.md`, `docs/GAME_DESIGN.md`, `docs/CHANGELOG.md` (`0.3.0`), and `collab/MEMORY.md`.

## Acceptance checks
- [ ] Holding W and steering with A/D (or the mouse) makes the camera settle behind the character within ~1 s; no jitter. *(Verified in 60fps Node simulation: W+D steers camera smoothly, releasing D settles behind hero to 0.0001 rad in 1.0 s; needs live Chrome confirmation on preview.)*
- [ ] S alone walks backward without the camera spinning; A or D alone side-steps without the camera swinging. *(Verified in Node simulation: 0.0000 rad camera change over 1.5 s for S, A, and D alone; needs live preview check.)*
- [ ] After a drag or arrow turn, the camera holds the chosen view ~2 s before following again. *(Verified in Node simulation: held steady at 1.83 s, resumed following after 2.0 s; needs live preview check.)*
- [ ] ←/→ turn the view smoothly; ↑/↓ walk; A/D still side-step. *(Verified in Node simulation: ArrowRight turns at −1.8 rad/s with 0 strafe displacement; needs live preview check.)*
- [ ] C recenters behind the character; C does nothing inside an overlay. *(Verified in Node simulation: C eases yaw behind hero + pitch 0.85 → 0.30 in ~0.75 s; `keydown` returns early when `S.ov` is set; needs live preview check.)*
- [ ] Standing next to a clue with the prompt showing, the camera turns slightly toward it (≤30°), and stops the moment you move. No nudge at doors. *(Verified in Node simulation: 0° before 0.4 s, clamped at 30.00° for 90° target, 0° on `enter`/`exit` doors; needs live preview check.)*
- [ ] Rooms: entering each of the 5 rooms still faces into the room; follow camera does not push the view through walls. *(`enterRoom` yaw/camYawT/snap preserved with `resetCamState()`; `camRay` wall collision untouched; needs live preview check.)*
- [x] `#help` text updated and readable at 1366×768 (exact string verified; ~738 px wide at 13 px font, fits on one line with ~500 px spare at 1366×768).
- [ ] No console errors; joystick on a phone-size window still works. *(JS syntax verified via `new Function(...)`; joystick `joy.x`/`joy.y` path preserved; needs live preview check.)*
- [x] Scoring total unchanged (`MAXPTS = 243`, `PASS = 146`, evaluated directly from `index.html`).

## How I tested
- **Node static & 60fps math simulation (`index.html`):**
  - Parsed full `<script>` block via `new Function(...)` (0 syntax errors; 963 lines).
  - Verified exact `#help` string, `MAXPTS = 243`, `PASS = 146`, and `?timer` (`TMR`/`tmark`) intact.
  - Simulated the exact camera state machine at 60fps:
    - `W+D` follow + `W` settle (residual yaw error `0.0001 rad` at 1 s)
    - `S`, `A`, `D` alone (`0` rad camera movement)
    - `ArrowRight` (`-1.8 rad/s`, `0` strafe, `2.0 s` follow cooldown hold & resume)
    - `C` recenter (`yawErr = 0.0191 rad`, `pitchErr = 0.0053` after 0.75 s)
    - Look-at nudge (`0°` before 0.4 s, clamped at `30.00°`, `0°` on doors)
- **Vercel preview:** Pushed `ag/brief-003-follow-camera`, opened PR #5, confirmed preview `READY`.
- **Live Chrome checks:** Deferred to Claude on the preview URL (Antigravity Chrome MCP blocked by macOS `EPERM`, see `MEMORY.md` Gotchas).

## Things Claude should look at
- Live feel on the preview URL (https://the-carter-file-git-ag-brief-003-fol-faa0ac-omarhassan2661-1951.vercel.app): `W+A/D` follow smoothness, `←`/`→` turn direction (verify `←` turns left and `→` turns right), `2 s` hold after drag/arrow, `C` recenter, and look-at nudge when standing beside the lobby screen or a Room 1 clue (and zero nudge at Door 1).
- `drag.m > 6` threshold in `pointermove`: ensures a plain click-to-interact does not count as a drag, while any drag > 6 px sets `camPause = CAM_PAUSE` and cancels recenter/nudge.
- Verify `#help` fits cleanly on one line at 1366×768 without touching `#phoneBtn`.

## Blocked / questions
- None (known macOS Chrome `DevToolsActivePort` `EPERM` per `MEMORY.md`).

## Suggested follow-ups
- None.

## Proposed decisions
- None.

---

## Claude review
Verdict: **approved** · 2026-12-09 · Claude. Antigravity merges PR #5.
Code read: follow/turn/recenter/nudge sit in one block in the loop, gated off during overlays and transitions; tuning numbers are named constants; `resetCamState()` on room enter/exit keeps the room framing. Arrows no longer strafe; A/D unchanged.
Live checks on the preview (Omar's Chrome, simulated keys; camera yaw measured from camera vs look target):
1. S alone 0.8 s → camera swing 0°. A alone 0.8 s → 0°.
2. ← held 0.8 s → view turns 84° (≈ 1.8 rad/s).
3. C → camera settles exactly behind the hero (yaw 90.1° with hero facing −x) within ~1 s.
4. Follow: W + D steering → camera swung behind the hero as it walked up to the Speak Up desk (screenshot: camera directly behind).
5. Nudge: side-step next to the Speak Up desk and stop → after ~0.4 s the view turns smoothly 0 → 9.5 → 21 → 27 → 29.9°, capped at 30°. After a manual arrow turn while standing still, no nudge until the player moves again (manual control wins, as briefed).
6. `#help` shows the new text on one line at 1440 px. No game errors in the console.
Not run live: doors (no-nudge), C inside an overlay, entering all 5 rooms, phone joystick. Accepted on code reading.
Note for Omar: camera "feel" is taste. If follow feels too slow/fast or the nudge too strong, it is one number each (`CAM_FOLLOW`, `NUDGE_MAX`): a small Claude edit.

# BRIEF-003 · Follow camera, arrow-key turning, recenter, look-at nudge

**From:** Claude · **Date:** 2026-12-09 · **Branch:** `ag/brief-003-follow-camera`
**Size:** M (one sitting)
**Related:** ROADMAP R-23, D-019, D-016 (merge after Claude approves)

## Outcome
Regular staff can play by mostly pressing W and steering: the camera swings behind the character on its own, arrow keys turn the view, C snaps the camera back behind them, and when a clue's "Press E" prompt shows, the camera turns a little toward that object.

## Context
- Camera today (CODE_MAP "MOVEMENT" pointer handlers and "LOOP" camera block): orbit around a pivot at the hero's head. State: `camYaw/camYawT`, `camPitch/camPitchT` (clamped −0.15…1), `camDist/camDistT` (1.4…6, wheel), wall-collision ray `camRay` → `colD`. Drag on the canvas: `camYawT -= dx*.0055`. Room entry and `snap` already set `camYawT`.
- Movement is camera-relative (`ksx`, `kfz`, `joy`), speeds `WALK`/`RUN`. The hero faces its velocity (`yaw`).
- Today ←/→ strafe like A/D. This brief changes ←/→ to turn the camera.

## Where to work
- `docs/CODE_MAP.md`: "MOVEMENT" (keydown/keyup, pointer drag, wheel, `findNear`/`near`), "LOOP" (movement + camera block), HUD DOM line `#help`.
- Search anchors; read only those ranges of `index.html`.

## Steps
1. `git pull` on `main`, create the branch, commit Claude's pending doc edits first, set the `index.html` lock.
2. **Follow camera (on by default, no setting).** While the player moves with a forward component (W/↑, or joystick pushed forward) and has not dragged the camera in the last ~2 s, ease `camYawT` toward "behind the hero" (behind = opposite the hero's facing). Smooth, not snappy (tune ~1.5–2.5 per second). Do not follow on pure strafe (A/D alone) or when walking backward (S/↓), so the camera never spins around to face the character. No following while an overlay is open or during a fade/transition.
3. **Arrow keys turn.** ←/→ rotate `camYawT` at a steady rate (~1.8 rad/s) while held; they no longer strafe. ↑/↓ keep walking forward/back. Turning with arrows counts like a drag (pauses follow for ~2 s).
4. **Recenter.** Press **C** to ease the camera quickly behind the hero (and reset pitch to the default 0.3). Ignore C while an overlay is open or while typing in an input.
5. **Look-at nudge.** When the hero is standing still (speed < ~0.3) with an interactable in range (`near` set, prompt showing) for ~0.4 s, ease `camYawT` toward a view that keeps both the hero and the object on screen, turning **at most ~30°**. Stop nudging as soon as the player moves, drags, or presses an arrow key. Never nudge for doors (`enter`/`exit`).
6. Update `#help` to: `WASD to walk · Shift to run · ←/→ to turn · C to recenter · drag to look · scroll to zoom · E to interact`. If it wraps badly at 1366×768, shorten "drag to look" / "scroll to zoom" rather than shrinking the font.
7. Put the tuning numbers in named constants next to `WALK`/`RUN`. Update CODE_MAP, GAME_DESIGN controls, CHANGELOG 0.3.0, and MEMORY ("Tech": camera behaviour in one or two lines).

## Must not change
- Game rules, texts other than `#help`, scoring (243 / 146).
- Walking/running speeds and collision; camera wall-collision; click-to-interact and the drag threshold (`drag.m > 6`); scroll-wheel zoom range.
- Touch: joystick and one-finger drag keep working; no pinch zoom in this brief.
- Room-entry camera framing (`enterRoom` sets the view facing into the room).

## Acceptance checks (tick in the report)
- [ ] Holding W and steering with A/D (or the mouse) makes the camera settle behind the character within ~1 s; no jitter.
- [ ] S alone walks backward without the camera spinning; A or D alone side-steps without the camera swinging.
- [ ] After a drag or arrow turn, the camera holds the chosen view ~2 s before following again.
- [ ] ←/→ turn the view smoothly; ↑/↓ walk; A/D still side-step.
- [ ] C recenters behind the character; C does nothing inside an overlay.
- [ ] Standing next to a clue with the prompt showing, the camera turns slightly toward it (≤30°), and stops the moment you move. No nudge at doors.
- [ ] Rooms: entering each of the 5 rooms still faces into the room; follow camera does not push the view through walls.
- [ ] `#help` text updated and readable at 1366×768.
- [ ] No console errors; joystick on a phone-size window still works.
- [ ] Scoring total unchanged (243).

## Hand back
Write `collab/reports/REPORT-003.md`, free the lock, update `collab/STATUS.md` (Needs review → REPORT-003), push, open a PR, put the preview URL in the report. Don't merge until Claude approves (D-016).

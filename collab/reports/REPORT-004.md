# REPORT-004 · Game: sign-in form, save results, auto-hint from target times

**From:** Antigravity · **Date:** 2026-12-10 · **Branch:** `ag/brief-004-game-tracking` · **Commits:** `42fef30..29260ff` (+ this report commit)
**PR:** https://github.com/OmarIbrahimHassan/the-carter-file/pull/7
**Preview URL:** https://the-carter-file-git-ag-brief-004-gam-436b76-omarhassan2661-1951.vercel.app (Vercel status: `READY`)
**Result:** partly done (start form, Supabase RPC hookup, per-room tracking, auto-hint, quiz topic mapping, docs, live Node RPC smoke test, PR #7, and Vercel preview complete; live Chrome browser playthrough deferred to Claude per `MEMORY.md` Gotchas — macOS `EPERM` on `DevToolsActivePort`)

## What changed
- **Player-facing:**
  - **Start form (`start` overlay):** Shown on load before play (movement, Escape, and backdrop click blocked while open). Requires Employee ID (1–40 chars) and Full name (1–80 chars), supports Enter to submit, keeps inputs ≥44 px high with visible focus, and displays the 12-month retention note ("Your ID, name and results are kept for 12 months for compliance training records.").
  - **Offline fail-safe:** If Supabase is unreachable or times out (8 s), the player can still play normally and the Case Closed screen shows `"Your results could not be saved. Please tell Risk & Compliance."`.
  - **Auto-hint from room targets:** If an admin sets `target_seconds` for a room and the player passes that real-time threshold from first entry without having used the hint, the room's hint unlocks automatically (`useHint(ri, 1)`) with a gentle `"Taking a while? Here's a hint."` popup/toast and zero score impact.
- **Technical:**
  - Fast-forwarded `main` to `50919b2` (PR #6), branched `ag/brief-004-game-tracking`, and committed Claude's pending backend/design/brief files first (`42fef30`).
  - Added `GAME_VER="0.4.0"`, public `SB={url,key}` config (publishable key only; no secret key anywhere), in-memory `TRACK` state (never stored in `localStorage`), and plain-`fetch` `sbRpc(fn, body)` with 8 s `AbortController` timeout and `console.warn` error logging.
  - Added `roomMax(i)` matching `MAXPTS` (`[37, 32, 32, 35, 37]`, sum `173` + `20` report + `50` quiz = `243`).
  - Tracked per-room `roomPts` (attributing both direct `award()` calls and room-tagged `S.pend` items so flushed awards after closing the reveal overlay are always attributed to the right room and Room 3's reset never double-counts clues/bonus), `roomStart` (first entry), `roomSecs` (first entry → `solve()`), `wrongCnt` (incremented in `bad()`, Room 3 `#appr`, and Room 3 `[data-q]` wrong checks), `hintUsed`, and `autoHint`. Calls `save_room` once after the reveal overlay closes and all `flush()` timers finish.
  - Added `topic` (`QUIZ[k][4]`) to all 10 quiz questions, recorded `S.quizLog[k] = {q: k+1, topic, correct}`, and called `finish_run` strictly once in `closedOv()` (`TRACK.finished` guard; server computes `passed`).
  - Updated `docs/CODE_MAP.md`, `docs/GAME_DESIGN.md`, `collab/MEMORY.md`, `docs/CHANGELOG.md` (`0.4.0`), and `docs/ROADMAP.md` (added start-form retention note and offline fallback note under `Needs R&C review`).

## Quiz topic mapping (for Claude to check)
| Q# | Summary | Assigned `topic` |
|---|---|---|
| 1 | Panel choosing IT supplier run by a close friend | `Conflict of Interest` |
| 2 | Notice warning signs in your own team (speak up, don't self-investigate) | `Conflict of Interest` *(general speak-up; paired with Q1 so each of the 5 room topics has 2 questions)* |
| 3 | Supplier sends chocolates & smartwatch to home address | `Gifts & Hospitality` |
| 4 | Paid weekend trip from supplier during bid evaluation | `Gifts & Hospitality` |
| 5 | New supplier refuses to share ownership "for privacy reasons" | `Supplier Due Diligence` |
| 6 | Bank account in a different country from registration | `Supplier Due Diligence` |
| 7 | Government official hints at a "small tip" to speed up paperwork | `Facilitation Payment` |
| 8 | Official express-service fee vs cash/gift to clerk | `Facilitation Payment` |
| 9 | Competitor at conference dinner: "Let's not undercut each other" | `Competition Law` |
| 10 | Which topic is safe to discuss with a competitor at an industry event | `Competition Law` |

## Acceptance checks
- [ ] Start form appears first; can't start with empty ID or name; Enter works; typing W/A/S/D/E/C in the fields doesn't move or interact. *(Implemented with `openOv({k:"start"})`, trim/length validation, form `onsubmit`, and `S.ov` keydown guard; needs live browser check on preview.)*
- [x] After Start, one row appears in `runs` with ID, name, version *(verified via live Node RPC test against Supabase: `TEST-BRIEF-004-AG`, `run_id` `24c54806-9e74-4582-b43b-70c2f744b952`, version `0.4.0` — Claude can verify and delete this `TEST-` row).*
- [x] Finishing room 1 writes a `run_rooms` row with sensible points/max/time/first_try *(verified via live Node `save_room` RPC on the same `TEST-BRIEF-004-AG` run: room 1, 37/37, first_try=true, wrong=0, seconds=42; live end-to-end browser check on preview pending).*
- [x] Case Closed writes score, rank, quiz count, quiz array; `passed` matches the screen *(verified via live Node `finish_run` RPC: score 243, `Compliance Champion`, quiz_correct 10, 10-item `p_quiz`, duplicate `finish_run` rejected gracefully; live browser check on preview pending).*
- [ ] With network blocked (DevTools offline, or a wrong URL locally), the game is fully playable and the end screen shows the "could not be saved" line. *(Verified `sbRpc` with bad URL returns `{ok:false}` via `console.warn` without throwing, setting `TRACK.failed=1` and rendering `#saveNote`; needs live offline check on preview.)*
- [ ] Auto-hint: with a 30 s target set for room 1 (Claude can set it), the hint appears by itself after 30 s; score unchanged. *(Implemented in `loop()` against `TRACK.targets[ri]` and `S.roomStart[ri]`; needs live test on preview with a 30 s target set in `room_settings`.)*
- [x] No console errors; scoring total 243 (`new Function(...)` syntax check OK; `MAXPTS = 243`, `PASS = 146`; all `sbRpc` errors use `console.warn`; live browser console check pending on preview).

## How I tested
- **Node static verification (`index.html`):** Parsed full `<script>` with `new Function(...)` (994 lines, 0 syntax errors), verified zero secret/service-role keys, verified `roomMax(0..4)` = `[37, 32, 32, 35, 37]`, `MAXPTS = 243`, `PASS = 146`, and verified all 10 `QUIZ[k][4]` topics match `ROOMS[i].topic`.
- **Live Supabase RPC smoke test (Node, exact `sbRpc` extracted from `index.html`, employee ID `TEST-BRIEF-004-AG`):**
  1. `start_run` → `ok: true`, `run_id: 24c54806-9e74-4582-b43b-70c2f744b952`, token returned.
  2. `get_room_targets` → `ok: true`, returned all 5 rooms (`target_seconds: null`).
  3. `save_room` (room 1, 37/37, first_try=true, wrong=0, hint=false, auto_hint=false, seconds=42) → `ok: true`.
  4. `finish_run` (score=243, `Compliance Champion`, quiz_correct=10, 10-item `p_quiz`) → `ok: true`.
  5. Duplicate `finish_run` → rejected by server (`[sb] finish_run 400`, `console.warn`, `ok: false`, no throw).
  6. Offline / unreachable URL (`https://127.0.0.1:1`) → `[sb] start_run fetch failed`, `console.warn`, `ok: false`, no throw.
- **Vercel preview:** Pushed `ag/brief-004-game-tracking`, opened PR #7, confirmed preview `READY`.
- **Live Chrome checks:** Deferred to Claude on the preview URL (Antigravity Chrome MCP blocked by macOS `EPERM`, see `MEMORY.md` Gotchas).

## Things Claude should look at
- **Clean up & inspect test row:** Check `runs` / `run_rooms` for `employee_id = 'TEST-BRIEF-004-AG'` (`run_id = 24c54806-9e74-4582-b43b-70c2f744b952`) and delete after verification.
- **Quiz Q2 topic mapping:** Q2 ("You notice warning signs… what's the best first step?") is general speak-up rather than specific to one room; mapped to `Conflict of Interest` so each of the 5 room topics has 2 quiz questions. Let me know if you want a different mapping.
- **Room 3 `wrong_answers`:** Incremented in `bad()`, Room 3 `#appr` ("Help David push it through"), and Room 3 `[data-q]` wrong quick-review checks (consistent with `S.wrong[i]=1` / `first_try=false`). Confirm this matches what you expect in the admin portal.
- **Live preview checks:** Test start form validation + Enter + typing WASD/E/C, completing Room 1, 30 s auto-hint on Room 1, offline mode fallback, and Case Closed `finish_run` on https://the-carter-file-git-ag-brief-004-gam-436b76-omarhassan2661-1951.vercel.app.

## Blocked / questions
- None (known macOS Chrome `DevToolsActivePort` `EPERM` per `MEMORY.md`).

## Suggested follow-ups
- Delete `TEST-%` rows in Supabase after reviewing BRIEF-004 and BRIEF-005.

## Proposed decisions
- None.

---

## Claude review
Verdict: **approved** with two small fixes Claude made on this branch (`fix(brief-004): …`) · 2026-12-10 · Claude. Claude merges PR #7.
Code read: room points are tagged with their room (pending awards carry the room index), `save_room` waits until the reveal's pending points are flushed, Room 3 reset can't double count (`S.awarded`), `finish_run` is sent once, all calls have an 8 s timeout and only `console.warn`. Play again reloads the page, so each run gets a fresh start form. Room max values [37, 32, 32, 35, 37] + 70 = 243 ✓.
Live checks on the preview (Omar's Chrome) and in Supabase:
1. Start form shows first; empty Start → "Please enter your employee ID"; typing W/A/S/D/E/C in the ID field doesn't move the hero; submit → overlay closes and a `runs` row appears (ID, name, version 0.4.0, unfinished).
2. Auto-hint: with Room 1 target set to 30 s, the hint popped up by itself ~30 s after first entry ("Taking a while? Here's a hint."), button turned to "Show hint", score unchanged (0 → 0).
3. Antigravity's smoke-test row had a full finished run with room 1 saved and a 10-item quiz array; `passed` true at 243.
4. No `[sb]` warnings; no game errors (only the Vercel preview toolbar noise).
Fixes made by Claude:
- The empty pink error bar under the form is now hidden until there is an error (`.sform .msg:empty{display:none}`).
- Quiz Q2 ("You notice warning signs… best first step?") is general speak-up, so it is tagged `Speaking up` instead of Conflict of Interest; otherwise R&C's per-topic quiz stats would mix it into Conflict of Interest. BRIEF-005 now shows it as a sixth line.
Not run live: a full room completed through gameplay, offline fallback, Case Closed save. Accepted on code reading; they will be exercised again in the BRIEF-005 review with real test runs.
Clean-up: all `TEST-%` runs deleted and the Room 1 target reset to "no target" by Claude.

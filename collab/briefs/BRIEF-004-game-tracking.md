# BRIEF-004 · Game: sign-in form, save results, auto-hint from target times

**From:** Claude · **Date:** 2026-12-10 · **Branch:** `ag/brief-004-game-tracking`
**Size:** M–L (one sitting; if it runs long, stop after step 5 and report)
**Related:** R-18, R-21, D-011, D-012, D-013, D-018, D-020 · Design: `docs/ADMIN_DESIGN.md` (read it first)

## Outcome
Before playing, the player enters their employee ID and full name. The game saves each room's result and the final score to Supabase. If an admin set a target time for a room and the player passes it, the room's hint appears automatically (no score change).

## Context
- The backend is **already built and tested** by Claude (`supabase/migrations/`). Do not change the database. Use only these RPCs, via plain `fetch` (no Supabase library in the game):
  - `POST {SB.url}/rest/v1/rpc/start_run` body `{p_employee_id, p_full_name, p_game_version}` → `{run_id, token}`
  - `POST …/rpc/save_room` body `{p_run_id, p_token, p_room (1–5), p_points, p_max_points, p_first_try, p_wrong_answers, p_hint_used, p_auto_hint, p_seconds}`
  - `POST …/rpc/finish_run` body `{p_run_id, p_token, p_score, p_rank, p_quiz_correct, p_quiz}` (`passed` is computed by the server)
  - `POST …/rpc/get_room_targets` body `{}` → `[{room, target_seconds}]` (`null` = no target)
  - Headers: `apikey: SB.key`, `Content-Type: application/json`.
- Config (public by design, D-020): `const SB={url:"https://kbcjbzujvvmntdmfqueo.supabase.co",key:"sb_publishable_0N448bKoGATSUN7txYUr-g_rcBiEyhb"};` near the top of the script. **Never** put any secret/service-role key in the repo.
- Live hint code: `useHint(i)`, `S.hintUsed`, `S.hintTxt`, `HINT1`. Using a hint does not cost points today; keep it that way.
- Scoring: `award()`, `S.pend` + `flush()`, `solve(i)`, `bad()`, `MAXPTS` (243), `PASS` (146). Rank labels are in `closedOv()`.
- Room timing anchors already exist: `tmark` hooks in `enterRoom` (first entry) and `solve` (evidence collected).

## Where to work
- CODE_MAP: HUD/overlay DOM, `const S=`, `award`/`useHint`, OVERLAYS (`openOv`, `enterRoom`, `solve`, `bad`), `report`, `closedOv`, LOOP.
- Search anchors; read only those ranges of `index.html`.

## Steps
1. `git pull` on `main`, create the branch, commit Claude's pending files first (`docs/ADMIN_DESIGN.md`, `supabase/`, collab/docs edits, `.vercelignore`), set the lock.
2. **Start form** (overlay shown on load, before play; movement blocked while open): Employee ID (required, 1–40 chars), Full name (required, 1–80), button "Start". Short note under it: "Your ID, name and results are kept for 12 months for compliance training records." On Start: call `start_run`, store `run_id`/`token` in memory (not localStorage), then call `get_room_targets`. If the network call fails: let the player play anyway, remember "not saved", and show a small line on the Case Closed screen: "Your results could not be saved. Please tell Risk & Compliance." Keyboard: Enter submits; inputs must not trigger game keys (the keydown guard already skips inputs).
3. **Per-room tracking**: for each room record points gained while in that room (including pending awards flushed after overlays), `max_points` for that room (same formula as `MAXPTS`: clues×3 + 5 + 10 + 5 + links×5), first try (`!S.wrong[i]`), a wrong-answer **count** (add a counter in `bad()`), hint used, auto-hint used, and seconds from first entry to evidence collected. Call `save_room` once the room's points are final (after the reveal overlay closes and pending points are flushed). Room 3's reset must not double count.
4. **Finish**: in `closedOv()`, call `finish_run` once with the final score, rank label, quiz correct count (`S.qs`), and `p_quiz` = array of `{q: 1–10, topic, correct}`. Add a `topic` to each `QUIZ` entry (one of the five room topics; list your mapping in the report for Claude to check). Never call it twice.
5. **Auto-hint**: when the player is inside room *i*, its target is set, the hint isn't used, and time since first entry ≥ target → call `useHint(i)`, mark `auto_hint`, and show a gentle toast "Taking a while? Here's a hint." Pause the count while an overlay is open? **No**: count real time since first entry (simpler, matches what admins see). No score change.
6. Fail-safe: every network call has a timeout (~8 s) and never blocks or breaks the game; errors go to `console.warn`, not `console.error`.
7. Docs: CODE_MAP (new anchors), GAME_DESIGN (start form, tracking, auto-hint), MEMORY (one line on SB config and RPC names), CHANGELOG 0.4.0. Compliance wording is unchanged; the start-form note and the "not saved" line go under "Needs R&C review" in ROADMAP.

## Must not change
- The database (no migrations). Scoring (243/146) and all game texts except the new form/toasts. Controls, camera, `?timer`.

## Acceptance checks (tick in the report)
- [ ] Start form appears first; can't start with empty ID or name; Enter works; typing W/A/S/D/E/C in the fields doesn't move or interact.
- [ ] After Start, one row appears in `runs` (Claude will verify in Supabase) with ID, name, version.
- [ ] Finishing room 1 writes a `run_rooms` row with sensible points/max/time/first_try.
- [ ] Case Closed writes score, rank, quiz count, quiz array; `passed` matches the screen.
- [ ] With network blocked (DevTools offline, or a wrong URL locally), the game is fully playable and the end screen shows the "could not be saved" line.
- [ ] Auto-hint: with a 30 s target set for room 1 (Claude can set it), the hint appears by itself after 30 s; score unchanged.
- [ ] No console errors; scoring total 243.

## Hand back
REPORT-004, free the lock, STATUS (Needs review → REPORT-004), push, PR, preview URL. Don't merge until Claude approves. Use test IDs starting with `TEST-` so Claude can clean them up.

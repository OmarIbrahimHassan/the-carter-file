# BRIEF-005 · Admin portal at /admin

**From:** Claude · **Date:** 2026-12-10 · **Branch:** `ag/brief-005-admin-portal`
**Size:** M–L (one sitting)
**Related:** R-20, R-21, D-012, D-018, D-020 · Design: `docs/ADMIN_DESIGN.md` · Start after BRIEF-004 is merged.

## Outcome
R&C admins open `https://the-carter-file.vercel.app/admin`, sign in with email + password, and see who played, how they did per topic, export CSV, and set a target time per room.

## Context
- New file `admin.html` at the repo root (served at `/admin` thanks to `cleanUrls`). The game stays single-file (D-003); the portal is its own self-contained page. Same fonts/colours as the game's overlays (IBM Plex Sans, Special Elite headings), simple and clean; no 3D.
- Use `@supabase/supabase-js@2` from jsdelivr (pin the exact version). Same `SB` url + publishable key as the game. Never any secret key.
- Data access is enforced by RLS (already built): admins can `select` `runs` (no `token` column: select explicit columns), `run_rooms`, `room_settings`, and `update room_settings.target_seconds, updated_at, updated_by`. Non-admins get empty results. `select … from admins where user_id = auth.uid()` tells you if the user is an admin.
- Admin accounts are created by Omar in the Supabase dashboard and added to `admins` by Claude. Public sign-up is off; there is **no sign-up form** in the portal.

## Screens
1. **Sign in**: email, password, "Sign in". Errors in plain words. "Forgot password?" is out of scope (Omar resets in the dashboard).
2. **No access**: signed in but not in `admins` → "Your account doesn't have access. Contact the project owner." + Sign out.
3. **Results** (default tab): summary cards (players started, finished, pass rate, average score); table of runs: started (local date/time), employee ID, name, status (Finished / In progress / Not finished = started >24 h ago and not finished), score / 243, passed ✓/✗, total time; filters: date range, status, passed, search ID or name; sort by date desc; paging (50 per page); click a row → detail panel with the 5 rooms (topic, points/max, first try, wrong answers, hint used / auto, time) and quiz by topic. **Export CSV** of the filtered list (one row per run + per-room columns).
4. **Topics**: for each of the 5 topics across finished runs in the date range: average room % (points/max), % first try, % hint used (of which auto), average time, quiz % correct for that topic. Quiz Q2 is tagged `Speaking up` (general, not one room): show it as a sixth line "Speaking up (quiz only)". Simple bars (HTML/CSS, no chart library needed).
5. **Room targets**: 5 rows (room, topic, target as mm:ss or "No target"), Save per row; validation 0:30–120:00; shows last updated time. One line explaining: "When a player spends longer than this in a room, the room's hint appears automatically. Time never affects the score."
6. Header: signed-in email + Sign out on every screen.

## Steps
1. Pull `main`, branch, lock not needed (new file) but note it in STATUS.
2. Build `admin.html` (one file: HTML + CSS + JS). Keep it readable; no build step.
3. `vercel.json`: keep headers; make sure `/admin` serves `admin.html` and has `X-Robots-Tag: noindex`.
4. Docs: CODE_MAP (new section for admin.html), MEMORY (portal URL, how admins are added), CHANGELOG 0.5.0, README (one line).

## Must not change
- `index.html`, the database, the game.

## Acceptance checks (tick in the report)
- [ ] `/admin` loads; wrong password shows a clear error.
- [ ] A signed-in non-admin sees "No access" and no data.
- [ ] Admin sees runs (Claude will create a test admin and test runs for the check), filters and search work, detail panel shows rooms and quiz by topic.
- [ ] CSV export opens in Excel with correct columns and Arabic names display correctly (UTF-8 with BOM).
- [ ] Topics tab numbers match a manual check on the test data.
- [ ] Room targets save, reload shows the saved value; invalid values are refused; the game reads the new target (BRIEF-004).
- [ ] Works in Chrome and Edge at 1366×768; usable on a phone-size window (table scrolls).
- [ ] No console errors.

## Hand back
REPORT-005, STATUS, push, PR, preview URL. Don't merge until Claude approves.

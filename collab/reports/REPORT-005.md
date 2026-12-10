# REPORT-005 · Admin portal at /admin

**From:** Antigravity · **Date:** 2026-12-10 · **Branch:** `ag/brief-005-admin-portal` · **Commits:** `69e3aa2..6162fdc` (+ this report commit)
**PR:** https://github.com/OmarIbrahimHassan/the-carter-file/pull/8
**Preview URL:** https://the-carter-file-git-ag-brief-005-adm-bdb380-omarhassan2661-1951.vercel.app/admin (Vercel status: `READY`)
**Result:** partly done (self-contained `admin.html`, Vercel `/admin` routing/headers verified, Node unit checks for syntax/security/CSV/targets/status passed, docs updated, PR #8 and Vercel preview complete; live Chrome auth/UI verification deferred to Claude per `MEMORY.md` Gotchas — macOS `EPERM` on `DevToolsActivePort`)

## What changed
- **Player/Admin-facing:**
  - Added self-contained **`admin.html`** (1,077 lines, ~45 KB; no build step), served at `/admin` via `vercel.json` `cleanUrls: true` with `X-Robots-Tag: noindex, nofollow`. Uses the game's fonts and palette (IBM Plex Sans, Special Elite, manila/red/green accents), ≥44 px buttons/inputs, visible focus outlines, `prefers-reduced-motion`, and horizontally scrollable tables for phone-size screens.
  - **Sign in & No access screens:** Email + password sign-in (no sign-up form, no forgot-password link) with plain-language error messages. Signed-in users not present in `public.admins` see `"Your account doesn't have access. Contact the project owner."` + Sign out, and zero run/room data is fetched. Persistent header shows signed-in email + Sign out on every signed-in screen.
  - **Results tab (default):** 4 KPI summary cards (players started, finished + completion %, pass rate, average score / 243); filters for date range (inclusive local start/end of day), status (Finished / In progress / Not finished >24 h), passed (✓ / ✗), and Employee ID / Full name search; table sorted by `started_at` desc with 50 rows/page paging; clickable/keyboard-accessible rows open a detail modal with run metadata, all 5 rooms (points/max, first try, wrong answers, hint/auto, time), and quiz breakdown by topic; **Export CSV** downloads all filtered rows (44 columns including R1–R5 per-room breakdown) in UTF-8 with BOM (`\uFEFF`) for Excel and Arabic names.
  - **Topics tab:** Synced date-range controls + 5 topic cards across finished runs in the date range showing average room % (points/max), % first try, % hint used (with auto-hint slice & count), average time, and quiz % correct with pure HTML/CSS bars.
  - **Room targets tab:** 5 rows (Room 1–5 + topic), `mm:ss` target input + Clear button, validation `0:30`–`120:00` (or blank = No target), per-row Save updating `room_settings` (`target_seconds`, `updated_at`, `updated_by`), last-updated timestamp, and the helper note explaining auto-hint does not affect score.
- **Technical:**
  - Pinned `@supabase/supabase-js@2.120.0` (`dist/umd/supabase.min.js`) from jsdelivr (verified HTTP 200); uses public `SB` config (publishable key only, no secret key).
  - Explicit column selects everywhere (`RUN_COLS` omits `runs.token` to match the `authenticated` column grant), paginated `fetchAll` in 1,000-row chunks.
  - Updated `docs/CODE_MAP.md` (new `admin.html` section), `collab/MEMORY.md` (portal URL + pinned client), `docs/CHANGELOG.md` (`0.5.0`), and `README.md`.
  - `index.html`, database migrations, and `vercel.json` were not modified (`vercel.json` already had `cleanUrls: true` and `/(.*)` `X-Robots-Tag: noindex, nofollow`; `.vercelignore` deploys `index.html` and `admin.html`).

## Acceptance checks
- [ ] `/admin` loads; wrong password shows a clear error. *(Implemented with `friendlyAuthError`; needs live check on preview `/admin`.)*
- [ ] A signed-in non-admin sees "No access" and no data. *(Implemented via `admins` lookup before `loadAdminData()`; needs live check on preview with a non-admin account.)*
- [ ] Admin sees runs, filters and search work, detail panel shows rooms and quiz by topic. *(Implemented with explicit `RUN_COLS`, filters, 50/page paging, and detail modal; needs live check on preview with Claude's test admin + test runs.)*
- [x] CSV export opens in Excel with correct columns and Arabic names display correctly (UTF-8 with BOM). *(Verified in Node: starts with `\uFEFF`, preserves Arabic `"أحمد محمد"`, escapes commas & quotes cleanly, outputs 44 columns across run + R1–R5; live Excel download spot-check on preview optional.)*
- [ ] Topics tab numbers match a manual check on the test data. *(Implemented across finished runs in date range; needs live verification against Claude's test data.)*
- [ ] Room targets save, reload shows the saved value; invalid values are refused; the game reads the new target (BRIEF-004). *(Verified 11 `parseTargetInput` valid/invalid cases in Node; live save/reload + game auto-hint check pending on preview.)*
- [ ] Works in Chrome and Edge at 1366×768; usable on a phone-size window (table scrolls). *(Responsive CSS grids + `.tbl-wrap { overflow-x: auto }` implemented; needs live browser check.)*
- [x] No console errors *(JS syntax verified cleanly via `new Function(...)`; live browser console check pending on preview).*

## How I tested
- **CDN check:** `curl -sI https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.min.js` → `HTTP/2 200`.
- **Node verification on `admin.html`:**
  1. Parsed full inline `<script>` via `new Function(...)` → 0 syntax errors (1,077 lines, 45,527 bytes).
  2. Security & RLS checks: zero secret/service-role keys, zero wildcard `.select("*")`, `RUN_COLS` excludes `token`, pinned `@supabase/supabase-js@2.120.0`, no `signUp()` calls.
  3. `parseTargetInput`: passed 11/11 cases (`""`, `"   "`, `"0:30"`, `"2:30"`, `"120:00"` accepted; `"0:29"`, `"120:01"`, `"2:60"`, `"abc"`, `"-1:00"`, `"90"` rejected).
  4. `runStatus`: passed Finished / In progress (<24 h) / Not finished (>24 h).
  5. `buildCsv`: verified `\uFEFF` UTF-8 BOM, Arabic + quote/comma escaping, and 44 columns (14 run + 30 per-room).
  6. Verified `git diff --stat index.html` is empty (game untouched).
- **Vercel preview:** Pushed `ag/brief-005-admin-portal`, opened PR #8, confirmed preview `READY`.
- **Live Chrome checks:** Deferred to Claude on the preview `/admin` URL (Antigravity Chrome MCP blocked by macOS `EPERM`, see `MEMORY.md` Gotchas).

## Things Claude should look at
- Live check on https://the-carter-file-git-ag-brief-005-adm-bdb380-omarhassan2661-1951.vercel.app/admin:
  - Wrong password error message
  - Non-admin sign-in → "No access" screen, zero data loaded
  - Test admin sign-in → Results KPIs, filters, search, row detail modal (5 rooms + quiz by topic), CSV export, Topics tab bars & numbers, Room targets save + reload + game reading the saved target
  - Confirm `X-Robots-Tag: noindex, nofollow` on `/admin`
- Verify `room_settings` update columns (`target_seconds, updated_at, updated_by`) work smoothly under the `room_settings_admin_update` RLS policy.

## Blocked / questions
- None (known macOS Chrome `DevToolsActivePort` `EPERM` per `MEMORY.md`).

## Suggested follow-ups
- None.

## Proposed decisions
- None.

---

## Claude review
Verdict: **approved** with three fixes Claude made on this branch · 2026-12-11 · Claude. Claude merges PR #8.
Code read: no sign-up form, publishable key only, explicit `runs` columns (no `token`), admin check before any data load, every player-typed value goes through `esc()` before `innerHTML`.
Live checks (Omar's Chrome, signed in as test@vois.com; test data seeded by Claude):
1. Non-admin: signed in before being added to `admins` → "No access" screen, no data (Omar's screenshot).
2. Results: 3 started / 2 finished / 50% pass / avg 162.5 = (205+120)/2 ✓. Arabic name displays correctly. A name `<img src=x onerror=alert(1)>` shows as plain text (no script).
3. Detail panel: rooms (points, first try, wrong, Manual/Auto hint, times 2:30…5:20) and quiz by topic match the seeded data exactly.
4. Topics: all five cards match a hand calculation (room % 77/66/66/71/84, first try, hints incl. auto, avg times 4:35/5:55/7:00/5:10/3:45, quiz %).
5. Room targets: 0:10 refused ("must be between 0:30 and 120:00"); 4:00 saved; the game's `get_room_targets` returns 240 for room 2.
"Total time 0:00" on seeded runs is correct (they were created and finished in the same instant).
Fixes made by Claude:
- CSV export: cells starting with = + - @ (tab, CR) are prefixed with an apostrophe, so player-typed text can't run as an Excel formula.
- Paging: `runs` ordered by `started_at, id` and `run_rooms` by `run_id, room`, so 1,000-row pages never skip or repeat rows.
- Topics tab: added the "Speaking up (quiz only)" card for quiz Q2 (asked in the brief).
Not run live: the CSV download itself (needs a file download on Omar's machine; the builder was unit-tested: BOM, Arabic, quotes, formula guard), Edge, phone-size layout.

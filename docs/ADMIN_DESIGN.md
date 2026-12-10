# Admin design: tracking, admin portal, room target times

_Status: approved by Omar 2026-12-10; backend built and tested by Claude (Supabase project `the-carter-file`, ref `kbcjbzujvvmntdmfqueo`, Frankfurt, free plan). Migrations in `supabase/migrations/`. Covers ROADMAP R-18, R-20, R-21 and decisions D-005, D-009, D-011, D-012, D-013, D-018, D-020._

## What it does
- **Players:** before playing, enter employee ID and name (required, D-012). The game records each room (points, first try, hint used, time) and the final result, and sends them to Supabase.
- **R&C admins:** sign in at `/admin` on the same site. See every run (finished or not), per-topic results, pass rate, and export to CSV. Set a target time per room (D-018): when a player passes it, that room's hint appears automatically. Time never affects the score.
- **Retention:** runs older than 12 months are deleted automatically (D-013).

## Architecture
```
Player browser (index.html)  ──RPC start_run / save_room / finish_run──►  Supabase (Postgres + RLS)
                             ◄──RPC get_room_targets─────────────────────
Admin browser (/admin)       ──Supabase Auth (sign-in) + RLS-protected reads/updates──►
```
- **No server of our own.** The game and portal call Supabase directly with the **publishable (anon) key**. That key is designed to be public; Row Level Security (RLS) is what protects the data. The **secret / service-role key never goes in the repo or the page**.
- **Players cannot read or edit tables.** The anon role gets no table access at all, only `EXECUTE` on four functions. A run can only be updated with the secret `token` returned by `start_run`, so one player can't change another's run.
- **Admins** sign in with Supabase Auth; a user is an admin only if listed in `admins`. RLS lets admins read runs and edit room targets.
- **Open link (D-009):** IDs are self-declared and can be faked. Functions validate lengths and ranges and reject out-of-range scores; we do not verify identity.

## Tables (schema `public`)
| Table | Columns (main) | Notes |
|---|---|---|
| `runs` | `id uuid pk`, `token uuid` (secret), `employee_id text` (1–40), `full_name text` (1–80), `started_at`, `finished_at` null, `score int` 0–243, `passed bool`, `rank text`, `quiz_correct int` 0–10, `quiz jsonb` (per question: topic, correct), `game_version text` | One row per play-through. Unfinished = `finished_at is null`. |
| `run_rooms` | `run_id fk`, `room int` 1–5, `topic text`, `points int`, `max_points int`, `first_try bool`, `wrong_answers int`, `hint_used bool`, `auto_hint bool`, `seconds int`, `completed_at` | PK (`run_id`, `room`). "Results per topic" = this + quiz by topic. |
| `room_settings` | `room int pk` 1–5, `topic text`, `target_seconds int` null | Null = no target. Seeded with 5 rows. |
| `admins` | `user_id uuid pk → auth.users`, `email`, `added_at` | Who may use the portal. Added by Omar in the Supabase dashboard (or by Claude via SQL). |

## Functions (called by the game, `security definer`, anon may execute)
- `start_run(employee_id, full_name, game_version)` → `{run_id, token}`.
- `save_room(run_id, token, room, points, max_points, first_try, wrong_answers, hint_used, auto_hint, seconds)` → upsert one room.
- `finish_run(run_id, token, score, passed, rank, quiz_correct, quiz)` → sets `finished_at`. Rejects if already finished or out of range.
- `get_room_targets()` → `[{room, target_seconds}]`.

## RLS
- `runs`, `run_rooms`: RLS on. `select` only for `auth.uid()` in `admins`. No insert/update/delete policies (writes only through the functions).
- `room_settings`: `select` for admins (the game reads via `get_room_targets()`); `update` for admins.
- `admins`: `select` own row for authenticated users (so the portal can check "am I admin?"); no writes from clients.
- Grants: revoke all on tables from `anon`; grant execute on the four functions to `anon`.

## Retention
`pg_cron` job daily at 03:00: delete `runs` (and their `run_rooms` by cascade) where `started_at < now() - interval '12 months'`. The start form says: "Your ID, name and results are kept for 12 months for compliance training records."

## Game changes (later brief)
- Start screen form (ID + name, required) → `start_run`. If Supabase is unreachable, the player can still play; results are not saved and the end screen says so.
- Per room: time from first entry to evidence collected; `save_room` when the evidence box is collected.
- Auto-hint: on entering a room, start a timer; at `target_seconds` (if set and hint not used), reveal the hint with a gentle "Taking a while? Here's a hint." message. No score change.
- End: `finish_run` on Case Closed.
- Config: Supabase URL + publishable key in one `const SB={url,key}` near the top of the script.

## Admin portal (later brief)
- `/admin` = `admin.html` (separate file; the game stays single-file, D-003). Supabase JS from CDN.
- Sign-in → if not in `admins`, "No access".
- **Results:** table of runs (date, ID, name, status, score, passed, time), filters (date range, finished/unfinished, passed/failed, search ID/name), CSV export.
- **Topics:** per topic: average room points, % first try, % hint used, quiz % correct.
- **Room targets:** five rows, minutes/seconds input, save.

## Build order
1. **Backend** (migrations: tables, RLS, functions, cron, seed) on a new Supabase project. Test with SQL as anon and as admin.
2. **Game hookup** (start form, room saves, finish, auto-hint).
3. **Admin portal**.

## Decided (2026-12-10)
- New free Supabase project (free projects pause after ~1 week without activity; wake it from the dashboard).
- Admins sign in with email + password. Omar creates accounts in Supabase → Authentication → Users; Claude adds them to `admins`. Public sign-up off.
- Claude built the backend; Antigravity builds the game hookup (BRIEF-004) and portal (BRIEF-005).
- Unfinished runs are recorded and shown.
- Supabase security advisor warns that the four game functions are callable without sign-in: intentional (they are the players' only way in, and check the run token and ranges).

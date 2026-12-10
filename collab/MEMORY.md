# MEMORY — shared, stable facts

_Read this instead of re-reading code. Add a line when you learn something that would have saved you time. Remove lines that stop being true. Keep it short: facts, not history (history goes in DECISIONS and CHANGELOG)._

## Project
- Game: *Case Closed*. Repo/folder: `the-carter-file`. Owner: Omar. Client: VOIS Egypt Risk & Compliance (R&C).
- Shared folder: `~/VOIS/Awareness Game/the-carter-file` (macOS). Originals kept untouched in `~/VOIS/Awareness Game/Case Closed Game Summary/`.
- Hosting: Vercel (static, from GitHub `main`; branches get preview URLs). Database: none. Supabase only if a feature needs saved data (see D-005).
- Branding: the VOIS logo is allowed (D-015); everything else stays fictional. Hosting on Vercel Hobby until handover to developers (D-014).
- Language: English UI. Players: everyday staff, not compliance experts. Plain words.

## Access (checked 2026-12-09)
- **Laptop folder:** Claude reaches it through the desktop-app bridge (`device_bash`, mounted at `~/mnt/the-carter-file`); read + edit OK, no delete, so no commits from there. Antigravity works in the folder directly.
- **GitHub:** private repo https://github.com/OmarIbrahimHassan/the-carter-file (owner account `OmarIbrahimHassan`, default branch `main`). Antigravity uses `gh` on the laptop with Omar's login. Claude attaches the repo in its cloud workspace each session (fresh shallow clone, push access to branches) and reads diffs there; GitHub deployment/status APIs are blocked for Claude, so Vercel state comes from the Vercel connector.
- **Vercel:** Hobby account `omarhassan2661-1951`, project `the-carter-file`, Git integration (no `.vercel/` folder). Created 2026-12-09 by Claude through Omar's Chrome (Claude in Chrome; Omar's Vercel login lives there, not in the built-in browser). Production: https://the-carter-file.vercel.app (deploys `main`). Every pushed branch gets a preview (`the-carter-file-<hash>-omarhassan2661-1951.vercel.app`); previews may ask for a Vercel login. Claude reads deployments with the Vercel connector (`open_deployments`, projectId `the-carter-file`, filter by `branch`); it cannot create projects or change settings, so dashboard changes go through Omar's Chrome.
- Vercel only deploys a branch on a push after the project exists: to get a preview for an older branch, push a new commit (Claude's classifier blocks force-push; use an empty commit).

## Supabase (admin part)
- Project `the-carter-file`, ref `kbcjbzujvvmntdmfqueo`, URL https://kbcjbzujvvmntdmfqueo.supabase.co, Frankfurt, free plan (pauses after ~1 week idle). Publishable key `sb_publishable_0N448bKoGATSUN7txYUr-g_rcBiEyhb` (public by design). No secret key anywhere in the repo.
- Tables `runs`, `run_rooms`, `room_settings`, `admins`, all RLS on. Players write only through RPCs `start_run`, `save_room`, `finish_run`, `get_room_targets` (token-checked). Admins read via RLS (`is_admin()`). `runs.token` is never readable. Daily cron deletes runs >12 months.
- Claude owns the schema (Supabase connector). Admin portal lives at https://the-carter-file.vercel.app/admin (`admin.html`, `@supabase/supabase-js@2.120.0` from jsdelivr, explicit column selects excluding `runs.token`, no public sign-up). Add an admin: Omar creates the user in Supabase → Authentication → Users, then Claude runs `insert into public.admins(user_id,email) select id,email from auth.users where email='…'`.

## Tech
- One file, `index.html` (~994 lines, ~174 KB, many long lines). No build step.
- Three.js **0.147.0** from jsdelivr + `examples/js/environments/RoomEnvironment.js`. Fonts: Special Elite, IBM Plex Sans (Google Fonts). Needs internet.
- Everything runs inside one `{ … }` block in a single `<script>`. No modules, no globals except `window.__nb`.
- Sound is fully procedural WebAudio (`SFX`, music themes per room `THEMES[-1..4]`). Voices use `speechSynthesis`, so they differ per browser/OS. Captions and transcripts are always shown.
- Play timer: add `?timer` to the URL to show elapsed time and splits (`TMR`, `tmark()` right after `const $=`; hooks in `enterRoom`, `solve`, `closedOv`). Hidden otherwise.
- Mute state is the only thing saved (`localStorage` key `cc-mute`). Progress is lost on refresh.
- World coordinates: lobby is a circle (radius `LBR`=11.6, centre z `LZ`=4); corridor runs x 14→66 between z 2 and 8; rooms alternate sides (`side:-1` north, `+1` south) at `cx` 20, 29, 38, 47, 56. `r.L(lx,lz)` converts room-local to world.
- Collision: `ok(x,z)` checks walkable `AREAS` and `blocks` rectangles. New furniture in rooms needs `r.block(...)`.
- Camera: orbit (`camYawT`/`camPitchT`/`camDistT`) with wall ray `camRay`. Follow camera eases behind hero (`yaw+π`) while moving forward (`CAM_FOLLOW=2.4`, paused `CAM_PAUSE=2s` after drag or ←/→ `CAM_TURN=1.8` turn); `C` recenters (`CAM_RECENTER=8`, pitch `0.3`); standing still by a non-door interactable for `0.4s` nudges ≤30° (`NUDGE_MAX`) toward it.
- Interactables live in `inter[]` (`clue`, `term`, `box`, `enter`, `exit`, `screen`, `desk`). `vis(it)` decides what can be used where.
- Overlays: `openOv({k:...})` → `renderOv()` switch on `o.k`. Clue mini-games are `mode`s: `pages`, `find`, `tap`, `wall`, `flip`, `magnify`, `diff`, `audio`, `chat`.
- Tracking hookup in `index.html`: `const SB={url,key}` + `TRACK` (in-memory only, never localStorage) + 8 s fail-safe `sbRpc()` calling `start_run`, `get_room_targets`, `save_room`, `finish_run` via plain `fetch`. `QUIZ[k][4]` holds the room topic string.
- Game state is the single object `S`.

## Scoring (must match docs/GAME_DESIGN.md)
- Per clue 3; room fully searched +5; evidence collected +10; first try +5; each connection (`links`) +5.
- Report: timeline +10 (−2 per wrong check), findings +10 (−2 per wrong submit), quiz 10 × 5.
- Wrong decision −3. Room 3 "Help David push it through" −3 and resets the room.
- Total `MAXPTS` = 243, `PASS` = 60% = 146. Ranks: ≥90% Compliance Champion, ≥75% Risk Spotter, ≥pass Risk Aware, else Keep practising.

## Dead or leftover code
- Cleared in BRIEF-002 (0.2.1). Minor leftovers left untouched (outside BRIEF-002 scope): `pen`, `opts[k].c`, `.code` / `.itm .code` CSS.

## Gotchas
- Keyboard: letter keys are read with `keyOf(e)` (physical `e.code`), so WASD/E/C work on Arabic layouts. Use `keyOf(e)` for any new letter shortcut, never `e.key` alone.
- Antigravity can't drive Chrome on this Mac yet (macOS blocks DevToolsActivePort, EPERM), so live preview checks are done by Claude through Claude in Chrome. Claude reads player position by wrapping `THREE.Object3D.prototype.lookAt` (camera target ≈ hero) and simulates keys with `dispatchEvent(new KeyboardEvent(...))`.
- On Vercel preview URLs the Vercel toolbar throws `d.closest is not a function` on synthetic key events: not a game error, not on production.
- Claude's shell on the laptop cannot delete files by default, so `git commit` there leaves `.lock` files. Claude uses `git --no-optional-locks` for reading.
- Merging (D-016): agents merge their own PRs (never push straight to `main`); Claude merges via `gh api -X PUT repos/OmarIbrahimHassan/the-carter-file/pulls/N/merge`. Each merge gets a CHANGELOG entry.
- Claude's small edits (D-008): made in the folder (uncommitted) **and** pushed as a `claude/<slug>` branch from Claude's cloud clone. After Omar merges, Antigravity discards those identical local copies (`git checkout -- <files>`) before `git pull`, or the pull refuses.
- Line numbers in `docs/CODE_MAP.md` drift after edits. Search for the anchor names listed there first.
- Comments in the room builders still use old names ("Procurement team room", "Finance payments desk"); the player-facing names are in `ROOMS[i].place`.

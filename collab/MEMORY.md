# MEMORY — shared, stable facts

_Read this instead of re-reading code. Add a line when you learn something that would have saved you time. Remove lines that stop being true. Keep it short: facts, not history (history goes in DECISIONS and CHANGELOG)._

## Project
- Game: *Case Closed*. Repo/folder: `the-carter-file`. Owner: Omar. Client: VOIS Egypt Risk & Compliance (R&C).
- Shared folder: `~/VOIS/Awareness Game/the-carter-file` (macOS). Originals kept untouched in `~/VOIS/Awareness Game/Case Closed Game Summary/`.
- Hosting: Vercel (static, from GitHub `main`; branches get preview URLs). Database: Supabase, for results and the admin portal only (section below).
- Branding: the VOIS logo is allowed (D-015); everything else stays fictional. Hosting on Vercel Hobby until handover to developers (D-014).
- Language: English UI. Players: everyday staff, not compliance experts. Plain words.

## Access (checked 2026-12-24)
- **Laptop folder:** Claude reaches it through the desktop-app bridge (`device_bash`, mounted at `~/mnt/the-carter-file`); read + edit OK. Deleting (and so any local git update) needs Omar's permission once per session. It has no GitHub login: to update the folder, Claude makes a `git bundle` of `main` in its cloud clone, copies it over and fast-forwards. Antigravity works in the folder directly and can `git pull`.
- **GitHub:** private repo https://github.com/OmarIbrahimHassan/the-carter-file (owner account `OmarIbrahimHassan`, default branch `main`). Antigravity uses `gh` on the laptop with Omar's login. Claude attaches the repo in its cloud workspace each session (fresh shallow clone, push access to branches) and reads diffs there; GitHub deployment/status APIs are blocked for Claude, so Vercel state comes from the Vercel connector.
- **Vercel:** Hobby account `omarhassan2661-1951`, project `the-carter-file`, Git integration (no `.vercel/` folder). Created 2026-12-09 by Claude through Omar's Chrome (Claude in Chrome; Omar's Vercel login lives there, not in the built-in browser). Production: https://the-carter-file.vercel.app (deploys `main`). Every pushed branch gets a preview (`the-carter-file-<hash>-omarhassan2661-1951.vercel.app`); previews may ask for a Vercel login. Claude reads deployments with the Vercel connector (`open_deployments`, projectId `the-carter-file`, filter by `branch`); it cannot create projects or change settings, so dashboard changes go through Omar's Chrome.
- Vercel only deploys a branch on a push after the project exists: to get a preview for an older branch, push a new commit (Claude's classifier blocks force-push; use an empty commit).

## Supabase (admin part)
- Project `the-carter-file`, ref `kbcjbzujvvmntdmfqueo`, URL https://kbcjbzujvvmntdmfqueo.supabase.co, Frankfurt, free plan (pauses after ~1 week idle). Publishable key `sb_publishable_0N448bKoGATSUN7txYUr-g_rcBiEyhb` (public by design). No secret key anywhere in the repo.
- Tables `runs`, `run_rooms`, `room_settings`, `admins`, all RLS on. Players write only through RPCs `start_run`, `save_room`, `finish_run`, `get_room_targets` (token-checked). Admins read via RLS (`is_admin()`). `runs.token` is never readable. Daily cron deletes runs >12 months.
- Claude owns the schema (Supabase connector; if its tools are missing in a chat, Omar turns the connector on). Admin portal lives at https://the-carter-file.vercel.app/admin (`admin.html`, self-hosted supabase-js, explicit column selects excluding `runs.token`, no public sign-up). Add an admin: Omar creates the user in Supabase → Authentication → Users, then Claude runs `insert into public.admins(user_id,email) select id,email from auth.users where email='…'`.

## Tech (1.0)
- Plain ES modules, no build step, Three.js **0.147.0** in `vendor/`. `docs/CODE_MAP.md` says what each file does. Needs a web server locally.
- Results are saved only when the page is on a host in `SAVE_HOSTS` (`js/state.js`). Add the final company address there when the game moves, or nothing is recorded.
- Lighting is baked per vertex into `assets/bake/`. If geometry changes without a new bake, the console says "out of date" and that room uses flat light.
- Quality follows the frame rate (`Q` in `js/play.js`): five levels of resolution and shadow size.
- 2.0: `js/film.js` draws the scene into an off-screen picture and finishes it (only at quality level 2 and up; levels 0 and 1 render directly). New static furniture still needs a bake; things added at run time in `js/mood.js` do not.
- 3.1: a new world = a file like `js/gifts.js` with `prepare()` and `run()`, built with `kit` and `enter({scene,cam,dome,sea,out})` from `js/dream.js`, plus one line in `WORLD` in `js/ui.js`. Worlds must play differently from each other. Previews: `?flight` (Room 1), `?gifts` (Room 2).
- 3.0: `P.take(fn)` hands the picture to another scene (`js/dream.js`) and `P.take(null)` gives it back. Its story waits on the frame clock (`wait`, `until`), never on `setTimeout`, so slow computers stay in step. Leaving the dream always puts the player back where they stood (`leave()`); tests must check the position after it, not only that the scene closed. On previews `?flight` at the end of the address jumps to the flight.
- Interactables live in `inter[]` (`talk`, `clue`, `term`, `box`, `enter`, `exit`, `screen`, `desk`); `vis(it)` decides what can be used where. Panels: `openOv({k:...})`, drawn by `js/panels.js`.
- Letter keys use `keyOf(e)` (physical position). Voices use `speechSynthesis`, so they differ per browser. Captions are always shown.
- Stored on the device: sound, graphics, camera and text-size settings (localStorage) and the run in progress (sessionStorage, no name or ID). From 1.2 also the last 20 finished results (localStorage `cc-results`, numbers and dates only).
- Add `?timer` for the play timer.
- World coordinates: lobby circle radius 11.6, centre z 4; corridor x 11 to 66, z 2 to 8; rooms alternate sides at x 20, 29, 38, 47, 56. `r.L(lx,lz)` converts room-local to world.

- The game and `admin.html` load nothing from outside services except Supabase. The portal uses `vendor/supabase-2.120.0.js` (from npm); to upgrade, replace the file and its name in `admin.html`.
- A run is registered when the player leaves the how-to-play guide, not when the form is sent.

## Scoring (must match docs/GAME_DESIGN.md)
- Per clue 3; room fully searched +5; evidence collected +10; first try +5; each connection (`links`) +5.
- Report: timeline +10 (−2 per wrong check), findings +10 (−2 per wrong submit), quiz 10 × 5.
- Wrong decision −3. Room 3 "Help David push it through" −3 and resets the room.
- Total `MAXPTS` = 243, `PASS` = 60% = 146. Ranks: ≥90% Compliance Champion, ≥75% Risk Spotter, ≥pass Risk Aware, else Keep practising.

## What is fixed to this case today (for D-026, R-34)
- Easy: wording, clues, answers and quiz in `js/content.js`; conversations in `js/story.js`.
- Case text also sits in `js/signs.js` (documents and screens in the world), `js/panels.js` (announcement, call, onboarding request), `js/casefile.js` (people and links) and `js/call.js`. A renamed person or company must be changed in all of them.
- Five rooms is assumed in the code (mostly `js/ui.js`, `js/world.js`), in the admin portal and in the database (`room between 1 and 5`).
- **The database refuses a score above 243.** Adding a clue or a quiz question raises the total, so it needs a migration first or the final result is not saved.
- Furniture and walls need a new bake.

## Gotchas
- `body.big` means Large text. Never write a bare `.big` rule in the CSS; check panels with Large text on before a release.
- Keyboard: letter keys are read with `keyOf(e)` (physical `e.code`), so WASD/E/C work on Arabic layouts. Use `keyOf(e)` for any new letter shortcut, never `e.key` alone. Taken: WASD, E, C, F, N, P, H, B, arrows, Shift, Esc.
- Antigravity can't drive Chrome on this Mac yet (macOS blocks DevToolsActivePort, EPERM), so live preview checks are done by Claude through Claude in Chrome. Claude reads player position by wrapping `THREE.Object3D.prototype.lookAt` (camera target ≈ hero) and simulates keys with `dispatchEvent(new KeyboardEvent(...))`.
- On Vercel preview URLs the Vercel toolbar throws `d.closest is not a function` on synthetic key events: not a game error, not on production.
- On the laptop use `git --no-optional-locks` for reading. Without delete permission, `git commit` leaves `.lock` files.
- Merging (D-016): agents merge their own PRs (never push straight to `main`); Claude merges via `gh api -X PUT repos/OmarIbrahimHassan/the-carter-file/pulls/N/merge`. Each merge gets a CHANGELOG entry.
- Claude's edits: made on a `claude/<slug>` branch in its cloud clone, preview checked, PR merged, then the laptop folder is updated. Don't also edit the folder by hand, or the update is refused.

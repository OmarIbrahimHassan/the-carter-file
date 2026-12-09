# MEMORY — shared, stable facts

_Read this instead of re-reading code. Add a line when you learn something that would have saved you time. Remove lines that stop being true. Keep it short: facts, not history (history goes in DECISIONS and CHANGELOG)._

## Project
- Game: *Case Closed*. Repo/folder: `the-carter-file`. Owner: Omar. Client: VOIS Egypt Risk & Compliance (R&C).
- Shared folder: `~/VOIS/Awareness Game/the-carter-file` (macOS). Originals kept untouched in `~/VOIS/Awareness Game/Case Closed Game Summary/`.
- Hosting: Vercel (static, from GitHub `main`; branches get preview URLs). Database: none. Supabase only if a feature needs saved data (see D-005).
- Language: English UI. Players: everyday staff, not compliance experts. Plain words.

## Tech
- One file, `index.html` (~946 lines, ~170 KB, many long lines). No build step.
- Three.js **0.147.0** from jsdelivr + `examples/js/environments/RoomEnvironment.js`. Fonts: Special Elite, IBM Plex Sans (Google Fonts). Needs internet.
- Everything runs inside one `{ … }` block in a single `<script>`. No modules, no globals except `window.__nb`.
- Sound is fully procedural WebAudio (`SFX`, music themes per room `THEMES[-1..4]`). Voices use `speechSynthesis`, so they differ per browser/OS. Captions and transcripts are always shown.
- Mute state is the only thing saved (`localStorage` key `cc-mute`). Progress is lost on refresh.
- World coordinates: lobby is a circle (radius `LBR`=11.6, centre z `LZ`=4); corridor runs x 14→66 between z 2 and 8; rooms alternate sides (`side:-1` north, `+1` south) at `cx` 20, 29, 38, 47, 56. `r.L(lx,lz)` converts room-local to world.
- Collision: `ok(x,z)` checks walkable `AREAS` and `blocks` rectangles. New furniture in rooms needs `r.block(...)`.
- Interactables live in `inter[]` (`clue`, `term`, `box`, `enter`, `exit`, `screen`, `desk`). `vis(it)` decides what can be used where.
- Overlays: `openOv({k:...})` → `renderOv()` switch on `o.k`. Clue mini-games are `mode`s: `pages`, `find`, `tap`, `wall`, `flip`, `magnify`, `diff`, `audio`, `chat` (+ unused `sum`).
- Game state is the single object `S`.

## Scoring (must match docs/GAME_DESIGN.md)
- Per clue 3; room fully searched +5; evidence collected +10; first try +5; each connection (`links`) +5.
- Report: timeline +10 (−2 per wrong check), findings +10 (−2 per wrong submit), quiz 10 × 5.
- Wrong decision −3. Room 3 "Help David push it through" −3 and resets the room.
- Total `MAXPTS` = 243, `PASS` = 60% = 146. Ranks: ≥90% Compliance Champion, ≥75% Risk Spotter, ≥pass Risk Aware, else Keep practising.

## Dead or leftover code (safe to remove in a cleanup brief)
- `WHERE`, `dynamicHint`, `hintHTML` (returns ""), `gainHint`/`S.hints`, `r.lock`/`S.code` combination lock, clue mode `sum`, `offsite` rooms, `ROOMS[i].hint` (hints actually come from `HINT1`), `tallPlant`, `dchair`, `lamp`, `pendant`, `roomAt`.

## Gotchas
- Claude's shell on the laptop cannot delete files by default, so `git commit` there leaves `.lock` files. Claude uses `git --no-optional-locks` for reading and leaves commits to Antigravity unless delete permission was granted.
- Line numbers in `docs/CODE_MAP.md` drift after edits. Search for the anchor names listed there first.
- Comments in the room builders still use old names ("Procurement team room", "Finance payments desk"); the player-facing names are in `ROOMS[i].place`.

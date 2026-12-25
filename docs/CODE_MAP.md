# CODE_MAP — where things live (2.0)

_One file per job. Search for the names below; most files are short. `admin.html` is separate and was not changed._

| File | What it holds |
|---|---|
| `index.html` | Page structure (score, objective, notebook, phone, panels) and the list of files to fetch early |
| `css/game.css` | All styling. Colours and sizes are variables at the top |
| `js/content.js` | **All case wording and answers**: `ROOMS`, `PLAIN`, `DLG`, `PORTAL`, `CAPS`, `QUIZ`, `ORDER`, `ACTIONS`, `HINT1`, `TLINE`, `ROOMMSG`, `CHECKS0`. Edit content here only |
| `js/state.js` | `S` (game state), scoring (`MAXPTS`, `PASS`, `roomMax`, `rankOf`), saving (`SB`, `SAVE_HOSTS`, `SAVING`, `sbRpc`, `saveRoomResult`), carry on after a refresh (`keep`, `peek`, `restore`) |
| `js/main.js` | Start-up, title screen, starting and resuming a run |
| `js/ui.js` | Score, objective, notebook, phone, hints, markers, prompts, opening and closing panels, moving between rooms (`enterRoom`, `exitRoom`), `use()` |
| `js/learn.js` | How to play: the picture guide (`guide`) and the practice steps and tips (`LESSONS`, `learnTick`) |
| `js/panels.js` | What each panel shows: clue types, evidence board, onboarding request, call, report, quiz, results, menu, past scores |
| `js/play.js` | Renderer, adaptive quality (`Q`), player movement, collision (`ok`, `BLOCKS`), camera, colleagues (`CAST`), what can be used and from where (`REACH`, `LOOK`), camera focus on a clue (`focusOn`) |
| `js/people.js` | Animated people: blending idle, walk and run, blinking, gaze, smile, lip movement |
| `js/story.js` | **Everything colleagues and David say in person** (`LINES`, `DAVID`), names of colleagues (`WHO`), badge texts. Edit here only |
| `js/dream.js` | "Inside the case": the opening, breaking a room apart (`shatter`), the flight (`PTS` is the route, `G1` where the evidence hangs, `SPARK`), the scene with David (`facing`), red strings in Room 1 (`tick`). Wording is `DREAM` in `js/story.js` |
| `js/gifts.js` | "City of gifts", the world of Room 2: the way (`PL` roofs, `cx`/`ry` the ribbon), sky and wrapping patterns (`SKY`), `unfoldable` (the room as a present), strings, `puppet`, `giant`, cutting (`crossing`), `run` (the whole sequence), `stage` (David). Uses `kit` from `js/dream.js`. Wording is `GIFTS` in `js/story.js`. Which room opens which world: `WORLD` in `js/ui.js` |
| `js/casefile.js` | The case board (`board`) and the badges (`badgesOf`, `badgesHTML`) |
| `js/film.js` | The picture effects: contact shadows, glow, colour per place (`MOOD`), background blur. `setFilm(0/1/2)` follows the quality level |
| `js/mood.js` | Sky and city per place (`SKY`), rain, dust, light beams, evening in lobby and corridor |
| `js/call.js` | The live video call on the meeting-room TV |
| `js/world.js` | The building: lobby, corridor, rooms 1 to 5, lights |
| `js/furniture.js`, `js/kit.js` | Furniture and the shape builder behind it |
| `js/signs.js` | Every screen, sign and document in the world, drawn to canvas |
| `js/mats.js`, `js/stage.js` | Surfaces, baked lighting, reflections, glass, view outside |
| `js/audio.js` | Sound effects and music, generated live |
| `assets/` | People, motion, textures, baked light, photos, fonts. Sources and licences in `assets/CREDITS.md` |
| `vendor/` | Three.js r147 and loaders, self-hosted |
| `tools/` | `textures.mjs` draws the surface textures, `bake.mjs` computes the lighting. Not deployed |

## When you change something
- **Case wording:** `js/content.js`, then list it in ROADMAP under "Needs R&C review".
- **Furniture, walls or lights** (`world.js`, `furniture.js`, `kit.js`): re-run `node tools/bake.mjs r1` (or lobby, corr, r2 to r5), or that room falls back to flat light and the console says so. Also check `BLOCKS` and `REACH` in `js/play.js`.
- **A document or screen in the world:** `js/signs.js`, no baking needed.

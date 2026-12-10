# CODE_MAP — where things live in `index.html`

_Line numbers are as of 2026-12-10 (994 lines) and will drift. Search for the **anchor** first, then read only that range. Update this file when code moves._

## Head and HUD
| Lines | Anchor | What |
|---|---|---|
| 1–26 | `<style>` / `:root{--ink` | Base CSS, colour variables, buttons, reduced motion |
| 27–172 | `#tl{position:fixed` | All UI CSS: HUD, score ring, notebook, phone, overlays, clue mini-games, drama, hint pop |
| 173–187 | `<div id="load">` | HUD and overlay DOM: objective, score, hints, notebook, prompt, joystick, phone, `#ov` |
| 189–190 | `three@0.147.0` | Three.js + RoomEnvironment from jsdelivr |

## Content and state (edit content here)
| Lines | Anchor | What |
|---|---|---|
| 194–254 | `const ROOMS=` | The five rooms: date, place, topic, note, instr, `clues{}` (obj, src, mode, key, why…), `deduce`, `opts` (decision; `ok:1` = correct), `card`, `finding`, `lead` |
| 255 | `const ITEMS=` | Item revealed after each room (HTML) |
| 257–263 | `const PLAIN=` | Plain-language topic, summary and rule text per room (merged into ROOMS) |
| 264 | `ROOMS[0].links=` | Clue connections for the evidence board (R1, R5) |
| 265–266 | `const DLG=` | Phone chats with David (rooms 3 and 4; keys are room index 2, 3) |
| 267–273 | `const GAME_VER=` / `const SB=` / `const MAXPTS=` | Game version, Supabase config (`SB`), in-memory `TRACK` state, fail-safe `sbRpc()`, `roomMax()`, `MAXPTS`/`PASS` |
| 274–275 | `allFound`, `nFound` | Room completion checks |
| 276–278 | `const PORTAL=` | Room 3 supplier record tabs (profile, checks, quote) |
| 279 | `const CAPS=` | Room 5 call captions; 4th element `1` marks the line that crosses |
| 280 | `const QUIZ=` | 10 quiz questions: [question, options, correct index, explanation, topic] |
| 281–282 | `const ORDER=`, `const ACTIONS=` | Report step 2 incidents and actions |
| 284 | `const S=` | All game state (including `autoHint`, `roomPts`, `roomStart`, `roomSecs`, `wrongCnt`, `quizLog`) |
| 287–290 | `const TMR=` / `function tmark` | Hidden `?timer` play-time HUD and splits |
| 291–298 | `function award`, `HINT1`, `useHint`, `markFound` | Points pop-ups & per-room point attribution, hint texts (`HINT1`/`useHint` manual + auto), clue found |
| 294–311 | `phoneRender`, `phoneMsg`, `ROOMMSG`, `speakLines` | Phone UI, messages on entering rooms, speech synthesis |
| 312–336 | `function objective`, `hud`, `TLINE`, `notebook` | Objective text, HUD, notebook timeline and deductions |

## 3D world
| Lines | Anchor | What |
|---|---|---|
| 339–346 | `new THREE.WebGLRenderer` | Renderer, scene, camera, lights, shadows |
| 348–378 | `function mat` … `function rugR` | Geometry helpers (`B` box, `C` cylinder, `Sp` sphere, `G` group, `ctex` canvas texture, `plane`, `txt`) and furniture builders |
| 380–479 | `/* ---------- LOBBY` | Round atrium, wall finishes `LSEC`, ceiling, tree, seating, `_VOIS` wall, announcement screen `drawScreen()`, Speak Up desk (`SPA`), reception (`RCA`), passage to offices |
| 480–488 | `// corridor` | Corridor floor, walls with door gaps, light panels |
| 490–510 | `/* ---------- ROOMS` | `roomFrame`, `clueObj`, `evidenceObj` (room shell, door, sign, interactables) |
| 512–527 | `// ROOM 1` | Supplier selection room build |
| 529–540 | `// ROOM 2` | Reception & lounge build |
| 542–552 | `// ROOM 3` | Onboarding office build (workstation = `term`) |
| 554–566 | `// ROOM 4` | Team office build |
| 568–582 | `// ROOM 5` | Meeting room build (TV, invitation, laptop chat, notes) |
| 584–585 | `// guide arrow` | Floating arrow |
| 587–619 | `/* ---------- CHARACTER` | Player character and walk/run animation (`animHero`) |
| 621–643 | `/* ---------- COLLEAGUES` | NPCs (`person`, `npcTick`) |

## Input, loop, sound
| Lines | Anchor | What |
|---|---|---|
| 651–685 | `/* ---------- MOVEMENT` | Walkable areas, collision `ok()`, unlock, `keyOf(e)` keyboard (`C` recenter)/joystick/pointer drag, `findNear`, `label`, `interact` |
| 687–756 | `/* ---------- LOOP` | Main loop: `WALK`/`RUN` & `CAM_*`/`NUDGE_*` constants, substepped collision, follow camera, ←/→ turn, C recenter, look-at nudge, camera wall collision, auto-hint target-time check, glow, guide target |
| 758–822 | `/* ================= SOUND` | `SFX`: effects, procedural music `THEMES`, mute, hint button, drama, `showHint`, phone and sound buttons |

## Overlays and ending
| Lines | Anchor | What |
|---|---|---|
| 824–845 | `/* ================= OVERLAYS` | `openOv`, `flush`, `saveRoomResult`, `closeOv`, `fadeTo`, `enterRoom`, `exitRoom`, `solve`, `bad`, `cardHTML`, `bindCommon` |
| 847–947 | `function renderOv` | Switch on `o.k`: `start` (ID/name form), `reveal`, `screen`, `termlocked`, `reset`, `clue` (all modes), `board`, `box`, `portal` (+ `CHECKS0`), `video`, `desk`, `closed` |
| 949–966 | `function report` | Speak Up desk: timeline, findings, quiz (logs `quizLog` with topics) |
| 968–987 | `function summaryHTML`, `closedOv` | Per-room table, Case Closed screen, once-only `finish_run` call, offline save note, How to report (empty) |
| 989–990 | `openOv({k:"start"})` | Boot (shows start form before play) |

---

# CODE_MAP — `admin.html` (Admin Portal at `/admin`)

_Line numbers as of 2026-12-10 (1,077 lines). Self-contained single file; no build step._

| Lines | Anchor | What |
|---|---|---|
| 1–169 | `<style>` | Styles matching the game (IBM Plex Sans, Special Elite, KPI cards, scrollable tables, topic bars, detail modal, ≥44 px targets, reduced motion) |
| 171–212 | `class="topbar"` / `id="viewSignIn"` / `id="viewNoAccess"` | Persistent header (email + Sign out), loading card, Sign in form (no sign-up), No access screen |
| 214–341 | `id="viewAdmin"` | Tab bar (Results, Topics, Room targets) + all 3 tab panels |
| 343–348 | `id="detailModal"` | Run detail modal (5 rooms table + quiz by topic) |
| 350–385 | `@supabase/supabase-js` | Pinned `@supabase/supabase-js@2.120.0`, `SB` config, `TOPICS`, explicit column lists (`RUN_COLS` excludes `token`), `state` |
| 387–514 | `/* ---------- Formatting` | Date/duration formatting, `parseTargetInput` (0:30–120:00), `runStatus` (>24 h Not finished), `buildCsv` (UTF-8 BOM, per-room columns) |
| 516–615 | `/* ---------- Views & Auth` | View switching, friendly auth errors, paginated `fetchAll`, `loadAdminData`, `handleSession` (`admins` check), `doSignOut` |
| 617–692 | `/* ---------- Results tab` | Filter/search/paging (50/page), 4 KPI summary cards, runs table |
| 694–783 | `/* ---------- Detail modal` | `openDetail` / `closeDetail`: run metadata, 5-room breakdown, quiz by topic |
| 785–863 | `/* ---------- Topics tab` | 5-topic aggregates over finished runs in date range (avg room %, first try %, hint/auto %, avg time, quiz %) + CSS bars |
| 865–927 | `/* ---------- Room targets tab` | 5-row mm:ss target editor, validation, per-row `room_settings` update |
| 929–1075 | `/* ---------- Tabs & events` / `/* ---------- Boot` | Form submit, filter/tab/CSV/modal/target event handlers, initial `getSession()` boot |

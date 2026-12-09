# CODE_MAP — where things live in `index.html`

_Line numbers are as of 2026-12-09 (963 lines) and will drift. Search for the **anchor** first, then read only that range. Update this file when code moves._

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
| 267 | `const MAXPTS=` | Score total and pass mark |
| 268–269 | `allFound`, `nFound` | Room completion checks |
| 270–272 | `const PORTAL=` | Room 3 supplier record tabs (profile, checks, quote) |
| 273 | `const CAPS=` | Room 5 call captions; 4th element `1` marks the line that crosses |
| 274 | `const QUIZ=` | 10 quiz questions: [question, options, correct index, explanation] |
| 275–276 | `const ORDER=`, `const ACTIONS=` | Report step 2 incidents and actions |
| 278 | `const S=` | All game state |
| 280–283 | `const TMR=` / `function tmark` | Hidden `?timer` play-time HUD and splits |
| 285–292 | `function award`, `HINT1`, `markFound` | Points pop-ups, hint texts (`HINT1`/`useHint`), clue found |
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
| 645–677 | `/* ---------- MOVEMENT` | Walkable areas, collision `ok()`, unlock, keyboard (`C` recenter)/joystick/pointer drag, `findNear`, `label`, `interact` |
| 679–747 | `/* ---------- LOOP` | Main loop: `WALK`/`RUN` & `CAM_*`/`NUDGE_*` constants, substepped collision, follow camera, ←/→ turn, C recenter, look-at nudge, camera wall collision, glow, guide target |
| 749–813 | `/* ================= SOUND` | `SFX`: effects, procedural music `THEMES`, mute, hint button, drama, phone and sound buttons |

## Overlays and ending
| Lines | Anchor | What |
|---|---|---|
| 815–834 | `/* ================= OVERLAYS` | `openOv`, `closeOv`, `fadeTo`, `enterRoom`, `exitRoom`, `solve`, `bad`, `cardHTML`, `bindCommon` |
| 836–920 | `function renderOv` | Switch on `o.k`: `reveal`, `screen`, `termlocked`, `reset`, `clue` (all modes), `board`, `box`, `portal` (+ `CHECKS0`), `video`, `desk`, `closed` |
| 922–939 | `function report` | Speak Up desk: timeline, findings, quiz |
| 941–955 | `function summaryHTML`, `closedOv` | Per-room table, Case Closed screen, How to report (empty) |
| 957–958 | `drawScreen();hud()` | Boot |

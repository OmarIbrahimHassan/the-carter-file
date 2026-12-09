# CODE_MAP — where things live in `index.html`

_Line numbers are as of 2026-12-09 (946 lines) and will drift. Search for the **anchor** first, then read only that range. Update this file when code moves._

## Head and HUD
| Lines | Anchor | What |
|---|---|---|
| 1–23 | `<style>` / `:root{--ink` | Base CSS, colour variables, buttons, reduced motion |
| 26–174 | `#tl{position:fixed` | All UI CSS: HUD, score ring, notebook, phone, overlays, clue mini-games, drama, hint pop |
| 175–189 | `<div id="load">` | HUD and overlay DOM: objective, score, hints, notebook, prompt, joystick, phone, `#ov` |
| 191–192 | `three@0.147.0` | Three.js + RoomEnvironment from jsdelivr |

## Content and state (edit content here)
| Lines | Anchor | What |
|---|---|---|
| 196–261 | `const ROOMS=` | The five rooms: date, place, topic, note, instr, `clues{}` (obj, src, mode, key, why…), `deduce`, `opts` (decision; `ok:1` = correct), `hint`, `card`, `finding`, `lead` |
| 262 | `const ITEMS=` | Item revealed after each room (HTML) |
| 265–271 | `const PLAIN=` | Plain-language topic, summary and rule text per room (merged into ROOMS) |
| 272 | `ROOMS[0].links=` | Clue connections for the evidence board (R1, R5) |
| 273–274 | `const DLG=` | Phone chats with David (rooms 3 and 4; keys are room index 2, 3) |
| 275 | `const MAXPTS=` | Score total and pass mark |
| 276–277 | `allFound`, `nFound` | Room completion checks |
| 282–284 | `const PORTAL=` | Room 3 supplier record tabs (profile, checks, quote) |
| 285 | `const CAPS=` | Room 5 call captions; 4th element `1` marks the line that crosses |
| 286 | `const QUIZ=` | 10 quiz questions: [question, options, correct index, explanation] |
| 287–288 | `const ORDER=`, `const ACTIONS=` | Report step 2 incidents and actions |
| 290 | `const S=` | All game state |
| 292–301 | `function award`, `HINT1`, `markFound` | Points pop-ups, hint texts actually shown, clue found |
| 303–320 | `phoneRender`, `phoneMsg`, `ROOMMSG`, `speakLines` | Phone UI, messages on entering rooms, speech synthesis |
| 321–345 | `function objective`, `hud`, `TLINE`, `notebook` | Objective text, HUD, notebook timeline and deductions |

## 3D world
| Lines | Anchor | What |
|---|---|---|
| 348–355 | `new THREE.WebGLRenderer` | Renderer, scene, camera, lights, shadows |
| 357–391 | `function mat` … `function rugR` | Geometry helpers (`B` box, `C` cylinder, `Sp` sphere, `G` group, `ctex` canvas texture, `plane`, `txt`) and furniture builders |
| 393–492 | `/* ---------- LOBBY` | Round atrium, wall finishes `LSEC`, ceiling, tree, seating, `_VOIS` wall, announcement screen `drawScreen()`, Speak Up desk (`SPA`), reception (`RCA`), passage to offices |
| 493–501 | `// corridor` | Corridor floor, walls with door gaps, light panels |
| 503–523 | `/* ---------- ROOMS` | `roomFrame`, `clueObj`, `evidenceObj` (room shell, door, sign, interactables) |
| 525–540 | `// ROOM 1` | Supplier selection room build |
| 542–553 | `// ROOM 2` | Reception & lounge build |
| 555–565 | `// ROOM 3` | Onboarding office build (workstation = `term`) |
| 567–579 | `// ROOM 4` | Team office build |
| 581–595 | `// ROOM 5` | Meeting room build (TV, invitation, laptop chat, notes) |
| 597–598 | `// guide arrow` | Floating arrow |
| 600–632 | `/* ---------- CHARACTER` | Player character and walk animation |
| 634–656 | `/* ---------- COLLEAGUES` | NPCs (`person`, `npcTick`) |

## Input, loop, sound
| Lines | Anchor | What |
|---|---|---|
| 658–690 | `/* ---------- MOVEMENT` | Walkable areas, collision `ok()`, unlock, keyboard/joystick/pointer, `findNear`, `label`, `interact` |
| 692–727 | `/* ---------- LOOP` | Main loop: movement, camera with wall collision, glow, guide target |
| 729–785 | `/* ================= SOUND` | `SFX`: effects, procedural music `THEMES`, mute |
| 786–793 | `$("#hints").onclick` | Hint button, drama ("Evidence found"), phone and sound buttons |

## Overlays and ending
| Lines | Anchor | What |
|---|---|---|
| 795–815 | `/* ================= OVERLAYS` | `openOv`, `closeOv`, `fadeTo`, `enterRoom`, `exitRoom`, `solve`, `bad`, `cardHTML` |
| 817–904 | `function renderOv` | Switch on `o.k`: `reveal`, `screen`, `termlocked`, `reset`, `clue` (all modes), `board`, `box`, `portal` (+ `CHECKS0`), `video`, `desk`, `closed` |
| 906–923 | `function report` | Speak Up desk: timeline, findings, quiz |
| 925–939 | `function summaryHTML`, `closedOv` | Per-room table, Case Closed screen, How to report (empty) |
| 941–942 | `drawScreen();hud()` | Boot |

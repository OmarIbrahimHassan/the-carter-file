# CHANGELOG

_Newest first. One entry per merge to `main`. Version: MAJOR.MINOR.PATCH — minor for new features or content, patch for fixes._

## 3.1.0 preview · 2026-12-25 (not merged)
- **City of gifts**, the world of Room 2. The solved room unfolds like a present. The player runs over the roofs of a city of giant gifts; every gift grabbed makes them faster and ties a string to them, until their feet leave the ground and a giant Sara is holding the strings. They cut themselves free with the mouse or a finger, fall, and run on while gifts are thrown at them, through three gates: assessed, approved, recorded. At the end David hangs on strings nobody else can cut.
- Plays itself if nobody steers, can be skipped at any moment and repeated from the menu, and has its own music that goes out of tune as the strings take over. Less motion shows only the last scene.
- If anything goes wrong inside a world, the player is put back in the room and the game goes on.
- Nothing here changes the score, the saved results or the case wording.

## 3.0.0 preview · 2026-12-25 (not merged)
- **Inside the case.** The game now opens with a ten-second fall through a city tied together with red string. In Room 1 every clue throws a string to the one before. When the room is solved it breaks apart around the player, who then flies along the strings through the evidence, sees David's and Sara's faces join into one, and lands in front of David to break his three excuses with the evidence. Then the room puts itself back together and the case board opens as before.
- Mouse, keys or touch steer the flight, it flies itself if nobody steers, and it can be repeated from the menu. Every part has a Skip button, and people who asked their computer for less motion only get the scene with David.
- The flying is animated from the whole body: arched back, eyes ahead, bent elbows and knees, arms that open in the turns, legs that swing behind, one fist forward at speed, and a landing on one knee.
- New sound and music that follow the speed of the flight. All drawn and played by code.
- Nothing here changes the score, the saved results or the case wording.

## 2.0.1 · 2026-12-25
- Fixed: with Text size set to Large, the text in every panel and the Close button grew to 60 pixels (since 1.0). Large text is now 16% bigger, as intended.

## 2.0.0 · 2026-12-24
- **Picture:** contact shadows, a soft glow round lights, a colour mood per place, and a blurred background while you look closely at a clue or talk to someone. The player now stands to the left, so they no longer cover what they walk towards. Slow computers drop these effects by themselves.
- **Weather and time of day:** each room has its own sky: morning, golden evening, rain on the glass, sunset. The lobby and corridor get later as the case goes on. The city is drawn by code, so its picture file is gone.
- **People:** the five colleagues can be talked to (a speech bubble marks them), and David stops you in the corridor after each of the first four doors. None of it changes the score or gives an answer away.
- **Case board (B, or from the notebook):** a private board with the people, the links between them and the five incidents. It fills in after every room.
- **Report:** the actions are cards to click or drag instead of five drop-down lists. Same answers, same points.
- **Ending:** a short closing film through the five rooms (can be skipped), the score counts up, and six badges that are only for fun. Results are now saved before the film, so leaving early loses nothing.
- Fixed: markers at the edge of the screen were cut off or hidden behind the objective; a room title could stay on screen after skipping its opening shot.
- Case wording, answers, scoring (243, pass 146) and saved data are unchanged.

## 1.2.1 · 2026-12-24
- Admin portal: its data library and fonts are now served from our own address, so `/admin` opens on company networks that block outside sites. Same versions, same look. The game itself is unchanged.

## Notes only · 2026-12-24
- Shared notes brought up to date with the 1.x structure. No change to the game.

## 1.2.0 · 2026-12-24
- Running is faster: 6 m/s in the lobby and corridor and 4.6 in rooms (was 4.2 everywhere), so the captured full run now shows. Nothing was added to the download for it.
- New "How to play" guide with pictures before the start, and behind a Help button (H) at any time. New short practice: walk, look, run, open something, each step waiting until the player has done it, then a few tips in the corridor and Door 1. Both can be skipped.
- New "My scores" on the start screen and in the menu: finished rounds are kept in this browser with the full result. No name or employee ID is stored on the device.
- A run is registered when the guide is finished, not when the form is sent.

## 1.1.0 · 2026-12-23
- Scoring screen: a new "Where you lost points" list names each room, what was lost and why, and adds up to the full amount missing from 243. Room points are shown after penalties, the same figure as in the admin portal. Losing the first-try bonus is now said when it happens. Point values are unchanged.
- Fixed: a refresh right after closing a clue could lose its points, an answered quiz question could be answered a second time, and a room that failed to save is sent again.
- Movement: four captured gaits (walk, brisk walk, jog, run) instead of two sped-up ones, quicker starts and stops, no sideways skating, and slipping along walls instead of sticking.
- Camera: the mouse moves the picture at once, a wider view, and far less moving by itself. "Camera help" can be switched off in the menu.
- Click or tap the floor to walk there, or an object to walk over and open it.

## 1.0.0 · 2026-12-23
- New office: every room rebuilt with natural materials, soft pre-computed light, reflections and a view outside.
- Real people: 12 animated characters with motion-captured movement who blink, look at you and talk. Players choose one of four. David leaves the lobby after his announcement; the meeting-room TV shows the call with all three people.
- Camera moves in on each clue while its panel is open, steers round walls, and opens each room with a short establishing shot.
- New interface in the VOIS style: distance marker to the next goal, "look around" (F), clearer notebook, phone chat, menu with graphics, sound, camera and text size.
- Carry on after a refresh. Preview copies never save results.
- Runs without outside services: engine and fonts are self-hosted.
- Fixed: the results table now adds up to 243 (the five points for connecting evidence in Doors 1 and 5 were missing). Removed the note telling players the quiz is a draft.
- Case wording, answers, scoring and saved data are unchanged.

## 0.5.0 · 2026-12-10
- Added the R&C admin portal at `/admin` (`admin.html`, R-20, R-21, D-012, D-018, D-020): Supabase email/password sign-in with `admins` RLS gate, Results dashboard (KPIs, filters, search, 50-row paging, run detail modal, UTF-8 BOM CSV export), Topics breakdown with bars, and per-room target time editor (`0:30`–`120:00` or No target).

## 0.4.0 · 2026-12-10
- Start-screen sign-in form (Employee ID + Full name required, with 12-month retention notice), Supabase completion tracking (`start_run`, `save_room`, `finish_run`, `get_room_targets`) with offline fail-safe notice, per-question quiz topic mapping, and automatic room hint when a player passes an admin-set target time (R-18, R-21, D-011–D-013, D-018, D-020).

## 0.3.1 · 2026-12-10
- Keyboard controls (WASD, E, C) now work on any keyboard layout, including Arabic: letter keys are read by physical position.

## 0.3.0 · 2026-12-09
- Camera improvements (R-23, D-019): follow camera swings behind the character while moving forward (pauses ~2 s after drag or arrow turns; stays steady on pure strafe/backpedal), ←/→ turn the view, C recenters behind the character, gentle look-at nudge (≤30°) toward nearby clues/desks/screens when standing still (never doors), and updated controls hint.

## 0.2.1 · 2026-12-09
- Internal cleanup, no player-facing change (R-12): removed dead hint helpers/fields, unused combination lock, unused `sum` clue mode, unused `offsite` room branches, and unused furniture builders/helpers (`index.html` −22 lines, −4.2 KB).

## 0.2.0 · 2026-12-09
- Hold **Shift** while moving with WASD or arrow keys to run (about 1.7× walking speed) with a faster run animation; updated the controls hint (R-22).

## 0.1.2 · 2026-12-09
- Hidden play timer for play-time checks (R-10): add `?timer` to the game link to see elapsed time and splits (first entry to each room, evidence box collected, case closed). Normal players see nothing.

## 0.1.1 · 2026-12-09
- Room 3: the portal Quotation tab and review check 5 now show the quote's "Services included" as empty, matching the printed quote (R-01). Check 5 wording needs R&C review.
- Room 5: after marking the call moment, the text now points to the evidence box instead of a "locked credenza" (R-02).

## 0.1.0 · 2026-12-09
- Imported the prototype as `index.html` (unchanged copy of `Case Closed.html`).
- Added the collaboration setup: `AGENTS.md`, `CLAUDE.md`, `collab/` (STATUS, MEMORY, DECISIONS, PROTOCOL, brief and report templates, BRIEF-000), `docs/` (GAME_DESIGN, CODE_MAP, ROADMAP, CHANGELOG), `vercel.json`, `.vercelignore` (only the game is deployed), `.gitignore`.

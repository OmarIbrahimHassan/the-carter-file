# Game design — Case Closed

_Short version of "Case Closed: Game Summary" (9 Dec 2026). The PDF in `../Case Closed Game Summary/` is the original; this file is what agents keep up to date._

## Purpose and audience
A short 3D detective game that teaches regular VOIS Egypt employees to spot five compliance risks and speak up. Requested by Risk & Compliance. Players are everyday staff, not compliance officers.

## Story
The player is one employee. A lobby announcement says Carter Solutions is the new facilities supplier, chosen by David Carter (Facilities Procurement). Its owner, Sara Carter, is his sister. Between 2 March and 2 April the case grows from a hidden family link to a cartel-style call with a competitor. The player walks through five rooms, finds the evidence in each, decides what should have happened, then reports everything at the Speak Up desk.

## Principles
1. **No spying:** every clue sits where a normal employee could see it (shared screen, team board, printer tray, department chat).
2. **No special powers:** the player can't approve, sign or enter restricted areas. With David, the choice is to go along or speak up.
3. **Fictional:** all names, companies and amounts are invented.

## How it plays
- **Start form (required):** Before play begins, players enter their Employee ID (1–40 chars) and Full name (1–80 chars) and see a 12-month retention notice. The game starts a tracked run in Supabase and fetches admin-configured room target times; if Supabase is unreachable, the player can still play and the Case Closed screen notes that results could not be saved.
- Players pick one of four characters on the start screen. The camera moves in on a clue while its panel is open, F lights up what can be inspected, N opens the notebook, P the phone, Esc the menu. A refresh in the same tab offers to carry on.
- Browser game; third-person character; WASD/↑↓ to walk (hold Shift to run), ←/→ to turn, C to recenter, drag to look, scroll to zoom, E to interact, click or tap the floor to walk there or an object to walk over and open it. The camera follows behind while moving forward (pauses ~2 s after drag/arrow turns) and gently nudges (≤30°) toward nearby clues when standing still. Touch: joystick, drag to look, and an Interact button.
- **Lobby:** round VOIS-style atrium (marble, wood slats, red light walls, central tree, `_VOIS` wall). Announcement screen starts the case; Speak Up desk ends it.
- **Corridor:** five doors; each unlocks when the room before is solved.
- **Clues** are small activities (tap a line, flip photos/postcard, magnifier, spot differences, catch a moment in audio, chat replies). Each shows a key fact, some a "why it matters".
- **Evidence box** opens once every clue is found; the player picks what should have happened.
- **Notebook:** deductions, timeline, evidence collected; some rooms ask to connect two clues.
- **Phone:** messages from David and colleagues; in Rooms 3 and 4 the last clue is a chat with David.
- **People (2.0):** Nadia (reception), Laila (finance), Karim (IT), Mona (your team) and Hany (supplier onboarding) can be talked to: one line, two replies, one answer. They set the mood and point to things anyone can look at; they never give an answer or gossip about David. David stops the player in the corridor after Doors 1 to 4 and gets less friendly each time. Never scored.
- **Case board (2.0):** private notes, opened with B or from the notebook, and shown after each room. People, the links between them and the five incidents appear only once the player has found them.
- **Weather and time (2.0):** each room has its own sky, and the lobby and corridor go from morning to evening as evidence is collected.
- **Hints & auto-hint:** one fixed hint per room, on request (no score cost). If an admin has set a target time for a room and the player passes it without having used the hint, the hint appears automatically with a gentle "Taking a while? Here's a hint." prompt (no score change).
- **Tracking:** each completed room saves points, max points, first-try status, wrong-answer count, hint/auto-hint flags, and elapsed seconds via Supabase RPC (`save_room`); Case Closed saves total score, rank, quiz count, and per-question topic results once (`finish_run`).
- **Sound:** a music theme per room, sound effects, spoken voicemails and calls (browser voices) with captions.

## The five rooms

| # | Room | Date | Topic | What happened | Correct decision | Hands over |
|---|---|---|---|---|---|---|
| 1 | Supplier selection room | 2 Mar | Conflict of interest | David recommended his sister's company and declared no conflict | Disclose and step back | Sara's dinner invitation |
| 2 | Reception & staff lounge | 14 Mar | Gifts & hospitality | Dinner + EGP 6,500 VIP pass two days before the 16 Mar decision; not declared | Don't accept until assessed, approved and recorded | Portal record "Fast-track requested" |
| 3 | Supplier onboarding office | 18 Mar | Supplier due diligence | David pushes onboarding in 2 weeks (normal 3 months); no owner, overseas bank, 3/6 docs missing, no services listed for EGP 2.4M/yr | Raise the concern and escalate (wrong choice resets the room) | Portal alert: intermediary contacted David |
| 4 | Team office | 25 Mar | Facilitation payment | David asks the player to hand EGP 3,000 cash to "M."; official fee EGP 1,200 by transfer | Refuse, keep evidence, report | Sara's invite to a call with Omar (NileServ) |
| 5 | Meeting room | 2 Apr | Competition law | Sara (supplies both) sets up a call; NileServ +8% Q3 and a customer split (Delta) | Stop, leave, distance the company, report | Note: go to the Speak Up desk |

Clues per room: R1 4 (+1 connection), R2 4, R3 4 + workstation with 5 yes/no checks, R4 5, R5 4 (+ marking the moment on the call, +1 connection).

## Reporting (Speak Up desk)
1. **Put it in order** (10 pts, −2 per wrong check): pin the five cards 2 Mar → 2 Apr.
2. **Report the findings** (10 pts, −2 per wrong submit): match each incident to its action (cards to click or drag).
3. **Quick questions** (50 pts): 10 new workplace scenarios, 5 pts each, with explanations.

## Scoring
Per clue 3 · room fully searched 5 · evidence 10 · first try 5 · connection 5 · wrong decision −3.
**Total 243 · pass 146 (60%).** Ranks: Compliance Champion ≥90%, Risk Spotter ≥75%, Risk Aware ≥ pass, Keep practising.

## Case Closed screen
First a short film through the five rooms: what was found and what should have happened (approved wording, can be skipped). The result is saved before it starts. Six badges (nothing missed, right first time, on your own, clean report, full marks, good colleague) are for fun and never change the score.

Total, pass/below, rank, quiz score, a list of where points were lost and why, per-room table (clues, evidence, first try, hint, points after penalties), five warning signs, the core advice ("Pause. Do not proceed. Keep the evidence. Ask Compliance or report…"), an empty **How to report** section, Play again / back to lobby (screen now reads CASE CLOSED).

## Content status
- From the briefs: five topics, David and Sara story, red flags, correct responses.
- Written for the prototype, **needs R&C review:** "why it matters" and rule texts; the 10 quiz questions; the "Is the company registered? → yes" check; empty quote in Room 3 (brief said vague); Sara as go-between in Room 5.
- Open: How to report channels (R&C).
- Not included from the briefs: leaderboard, QR follow-up, printed card.

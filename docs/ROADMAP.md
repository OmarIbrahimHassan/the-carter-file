# ROADMAP

_Claude keeps this ordered. IDs never change. Who: C = Claude (small), AG = Antigravity (brief), O = Omar, R&C = Risk & Compliance._

## Now
| ID | Item | Who | Status |
|---|---|---|---|
| R-00 | Bootstrap repo + Vercel (BRIEF-000) | AG + O | waiting |
| R-01 | **Room 3 inconsistency:** the printer quote shows "Services included: EMPTY", but the portal Quotation tab and check 5 say "Facilities services as required" (vague). Pick one (summary says empty) and make all three match | C | on branch `claude/r01-r02-text-fixes`, awaiting merge |
| R-02 | Room 5 call overlay says "Now open the locked credenza"; the object is the "Evidence box" | C | on branch `claude/r01-r02-text-fixes`, awaiting merge |
| R-03 | Agree the first enhancement theme with Omar (pick from "Next") | O | todo |

## Next (candidates — Omar picks)
| ID | Item | Who | Notes |
|---|---|---|---|
| R-10 | Play-time check: time a full run; brief said 15–20 min | O / AG | Decides whether to trim |
| R-11 | Save progress in the browser so a refresh doesn't lose the run | AG | localStorage, no server |
| R-12 | Cleanup of dead code (list in MEMORY) | AG | No behaviour change |
| R-13 | Mobile/touch pass: joystick, overlays, phone on small screens | AG | |
| R-14 | Accessibility pass (keyboard-only overlays, focus order, contrast, screen-reader labels) | AG | |
| R-15 | Performance pass on low-end laptops (shadows, pixel ratio, texture sizes) | AG | |
| R-16 | Visual polish of rooms and characters | AG | |
| R-17 | Arabic version | AG + R&C | Needs translation sign-off, RTL UI |
| R-18 | Completion tracking for R&C (name/ID, score, date) | AG | Supabase, ID + name required at start (D-011, D-012). **After all game edits.** Design brief first |
| R-20 | Admin portal for R&C: sign-in + results dashboard | AG | After R-18 (D-012) |
| R-19 | Offline / LMS package (self-hosted Three.js and fonts; SCORM if R&C uses an LMS) | AG | Ask R&C how staff will open it |

## Needs R&C review (D-007)
- "Why it matters" texts and the long rule texts in `PLAIN`.
- The 10 quiz questions.
- Room 3 check "Is the company properly registered? → Yes".
- Room 3 quote shown as empty (brief said vague). Now consistent in all three places; check 5 answer reworded: "No. The \"Services included\" field is empty, and no scope or sites are given." (R-01)
- Room 5: Sara as go-between for two competitors.
- **Waiting:** the real "How to report" channels.

## Decisions needed
- none open
- Answered 2026-12-09: URL stays open (D-009); tracking wanted (D-010); via Supabase, storing name/ID, score, date, per-topic results (D-011); ID + name, required, admin-portal dashboard, after game edits (D-012); keep 12 months (D-013). Claude pushes `claude/*` branches (D-008).

## Done
- 2026-12-09 · Shared folder, collaboration files, docs (CHANGELOG 0.1.0).

# ROADMAP

_Claude keeps this ordered. IDs never change. Who: C = Claude (small), AG = Antigravity (brief), O = Omar, R&C = Risk & Compliance._

## Now
| ID | Item | Who | Status |
|---|---|---|---|
| R-00 | Bootstrap repo + Vercel (BRIEF-000) | AG + O | waiting |
| R-01 | **Room 3 inconsistency:** the printer quote shows "Services included: EMPTY", but the portal Quotation tab and check 5 say "Facilities services as required" (vague). Pick one (summary says empty) and make all three match | C | todo |
| R-02 | Room 5 call overlay says "Now open the locked credenza"; the object is the "Evidence box" | C | todo |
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
| R-18 | Completion tracking for R&C (name/ID, score, date) | AG | Needs Supabase (D-005) and a privacy decision |
| R-19 | Offline / LMS package (self-hosted Three.js and fonts; SCORM if R&C uses an LMS) | AG | Ask R&C how staff will open it |

## Needs R&C review (D-007)
- "Why it matters" texts and the long rule texts in `PLAIN`.
- The 10 quiz questions.
- Room 3 check "Is the company properly registered? → Yes".
- Room 3 quote shown as empty (brief said vague).
- Room 5: Sara as go-between for two competitors.
- **Waiting:** the real "How to report" channels.

## Decisions needed
- Password-protect the Vercel production URL before sharing with staff?
- Is completion tracking wanted? If yes, what data may be stored?

## Done
- 2026-12-09 · Shared folder, collaboration files, docs (CHANGELOG 0.1.0).

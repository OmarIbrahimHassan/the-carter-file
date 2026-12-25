# ROADMAP

_Claude keeps this ordered. IDs never change. Who: C = Claude (small), AG = Antigravity (brief), O = Omar, R&C = Risk & Compliance._

## Now
| ID | Item | Who | Status |
|---|---|---|---|
| R-36 | "Inside the case": opening, Room 1 breaking apart, flight, David (D-027). Then worlds for Rooms 2 to 5 and the final showdown | C | opening, Room 1 and Room 2 approved by Omar as they are and live (3.1.0). To be enhanced later (R-37). Rooms 3 to 5 and the showdown: not started, wait for Omar |
| R-37 | Enhance the two worlds already made: Room 1 flight and Room 2 city of gifts | O + C | later. Omar says when and what |
| R-35 | R&C feedback on the prototype: story, questions, steps | O + R&C, then C | waiting. Omar shows them 2.0 and brings the changes |
| R-28 | Test 2.0 on a real phone and on a low-end office laptop | O + C | todo. Touch controls are built but not tried on a device |

## Next (candidates — Omar picks)
| ID | Item | Who | Notes |
|---|---|---|---|
| R-27 | Recorded or studio-quality voices for the voicemail, voice note and call | O | Costs money. Browser voices differ per computer |
| R-14 | Accessibility check (keyboard only, focus order, contrast, screen reader) | C | Much of it was done in 1.0; needs a proper check |
| R-13 | Mobile/touch: what is left after 1.0 | C | Decide after R-28 |
| R-34 | Make the game easy to adapt for other teams (D-026): one case file for all text, people and scoring; then swappable rooms and design | C | Plan after R-35 |
| R-32 | Look up a past score by employee ID | O | Not built: with no sign-in, anyone could read a colleague's result (D-024). Needs a decision |
| R-19 | LMS package (SCORM) | AG | Only if R&C moves to an LMS; staff open a link today (D-011) |

## Needs R&C review (D-007)
- **3.1 (live):** the wording in `GIFTS` in `js/story.js`, above all the three gates and their questions ("Assessed: Is it reasonable? Is a decision open?", "Approved: Someone else says yes first.", "Recorded: So anyone can see it."), "Every gift has a string.", "You can't cut them for him. But you can report it.", and Sara shown as a giant puppeteer.
- **3.0 (live):** the wording in `DREAM` in `js/story.js`, above all David's three invented excuses, "He never told anyone.", and the note "You wouldn't confront a colleague like this. In real life, you report it."
- **2.0, new wording:** everything in `js/story.js`: about 20 short conversations with colleagues and David, and the badge texts. Unscored, no answers given.
- 2.0: David confronts the player in person ("I heard you didn't take the envelope"). Check that this pressure is acceptable, and whether a line about protection from retaliation should follow it.
- 2.0: labels on the case board ("Brother and sister", "Dinner and a gift, EGP 6,500", "EGP 3,000 in cash", "Supplies both companies", "The call on 2 April") and "What should have happened" in the closing film. The facts and actions themselves are unchanged.
- 1.0: the quiz no longer tells players "Draft questions written for this prototype, not from the brief." The questions themselves are unchanged and still need approval.
- 1.0: David, Sara and Omar now have faces, and the Family Day photos show them. Check that the casting is acceptable.
- "Why it matters" texts and the long rule texts in `PLAIN`.
- The 10 quiz questions.
- Room 3 check "Is the company properly registered? → Yes".
- Room 3 quote shown as empty (brief said vague). Now consistent in all three places; check 5 answer reworded: "No. The \"Services included\" field is empty, and no scope or sites are given." (R-01)
- Room 5: Sara as go-between for two competitors.
- Start-form retention note: "Your ID, name and results are kept for 12 months for compliance training records." (BRIEF-004)
- Case Closed offline save fallback note: "Your results could not be saved. Please tell Risk & Compliance." (BRIEF-004)
- **Waiting:** the real "How to report" channels.

## Decisions needed
- Before handover/rollout: move off Vercel Hobby? (D-014)
- Answered 2026-12-09: URL stays open (D-009); tracking wanted (D-010); via Supabase, storing name/ID, score, date, per-topic results (D-011); ID + name, required, admin-portal dashboard, after game edits (D-012); keep 12 months (D-013). Claude pushes `claude/*` branches (D-008).

## Done
- 2026-12-24 · 2.0.0 Picture, weather, conversations, case board, closing film (R-33, PR #15).
- 2026-12-24 · 1.2.1 Admin portal no longer needs outside sites (R-31, PR #13).
- 2026-12-24 · 1.2.0 Faster running, how-to-play guide and practice, past scores on the device (R-30, R-25, PR #11).
- 2026-12-23 · 1.1.0 Scoring explained, movement and camera reworked, click to walk (R-29, PR #10).
- 2026-12-23 · 1.0.0 Rebuilt office, people and interface; progress survives a refresh; engine and fonts self-hosted (R-26, R-11, R-15, R-16, R-24, most of R-13, PR #9).
- 2026-12-11 · 0.5.0 Admin portal at `/admin` with results, topics and room target times (R-20, R-21, BRIEF-005, PR #8).
- 2026-12-10 · 0.4.0 Start form, results saved to Supabase, automatic hint (R-18, BRIEF-004, PR #7).
- 2026-12-10 · 0.3.1 Keys work on any keyboard layout (PR #6).
- Dropped: R-10 play-time check, R-17 Arabic version (D-017).
- 2026-12-09 · 0.3.0 Follow camera, ←/→ turn, C recenter, look-at nudge (BRIEF-003, PR #5).
- 2026-12-09 · 0.2.1 Dead code cleanup (BRIEF-002, PR #4).
- 2026-12-09 · 0.2.0 Hold Shift to run (BRIEF-001, PR #3).
- 2026-12-09 · 0.1.2 Hidden play timer `?timer` (R-10 tool), PR #2.
- 2026-12-09 · 0.1.1 R-01 Room 3 quote empty everywhere, R-02 "evidence box", PR #1.
- 2026-12-09 · R-00 Repo + Vercel live at https://the-carter-file.vercel.app (BRIEF-000, REPORT-000 approved).
- 2026-12-09 · Shared folder, collaboration files, docs (CHANGELOG 0.1.0).

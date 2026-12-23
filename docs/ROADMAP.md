# ROADMAP

_Claude keeps this ordered. IDs never change. Who: C = Claude (small), AG = Antigravity (brief), O = Omar, R&C = Risk & Compliance._

## Now
| ID | Item | Who | Status |
|---|---|---|---|
| R-03 | Agree the first enhancement theme with Omar (pick from "Next") | O | todo |

| R-30 | Version 1.2 (D-024): faster running, how-to-play guide and practice (covers R-25), past scores | O | preview ready, waiting for approval |
| R-29 | Version 1.1 (D-023): scoring explained on the final screen; movement, camera and click to walk | C | done 2026-12-23 |
| R-26 | Version 1.0 (D-022): review the preview and approve the merge | O | done 2026-12-23 |

## Next (candidates — Omar picks)
| ID | Item | Who | Notes |
|---|---|---|---|
| R-10 | Play-time check | O | **Dropped 2026-12-09:** per-room time will be set in the admin portal instead (R-21). `?timer` stays as a test tool |
| R-11 | Save progress in the browser so a refresh doesn't lose the run | AG | localStorage, no server |
| R-13 | Mobile/touch pass: joystick, overlays, phone on small screens | AG | Include pinch zoom and a run option on touch |
| R-14 | Accessibility pass (keyboard-only overlays, focus order, contrast, screen-reader labels) | AG | |
| R-15 | Performance pass on low-end laptops (shadows, pixel ratio, texture sizes) | AG | |
| R-16 | Visual polish of rooms and characters | AG | |
| R-18 | Completion tracking for R&C (name/ID, score, date) | C + AG | Backend built (Claude, 2026-12-10). Game hookup **BRIEF-004** |
| R-20 | Admin portal for R&C: sign-in + results dashboard | AG | **BRIEF-005** (after BRIEF-004) |
| R-21 | Per-room target time set by an admin in the portal | AG | Auto-hint in BRIEF-004, editor in BRIEF-005. A target, not a limit: when a player passes it, a hint appears automatically. No effect on score (D-018) |
| R-24 | Self-host Three.js + fonts (company networks may block CDNs) | AG | Parked (D-020) |
| R-25 | "How to play" card at the start | AG | Parked (D-020) |
| R-27 | Recorded or studio-quality voices for the voicemail, voice note and call | O | Costs money. Browser voices differ per computer |
| R-28 | Test on a real phone and on a low-end office laptop | O + C | Touch controls are built but not tried on a device |
| R-19 | Offline / LMS package (self-hosted Three.js and fonts; SCORM if R&C uses an LMS) | AG | Ask R&C how staff will open it |

## Needs R&C review (D-007)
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
- 2026-12-09 · 0.3.0 Follow camera, ←/→ turn, C recenter, look-at nudge (BRIEF-003, PR #5).
- 2026-12-09 · 0.2.1 Dead code cleanup (BRIEF-002, PR #4).
- 2026-12-09 · 0.2.0 Hold Shift to run (BRIEF-001, PR #3).
- 2026-12-09 · 0.1.2 Hidden play timer `?timer` (R-10 tool), PR #2.
- 2026-12-09 · 0.1.1 R-01 Room 3 quote empty everywhere, R-02 "evidence box", PR #1.
- 2026-12-09 · R-00 Repo + Vercel live at https://the-carter-file.vercel.app (BRIEF-000, REPORT-000 approved).
- 2026-12-09 · Shared folder, collaboration files, docs (CHANGELOG 0.1.0).

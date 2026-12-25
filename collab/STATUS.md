# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-25 · by Claude
**Version live:** 2.0.1 at https://the-carter-file.vercel.app (`main`, 2026-12-24). To go back: 1.2.1 is `main` @ `3cd6f9d`, 1.2.0 is `main` @ `b6753d0`, 1.1.0 is `main` @ `7590753`, 1.0.0 is `main` @ `c08bb9f`, 0.5.0 is `87647f3`
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on the game:** claude · 3.0 "Inside the case" preview on `claude/first-five-minutes` · 2026-12-25

## Now
- **3.0 preview "Inside the case" on `claude/first-five-minutes`** (D-027, R-36), not merged: opening fall, Room 1 breaks apart, flight, David. Checked: whole flow, every Skip, reduced motion, phone sizes, Room 1 still saves 37 of 37; about 60 frames a second on Omar's Mac. Not tried on a low-end laptop or a real phone.
- **2.0.0 is live** (D-025, PR #15): picture effects, weather per room, people to talk to, case board, report cards, closing film, badges. Checked locally: full run 243/243, five rooms and the final result saved once each, resume after a refresh, wrong answers cost the same as before, phone sizes.
- 1.2.1: the admin portal no longer needs outside sites (R-31). Tested with every outside site blocked: sign-in, results, CSV download, topics, saving a target, sign out (with sample data, not a real sign-in).
- Game: in two weeks the game went from 0.5.0 to a full rebuild (1.0, D-022), then scoring and controls (1.1, D-023), then guide, practice, past scores and faster running (1.2, D-024).
- Checked 2026-12-24: case wording, answers, quiz and scoring (243 / 146) are identical to 0.5.0; the live site loads 1.2.0 with no errors; notes and tools are not public.
- Results cleaned 2026-12-24: 14 test runs deleted on Omar's yes, 6 kept. First timings from full runs (both on 1.0): 21 and 41 minutes; two other testers stopped in or before Room 2. Watch if testers on 1.2 get further.
- Shared notes refreshed for the new structure, and the laptop folder updated from 0.5.0 to this version.

## Waiting on
- **Omar:** said the 3.0 preview is good as a start (2026-12-25). Still to decide: whether Claude goes on with the world of Room 2, and when 3.0 goes live.
- **Omar:** show 2.0 to R&C and bring back their changes (R-35). They also need to approve the new conversations in `js/story.js`, which are already live.
- **Omar:** finish one full run on 2.0 on the live address and check it shows as Finished in `/admin` (no run since 1.0 has been finished yet); try a phone and a low-end laptop (R-28).
- **Omar:** send Claude the R&C admin emails after creating their users; confirm public sign-up is off.
- **Omar:** decide whether test@vois.com stays an admin (it is the only one).

## Needs review
- none

## Pending commits (uncommitted edits by Claude)
- none

## Next up (top of ROADMAP)
1. R-35 R&C changes, then R-34 plan for making the game easy to adapt.
2. R-28 real phone and low-end laptop.
3. R-27 voices, R-14 accessibility check.

## Blockers / open questions
- "How to report" channels: waiting on Risk & Compliance.
- Free Supabase project pauses after ~1 week idle: wake it from the dashboard; consider Pro before rollout.

---

## Resume prompts

**New Claude conversation (in the Claude project):**
> Resume The Carter File. Read `collab/STATUS.md` and `collab/MEMORY.md` in `~/VOIS/Awareness Game/the-carter-file`, then tell me in 3 lines where we are and what you suggest next.

**New Antigravity conversation:**
> Open the workspace `~/VOIS/Awareness Game/the-carter-file`. Follow AGENTS.md. Read `collab/STATUS.md`, then execute the brief it lists under "Waiting on → Antigravity".

**Antigravity, specific brief:**
> Execute `collab/briefs/BRIEF-NNN-<slug>.md`. Follow AGENTS.md.

# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-24 · by Claude
**Version live:** 1.2.0 at https://the-carter-file.vercel.app (`main`, 2026-12-24). To go back: 1.1.0 is `main` @ `7590753`, 1.0.0 is `main` @ `c08bb9f`, 0.5.0 is `87647f3`
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- **Version 1.2** (D-024) merged to `main` on Omar's approval: faster running, how-to-play guide and practice, past scores on the device.
- **Version 1.1** (D-023) merged to `main` on Omar's approval: scoring explained, movement and camera reworked after the first testers.
- **Version 1.0** (D-022) merged to `main` on Omar's approval. Previews never save results.
- BRIEF-005 (admin portal at `/admin`) is live since 0.5.0; unchanged by 1.0.

## Waiting on
- **Omar:** play 1.2 on the live address once and check the result shows in `/admin`; try it on a phone and a low-end laptop (R-28).
- **Omar:** sign in at https://the-carter-file.vercel.app/admin (test@vois.com) and look around; send Claude the real R&C admin emails after creating their users. Confirm public sign-up is off.
- **Antigravity:** `git checkout main && git pull` before the next brief.

## Needs review
- none (REPORT-005 approved and merged by Claude 2026-12-11)

## Pending commits (uncommitted edits by Claude)
- none

## Next up (top of ROADMAP)
1. R-28 real phone and low-end laptop, then R-27 voices, R-14 accessibility.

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

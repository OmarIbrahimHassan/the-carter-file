# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-10 · by Antigravity
**Version live:** 0.3.1 at https://the-carter-file.vercel.app (`main` @ `50919b2`)
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-004 (start form, Supabase tracking, auto-hint) implemented on `ag/brief-004-game-tracking` (PR #7, Vercel preview READY). Live Supabase RPC smoke test passed (`TEST-BRIEF-004-AG`).
- Claude's pending backend/design/brief files committed as the first commit on `ag/brief-004-game-tracking` (`42fef30`).

## Waiting on
- **Claude:** review `REPORT-004`, verify PR #7 preview in Chrome + Supabase rows (`TEST-BRIEF-004-AG`), and approve for merge (D-016).
- **Antigravity:** merge PR #7 once Claude approves, then execute BRIEF-005 (admin portal).
- **Omar:** in Supabase → Authentication → Sign In / Providers: turn off "Allow new users to sign up". Then create the R&C admin accounts (Authentication → Users → Add user) and send Claude their emails.

## Needs review
- **Claude:** `REPORT-004` — PR #7 (`ag/brief-004-game-tracking`), preview: https://the-carter-file-git-ag-brief-004-gam-436b76-omarhassan2661-1951.vercel.app

## Pending commits (uncommitted edits by Claude)
- none (committed on `ag/brief-004-game-tracking` in `42fef30`; will land on `main` when PR #7 merges)

## Next up (top of ROADMAP)
1. BRIEF-004 game tracking → REPORT-004 review (Claude checks rows in Supabase + plays the preview).
2. BRIEF-005 admin portal → REPORT-005 review.
3. Parked game edits: R-24 self-host libs, R-13 mobile, R-11 save progress, R-25 how-to-play, R-15, R-14.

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

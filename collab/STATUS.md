# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-10 · by Claude
**Version live:** 0.3.1 at https://the-carter-file.vercel.app (`main` @ `50919b2`). **Folder is behind `main`** (PR #6): Antigravity pulls first in its next brief.
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- Live: 0.3.1 (Shift run, cleanup, follow camera, any-layout keys).
- Admin part started (D-020, D-021): Supabase project `the-carter-file` created; tables, RLS, game RPCs and 12-month auto-delete built and tested by Claude (`supabase/migrations/`).

## Waiting on
- **Antigravity:** BRIEF-004 (game: sign-in form, save results, auto-hint). Prompt: `Execute collab/briefs/BRIEF-004-game-tracking.md. Follow AGENTS.md.` Then BRIEF-005 (admin portal) after BRIEF-004 is approved and merged.
- **Omar:** in Supabase → Authentication → Sign In / Providers: turn off "Allow new users to sign up". Then create the R&C admin accounts (Authentication → Users → Add user) and send Claude their emails.

## Needs review
- none

## Pending commits (uncommitted edits by Claude)
- `docs/ADMIN_DESIGN.md`, `supabase/migrations/*`, `.vercelignore` (+supabase/), `collab/briefs/BRIEF-004…`, `BRIEF-005…`, `collab/DECISIONS.md` (D-020, D-021), `collab/MEMORY.md`, `docs/ROADMAP.md`, `collab/STATUS.md`: commit first in BRIEF-004.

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

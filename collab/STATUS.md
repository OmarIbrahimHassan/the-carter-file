# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-23 · by Claude
**Version live:** 0.5.0 at https://the-carter-file.vercel.app (`main` @ `87647f3`)
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** claude · v1 rebuild (branch, waiting for Omar) · 2026-12-23

## Now
- **Version 1.0** (D-022, proposed) is on `claude/v1-rebuild`, not merged. Preview: https://the-carter-file-git-claude-v1-rebuild-omarhassan2661-1951.vercel.app (Vercel login). Play-tested end to end; previews never save results.
- BRIEF-004 (start form, Supabase tracking, auto-hint) merged to `main` (`1eaa711`, v0.4.0 live).
- BRIEF-005 (admin portal at `/admin`, `admin.html`) implemented on `ag/brief-005-admin-portal` (PR #8, Vercel preview READY). `index.html` untouched.

## Waiting on
- **Omar:** play the 1.0 preview and say yes or no to putting it live.
- **Omar:** sign in at https://the-carter-file.vercel.app/admin (test@vois.com) and look around; send Claude the real R&C admin emails after creating their users. Confirm public sign-up is off.
- **Antigravity:** `git checkout main && git pull` before the next brief.

## Needs review
- none (REPORT-005 approved and merged by Claude 2026-12-11)

## Pending commits (uncommitted edits by Claude)
- none

## Next up (top of ROADMAP)
1. BRIEF-005 admin portal → REPORT-005 review → merge (v0.5.0).
2. Parked game edits: R-24 self-host libs, R-13 mobile, R-11 save progress, R-25 how-to-play, R-15, R-14.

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

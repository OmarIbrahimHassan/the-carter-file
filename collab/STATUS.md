# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Antigravity
**Version live:** 0.2.1 at https://the-carter-file.vercel.app (`main` @ `bfae3b8`). Folder is in sync with `main`.
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-003 (follow camera, ←/→ turning, C recenter, look-at nudge) implemented on `ag/brief-003-follow-camera` (PR #5, Vercel preview READY).
- Claude's pending doc edits committed as the first commit on `ag/brief-003-follow-camera` (`f8a62f7`).

## Waiting on
- **Claude:** review `REPORT-003` and test PR #5 preview in Chrome.
- **Antigravity:** merge PR #5 once Claude approves (D-016).

## Needs review
- **Claude:** `REPORT-003` — PR #5 (`ag/brief-003-follow-camera`), preview: https://the-carter-file-git-ag-brief-003-fol-faa0ac-omarhassan2661-1951.vercel.app

## Pending commits (uncommitted edits by Claude)
- none (committed on `ag/brief-003-follow-camera` in `f8a62f7`; will land on `main` when PR #5 merges)

## Next up (top of ROADMAP)
1. BRIEF-003 → REPORT-003 review (Claude tests the preview in Chrome) → merge.
2. Next game edits from Omar; candidates R-11, R-13, R-14, R-15, R-16.

## Blockers / open questions
- "How to report" channels: waiting on Risk & Compliance.
- Tracking (Supabase, ID + name required, admin portal) comes after all game edits (D-012). Keep 12 months (D-013).

---

## Resume prompts

**New Claude conversation (in the Claude project):**
> Resume The Carter File. Read `collab/STATUS.md` and `collab/MEMORY.md` in `~/VOIS/Awareness Game/the-carter-file`, then tell me in 3 lines where we are and what you suggest next.

**New Antigravity conversation:**
> Open the workspace `~/VOIS/Awareness Game/the-carter-file`. Follow AGENTS.md. Read `collab/STATUS.md`, then execute the brief it lists under "Waiting on → Antigravity".

**Antigravity, specific brief:**
> Execute `collab/briefs/BRIEF-NNN-<slug>.md`. Follow AGENTS.md.

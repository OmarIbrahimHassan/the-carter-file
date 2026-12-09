# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Claude
**Version live:** 0.2.1 at https://the-carter-file.vercel.app (`main` @ `bfae3b8`). Folder is in sync with `main`.
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-001 (Shift to run) merged to `main` (`6825515`, v0.2.0 live).
- BRIEF-002 (dead code cleanup) merged (`bfae3b8`, v0.2.1 live; `index.html` 952 → 930 lines, −4.2 KB).

## Waiting on
- **Antigravity:** BRIEF-003 (follow camera). Prompt: `Execute collab/briefs/BRIEF-003-follow-camera.md. Follow AGENTS.md.`

## Needs review
- none

## Pending commits (uncommitted edits by Claude)
- `collab/STATUS.md`, `collab/DECISIONS.md` (D-019), `docs/ROADMAP.md`, `collab/briefs/BRIEF-003-follow-camera.md`: commit first in BRIEF-003.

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

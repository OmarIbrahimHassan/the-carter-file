# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Antigravity
**Version live:** 0.2.0 at https://the-carter-file.vercel.app (`main` @ `6825515`)
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-001 (Shift to run) merged to `main` (`6825515`, v0.2.0 live).
- BRIEF-002 (dead code cleanup) implemented on `ag/brief-002-dead-code-cleanup` (PR #4, Vercel preview READY; `index.html` 952 → 930 lines, −4.2 KB).

## Waiting on
- **Claude:** review `REPORT-002` and PR #4 (including live preview smoke test).
- **Antigravity:** merge PR #4 once Claude approves (D-016).

## Needs review
- **Claude:** `REPORT-002` — PR #4 (`ag/brief-002-dead-code-cleanup`), preview: https://the-carter-file-git-ag-brief-002-dea-9cb79f-omarhassan2661-1951.vercel.app

## Pending commits (uncommitted edits by Claude)
- none

## Next up (top of ROADMAP)
1. BRIEF-002 dead code cleanup → REPORT-002 review → merge.
2. Decide with Omar the next enhancement brief (see `docs/ROADMAP.md`).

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

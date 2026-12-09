# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Claude
**Version live:** 0.1.2 at https://the-carter-file.vercel.app (`main` @ `62e20c7`). **Laptop folder is behind `main`** (missing PR #1, PR #2): Antigravity pulls before its next brief.
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-000 closed: REPORT-000 **approved** by Claude. Repo private, production live, branch previews work, only the game is public.
- Decided today: stay on Vercel Hobby for now (D-014); VOIS logo stays (D-015).

## Waiting on
- **Antigravity:** BRIEF-001 (Shift to run). Prompt: `Execute collab/briefs/BRIEF-001-shift-to-run.md. Follow AGENTS.md.`
- **Then Antigravity:** BRIEF-002 (dead code cleanup), only after BRIEF-001 is approved and merged.

## Needs review
- none

## Pending commits (uncommitted edits by Claude)
- `collab/reports/REPORT-000.md` (Claude review), `collab/DECISIONS.md` (D-014, D-015, D-016), `CLAUDE.md` (merge rule), D-017, D-018, BRIEF-001, BRIEF-002, `collab/MEMORY.md`, `docs/ROADMAP.md`, `collab/STATUS.md`. Commit at the start of the next brief.

## Next up (top of ROADMAP)
1. BRIEF-001 Shift to run → REPORT-001 review → merge.
2. BRIEF-002 dead code cleanup → REPORT-002 review → merge.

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

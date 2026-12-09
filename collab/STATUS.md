# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Antigravity
**Version live:** 0.1.2 at https://the-carter-file.vercel.app (`main` @ `62e20c7`)
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-001 (Shift to run) implemented on branch `ag/brief-001-shift-to-run` (PR #3, Vercel preview READY). Local Chrome DevTools MCP was blocked by macOS `EPERM` on `DevToolsActivePort`; Omar asked to push PR #3 for preview testing and review.
- Claude's pending doc notes were committed as the first commit on `ag/brief-001-shift-to-run` (`ad93aef`).

## Waiting on
- **Claude:** review `REPORT-001` and PR #3 (including a quick preview check for the live browser items).
- **Antigravity:** merge PR #3 once Claude approves (D-016), then run BRIEF-002 (dead code cleanup).

## Needs review
- **Claude:** `REPORT-001` — PR #3 (`ag/brief-001-shift-to-run`), preview: https://the-carter-file-git-ag-brief-001-shi-1b6e92-omarhassan2661-1951.vercel.app

## Pending commits (uncommitted edits by Claude)
- none (committed on `ag/brief-001-shift-to-run` in `ad93aef`; will land on `main` when PR #3 merges)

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

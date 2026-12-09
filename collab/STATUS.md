# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Antigravity
**Version live:** 0.1.0 at https://the-carter-file.vercel.app (`main` @ `e4acb0e`)
**Repo:** https://github.com/OmarIbrahimHassan/the-carter-file (private)
**Lock on `index.html`:** free

## Now
- BRIEF-000 complete: private GitHub repo created and pushed; Vercel project `the-carter-file` live; pending doc edits and `REPORT-000` committed to `main`.
- Claude checked BRIEF-000 steps 7–8: production loads the lobby, no console errors; `collab/`, `docs/`, AGENTS/CLAUDE/README, vercel.json all 404; `X-Robots-Tag: noindex`. Branch `claude/r01-r02-text-fixes` built a preview (READY).

## Waiting on
- **Claude:** review `REPORT-000`.
- **Omar:** review and merge `claude/r01-r02-text-fixes` when happy.

## Needs review
- **Claude:** `REPORT-000` (BRIEF-000 bootstrap repo and hosting).
- **Omar:** branch `claude/r01-r02-text-fixes` (R-01 Room 3 quote empty everywhere, R-02 "evidence box"). 3 lines in `index.html`, JS syntax checked. Preview: https://the-carter-file-ro4fwkz9o-omarhassan2661-1951.vercel.app (verified: new text present, old text gone). Merge when happy. After merge, add CHANGELOG 0.1.1 and Antigravity pulls `main` into the folder (folder `index.html` was not edited: lock held by BRIEF-000).

## Pending commits (uncommitted edits by Claude)
- none

## Next up (top of ROADMAP)
1. Review `REPORT-000` (Claude).
2. Merge `claude/r01-r02-text-fixes` (R-01, R-02) after checking its preview.
3. Decide with Omar the first enhancement theme (see ROADMAP "Now").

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

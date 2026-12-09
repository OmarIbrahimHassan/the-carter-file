# STATUS

_Update this at the start and end of every session or brief. Keep it under one screen._

**Updated:** 2026-12-09 · by Antigravity
**Version live:** none yet (prototype only; not deployed)
**Lock on `index.html`:** antigravity · BRIEF-000 · 2026-12-09

## Now
- Shared folder set up; collaboration files created (see CHANGELOG 0.1.0).
- `index.html` is an unchanged copy of `../Case Closed Game Summary/Case Closed.html`.

## Waiting on
- **Antigravity:** BRIEF-000 — create the private GitHub repo `the-carter-file`, first commit, connect Vercel.
- **Omar:** run BRIEF-000 in Antigravity; then tell Claude the repo URL and the Vercel URL.

## Needs review
- none

## Pending commits (uncommitted edits by Claude)
- none

## Next up (top of ROADMAP)
1. BRIEF-000 bootstrap repo and hosting.
2. Fix the Room 3 quote inconsistency (R-01) and the "locked credenza" text (R-02): small, Claude.
3. Decide with Omar the first enhancement theme (see ROADMAP "Now").

## Blockers / open questions
- "How to report" channels: waiting on Risk & Compliance.
- Is completion tracking needed (would need Supabase)? Ask Omar / R&C.

---

## Resume prompts

**New Claude conversation (in the Claude project):**
> Resume The Carter File. Read `collab/STATUS.md` and `collab/MEMORY.md` in `~/VOIS/Awareness Game/the-carter-file`, then tell me in 3 lines where we are and what you suggest next.

**New Antigravity conversation:**
> Open the workspace `~/VOIS/Awareness Game/the-carter-file`. Follow AGENTS.md. Read `collab/STATUS.md`, then execute the brief it lists under "Waiting on → Antigravity".

**Antigravity, specific brief:**
> Execute `collab/briefs/BRIEF-NNN-<slug>.md`. Follow AGENTS.md.

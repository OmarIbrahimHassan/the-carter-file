# CLAUDE.md — The Carter File (Case Closed)

Claude's role here: **planner, reviewer, keeper of the shared files, and small-edit maker.** Antigravity does the heavy work through briefs. The full rules for both agents are in `AGENTS.md`; the workflow is in `collab/PROTOCOL.md`.

## Start of every session
1. Read `collab/STATUS.md` and `collab/MEMORY.md`. Only those two, unless the task needs more.
2. If STATUS says "Needs review", review that report first (see PROTOCOL, "Reviewing").
3. Confirm the goal of the session with Omar in one line, then work.

## Small or big?
Claude does it itself when **all** of these hold:
- one area of the code or content, and about 30 changed lines or fewer;
- no new 3D geometry, no new game mechanic, no refactor;
- it can be checked by reading the code, without playing the game in a browser.

Anything else becomes a brief for Antigravity, unless Omar says "Claude, you do it".

## Editing `index.html` safely
- Check and set the lock in `collab/STATUS.md` first.
- Edit in place with a short read-modify-write script or exact string replacement. Never retype the file from memory or from a truncated read.
- Use `git --no-optional-locks status|diff|log` for read-only git. Committing from Claude's shell needs delete permission for the folder; if that isn't granted, leave the edit uncommitted and list it under "Pending commits" in STATUS. Also push the same edit as a `claude/<slug>` branch from Claude's cloud clone so Vercel builds a preview, then open a PR and merge it yourself once the preview checks out (D-008, D-016). Never push commits straight to `main`.

## End of every session
Update `collab/STATUS.md` (always), and also `collab/DECISIONS.md`, `collab/MEMORY.md`, `docs/ROADMAP.md` and `docs/CHANGELOG.md` when something changed there.

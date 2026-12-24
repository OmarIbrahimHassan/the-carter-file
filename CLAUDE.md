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

## Editing the game safely
- The game is plain ES modules in `js/` (D-022). Use `docs/CODE_MAP.md` to find the file; case wording is only in `js/content.js`.
- After changing rooms, furniture or lights, re-run `tools/bake.mjs` for that room.
- Check and set the lock in `collab/STATUS.md` first.
- Edit in place with a short read-modify-write script or exact string replacement. Never retype the file from memory or from a truncated read.
- Work on a `claude/<slug>` branch in the cloud clone, check the Vercel preview, open a PR and merge it (D-008, D-016). Never push commits straight to `main`. Then update the laptop folder (how: MEMORY "Access"). On the laptop, use `git --no-optional-locks` for reading.

## End of every session
Update `collab/STATUS.md` (always), and also `collab/DECISIONS.md`, `collab/MEMORY.md`, `docs/ROADMAP.md` and `docs/CHANGELOG.md` when something changed there.

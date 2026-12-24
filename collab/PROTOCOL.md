# Collaboration protocol: Claude ⇄ Antigravity

This folder is both the shared working folder on Omar's laptop and the git repo. Both agents read and write it. The files below are their shared memory, so neither needs a long conversation history.

## The files and who writes them

| File | Purpose | Written by | When |
|---|---|---|---|
| `collab/STATUS.md` | Where things stand right now; the lock; resume prompts | Both | Start and end of every session or brief |
| `collab/MEMORY.md` | Stable facts, architecture summary, gotchas. Read this instead of re-reading code | Both | When a fact is learned that saves the next agent time |
| `collab/DECISIONS.md` | Decision log (append-only, `D-NNN`) | Claude mostly; Antigravity proposes | When a choice is made that others must follow |
| `collab/briefs/BRIEF-NNN-*.md` | Task for Antigravity | Claude | Before handing over big work |
| `collab/reports/REPORT-NNN.md` | What Antigravity did, tests, open questions | Antigravity | At the end of each brief |
| `docs/ROADMAP.md` | Backlog and priorities | Claude | After planning or review |
| `docs/CHANGELOG.md` | What changed, per version | Whoever merges | On merge to `main` |
| `docs/CODE_MAP.md` | What each file does | Whoever moves code | After any change that shifts sections |
| `docs/GAME_DESIGN.md` | The game as designed: story, rooms, scoring | Claude | When the design changes |

Numbers are never reused. BRIEF-007 is answered by REPORT-007.

## The loop

```
Omar asks for something
   │
Claude reads STATUS + MEMORY ──► small? ──yes──► Claude edits, updates STATUS/CHANGELOG
   │                                  
   no (big, or needs a browser)
   │
Claude writes collab/briefs/BRIEF-NNN-slug.md, sets STATUS "Waiting on Antigravity"
   │
Omar pastes into Antigravity:  "Execute collab/briefs/BRIEF-NNN-slug.md. Follow AGENTS.md."
   │
Antigravity: lock → branch ag/brief-NNN-slug → work → test → REPORT-NNN → push → unlock
   │
Omar tells Claude: "Review REPORT-NNN"
   │
Claude reviews report + diff + preview → approve / request fixes (BRIEF-NNN-fix) 
   │
The PR is merged after approval (D-016) → Vercel deploys production → CHANGELOG + STATUS updated
```

## The lock
Only one agent edits the game (`index.html`, `css/`, `js/`, `assets/`) at a time. The lock line in `collab/STATUS.md` reads one of:
- `free`
- `claude · <what> · <date>`
- `antigravity · BRIEF-NNN · <date>`

If you find a lock older than a day with no matching report, ask Omar before breaking it.

## Writing a brief (Claude)
Copy `collab/briefs/_TEMPLATE.md`. A good brief:
- states the **outcome** in player terms ("the player can…"), then the technical goal;
- names the exact data structures and `docs/CODE_MAP.md` sections to touch, so Antigravity reads less;
- lists what must **not** change;
- has **acceptance checks** that can be ticked by playing the game;
- is one sitting of work. Split anything bigger into BRIEF-NNN-a, -b.

Then give Omar the one-line paste prompt.

## Reviewing (Claude)
1. Read `collab/reports/REPORT-NNN.md`.
2. Look at the change: `git --no-optional-locks -C <repo> diff main...ag/brief-NNN-<slug>` (or the GitHub compare page).
3. Check it against the brief's acceptance checks and the game rules in `AGENTS.md`.
4. Write the verdict at the bottom of the report under "Claude review": approved / changes needed (with a list).
5. Update STATUS, and DECISIONS if the work settled something.

## Starting over in a new conversation
Everything needed to resume is in `collab/STATUS.md` under "Resume prompts". Paste the right one into a new Claude chat or a new Antigravity conversation.

# AGENTS.md — The Carter File (Case Closed)

Antigravity loads this file automatically. Claude reads it too. Keep it short and stable; anything that changes often belongs in `collab/STATUS.md` or `collab/MEMORY.md`.

## What this is
*Case Closed* is a single-file 3D browser game (Three.js r147, no build step) that teaches regular VOIS Egypt employees to spot five compliance risks and speak up. The client is Risk & Compliance. The owner is Omar.

## Who does what
- **Claude** plans, writes briefs, reviews, keeps the shared files up to date, and makes small edits.
- **Antigravity** carries out briefs: features, refactors, 3D/visual work, browser testing, git and deployment.
- **Omar** decides. When something is unclear, stop and ask him instead of guessing.

## Read order (saves tokens)
1. `collab/STATUS.md`: where things stand and who holds the lock.
2. `collab/MEMORY.md`: stable facts and gotchas.
3. The brief you were given (`collab/briefs/BRIEF-NNN-*.md`).
4. `docs/CODE_MAP.md`: then read **only the line ranges you need** from `index.html`. Do not read the whole file unless the brief says so.
5. `collab/DECISIONS.md` and `docs/GAME_DESIGN.md` only when the task touches a past decision or the game content.

## How to work a brief
1. Check the lock in `collab/STATUS.md`. If `index.html` is locked by someone else, stop and tell Omar.
2. Set the lock to `antigravity · BRIEF-NNN` and the date.
3. Commit any uncommitted changes you find first, with the message `chore: commit pending edits before BRIEF-NNN`.
4. Work on the branch `ag/brief-NNN-<slug>`. Commit in small steps with messages like `feat(room3): …`.
5. Test in the browser: load the game, play the affected flow, and check the console for errors. Take screenshots of visual changes.
6. Write `collab/reports/REPORT-NNN.md` from the template. Be honest about what you did not finish.
7. Update `collab/STATUS.md`: release the lock, set "Last done", "Needs review: REPORT-NNN".
8. Push the branch. Vercel creates a preview URL; put it in the report.
9. Do not merge to `main`. Claude reviews, then Omar merges (or asks Claude/Antigravity to).

If the brief turns out to be wrong or much bigger than expected, stop, write what you found in the report under "Blocked / questions", and hand back.

## Game rules that must never break
1. **No spying.** The player never searches bags, phones, private email or personal belongings. Every clue sits where a normal employee could see it.
2. **No special powers.** The player cannot approve, sign or enter restricted areas. Their choice is to go along or to speak up.
3. **Fictional.** All names, companies and amounts are invented. Never add real people, real companies, real logos or real reporting channels.
4. **Content is the client's.** New or changed compliance wording (rules, "why it matters", quiz questions, correct answers) is marked `needs R&C review` in `docs/ROADMAP.md`.
5. The "How to report" section stays empty until Risk & Compliance supplies the real channels.

## Code conventions
- One file: `index.html`. No frameworks, no bundler. External scripts only from `cdn.jsdelivr.net` and fonts from Google Fonts.
- Three.js is pinned to **0.147.0** (it uses `examples/js`). Do not upgrade without a decision in `collab/DECISIONS.md`.
- Content lives in data at the top of the script (`ROOMS`, `PLAIN`, `DLG`, `PORTAL`, `CAPS`, `QUIZ`, `ORDER`, `ACTIONS`, `HINT1`). Change content there, not in rendering code.
- Points come from `MAXPTS`/`PASS`. If you change scoring, update `docs/GAME_DESIGN.md` and the scoring section in `collab/MEMORY.md`.
- Keep the existing code style (compact, helpers `B`, `C`, `Sp`, `G`, `ctex`, `plane`, `txt`).
- Accessibility: buttons at least 44px high, visible focus, captions or transcripts for all audio, `prefers-reduced-motion` respected.
- After a change that moves code, update the line ranges in `docs/CODE_MAP.md`.

## Never
- Never commit secrets (Supabase keys, Vercel tokens). Use Vercel environment variables.
- Never delete `collab/` history files. Briefs, reports and decisions are append-only.
- Never rewrite the original files in `../Case Closed Game Summary/`.

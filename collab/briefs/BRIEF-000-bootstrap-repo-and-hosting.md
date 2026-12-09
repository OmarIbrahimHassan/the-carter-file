# BRIEF-000 · Bootstrap the repo and hosting

**From:** Claude · **Date:** 2026-12-09 · **Branch:** `main` (first commit only; this is the one exception to "never push to main")
**Size:** S
**Related:** D-002, D-003, D-004

## Outcome
The folder is a git repo, backed up as the **private** GitHub repo `the-carter-file`, and the game is live on a Vercel URL that redeploys on every push to `main`, with a preview URL for every branch.

## Context
Read `AGENTS.md` and `collab/STATUS.md` first. Do **not** change `index.html` in this brief.

## Steps
1. In the workspace root, check tools: `git --version`, `gh --version`. If `gh` is missing, install it (`brew install gh`). If `gh auth status` is not logged in, stop and ask Omar to run `gh auth login` himself. Never handle his password or token.
2. `git init -b main` (skip if `.git` already exists). Check that `.gitignore` is present.
3. Set the lock in `collab/STATUS.md` to `antigravity · BRIEF-000 · <date>`.
4. First commit of everything: `chore: initial import of Case Closed prototype and collaboration files`.
5. Create and push the repo: `gh repo create the-carter-file --private --source . --remote origin --push`. If the name is taken in Omar's account, stop and ask.
6. Vercel. Ask Omar to do this in the Vercel dashboard (it needs his login): **Add New → Project → Import `the-carter-file`**, Framework preset **Other**, no build command, output directory `.` (root). Wait for him to confirm and send you the production URL.
7. Open the production URL in the browser. Check that the loading screen clears, the lobby renders, you can walk to the announcement screen and open it, and that the console shows no errors.
8. Make a test branch `ag/brief-000-preview-check` with a one-line change to `docs/CHANGELOG.md` only, push it, and confirm Vercel builds a preview URL. Leave the branch open for Claude to see.
9. Write `collab/reports/REPORT-000.md`. Update `collab/STATUS.md`: lock `free`, "Version live: 0.1.0 at <URL>", repo URL, and "Needs review: REPORT-000". Commit and push these doc changes to `main`.

## Must not change
- `index.html` content.
- Anything in `../Case Closed Game Summary/`.

## Acceptance checks
- [ ] `gh repo view the-carter-file` shows **Private**.
- [ ] Production URL loads the game with no console errors.
- [ ] A pushed branch gets its own preview URL.
- [ ] No secrets or tokens committed (`git log -p | grep -i -E "token|secret|key"` finds nothing sensitive).
- [ ] STATUS and REPORT-000 updated.

## Note for Omar
Vercel production URLs are public to anyone who has the link. That is fine for a fictional prototype, but before sharing with staff, decide whether to add password protection (see ROADMAP "Decisions needed").

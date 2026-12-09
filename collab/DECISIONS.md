# DECISIONS — log between Omar, Claude and Antigravity

_Append-only. Never edit an old entry; supersede it with a new one ("Supersedes D-00X"). Antigravity may add entries with status `proposed`; Claude or Omar marks them `accepted` or `rejected`._

Format:
```
## D-NNN · Title
Date · Status (proposed / accepted / rejected / superseded by D-NNN) · Decided by
Context: why this came up.
Decision: what we do.
Consequences: what follows, what to avoid.
```

---

## D-001 · Division of work
2026-12-09 · accepted · Omar
Context: Two agents on one project; tokens and attention are limited.
Decision: Claude plans, writes briefs, reviews and makes small edits. Antigravity does big work (features, refactors, 3D/visual, browser testing, git, deploy). Claude takes big work only when Omar asks.
Consequences: "Small" is defined in CLAUDE.md. Big work always goes through a brief and a report.

## D-002 · Shared folder is the repo; handoff through files
2026-12-09 · accepted · Omar
Context: Both agents can reach Omar's laptop.
Decision: `~/VOIS/Awareness Game/the-carter-file` is the working folder and the git repo. Briefs go in `collab/briefs/`, reports in `collab/reports/`. Omar pastes only a one-line prompt into Antigravity.
Consequences: STATUS, MEMORY and DECISIONS are the shared memory. Conversations can be restarted any time from STATUS.

## D-003 · Keep a single-file game, no build step
2026-12-09 · accepted · Claude (default, revisit if the file becomes hard to work with)
Context: The prototype is one `index.html` that runs in Chrome/Edge.
Decision: Stay single-file for now. Vercel serves it as a static site.
Consequences: Splitting into modules or adding a bundler needs a new decision first.

## D-004 · Private GitHub repo `the-carter-file`
2026-12-09 · accepted · Omar
Context: Omar wants version control and hosting.
Decision: Private repo named `the-carter-file`. `main` = production on Vercel; `ag/brief-NNN-*` branches = previews. Only Omar merges to `main` (or an agent he asks).
Consequences: Antigravity never pushes directly to `main`.

## D-005 · Supabase only when needed
2026-12-09 · accepted · Omar
Context: Omar can give Supabase access.
Decision: No database until a feature needs saved data (for example completion tracking for R&C, or resuming progress).
Consequences: When that happens: one brief that designs the tables and row-level security first; keys live in Vercel environment variables, never in the repo.

## D-006 · Three.js stays at 0.147.0
2026-12-09 · accepted · Claude
Context: The game uses `examples/js` scripts, which were removed in later Three.js versions.
Decision: Keep 0.147.0 pinned.
Consequences: An upgrade means moving to ES modules; that needs its own decision and brief.

## D-007 · Compliance content needs R&C sign-off
2026-12-09 · accepted · Omar (from the game summary)
Context: Rule texts, "why it matters" texts and the quiz were written for the prototype, not by R&C.
Decision: Any new or changed compliance wording is listed in `docs/ROADMAP.md` under "Needs R&C review".
Consequences: The game can ship to a test group with draft wording, but not to all staff.

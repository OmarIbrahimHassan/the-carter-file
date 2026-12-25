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

## D-008 · Claude may push `claude/*` branches for its small edits
2026-12-09 · accepted · Omar (proposed by Claude)
Context: Claude's laptop shell can't delete files, so it can't commit in the folder; today its small edits wait under "Pending commits" for Antigravity. Claude's cloud workspace has push access to the repo's branches.
Decision (proposed): For small edits, Claude also pushes a `claude/<slug>` branch from its cloud clone, so Vercel builds a preview Omar can check. Never `main`. Omar merges.
Consequences: Two copies of the same edit (folder + branch) until merged; Antigravity pulls `main` after Omar merges. Needs Omar's yes before use.

## D-009 · Production URL stays open
2026-12-09 · accepted · Omar
Context: Vercel production URLs are public to anyone with the link.
Decision: No password protection. Anyone with the link can play.
Consequences: Keep everything fictional (no real names, logos, channels). `noindex` header in vercel.json stays so search engines skip it. Any tracking endpoint must expect anonymous and fake submissions.

## D-010 · R&C wants completion tracking
2026-12-09 · accepted · Omar
Context: Answers "Decisions needed" in ROADMAP. Supersedes nothing; triggers D-005.
Decision: Build completion tracking (R-18). Route not chosen yet: Supabase table, or the company LMS via SCORM (R-19) if R&C has one.
Consequences: Before any brief: R&C confirms how staff will open the game and what data may be stored (name/ID, score, date, per-topic results). If Supabase: one design brief for tables + row-level security first, keys in Vercel env vars, insert-only for players.

## D-011 · Tracking goes to Supabase; what we store
2026-12-09 · accepted · Omar (answers from R&C)
Context: Follows D-010. Staff open the game through a plain link (no LMS), so SCORM/R-19 is not the route.
Decision: Completion tracking uses Supabase (D-005 applies). Stored per run: player's name and/or employee ID, score, date, results per topic (the five risk areas).
Consequences: Still open before the design brief: name, ID or both; is entry required to play; who reads the data and how (Supabase dashboard, CSV export, simple R&C page); how long it is kept. The link is open (D-009), so entries are self-declared and can be faked; players get insert-only access, reading is for R&C only.

## D-012 · Tracking details and order of work
2026-12-09 · accepted · Omar
Context: Open points from D-011.
Decision: Store both employee ID and name. Entry is required before play (no skip). R&C reads results in an admin-portal dashboard. Order: finish all game edits first, then tracking + admin portal. Retention: decide later, but before the game goes to all staff.
Consequences: The start screen gains a required ID + name form (part of the tracking brief, not before). The admin portal needs its own sign-in for R&C; it must not be reachable through the open game link without that sign-in. IDs are self-declared (open link, D-009).

## D-013 · Keep tracking data 12 months
2026-12-09 · accepted · Omar
Context: Retention was left open in D-012.
Decision: Tracking records are kept 12 months from the run date, then deleted.
Consequences: The tracking design brief must include the automatic deletion (e.g. a scheduled Supabase job) and say so on the start-screen form.

## D-014 · Stay on Vercel Hobby while the idea is finalised
2026-12-09 · accepted · Omar
Context: Vercel Hobby is meant for personal, non-commercial use; this is a company training game.
Decision: Keep the free Hobby plan during the prototype phase.
Consequences: Revisit hosting (Pro plan or company hosting) when the project is handed to Omar's developers or before rollout to staff.

## D-015 · The VOIS logo stays
2026-12-09 · accepted · Omar
Context: The lobby shows "_VOIS"; the game rules say no real companies or logos, and the link is open (D-009).
Decision: Keep the VOIS logo: it is the client's own internal game. Exception to the "everything fictional" rule for VOIS branding only.
Consequences: Characters, suppliers, competitors and reporting channels stay fictional. No other real company names or logos.

## D-016 · Claude and Antigravity may merge their own pull requests
2026-12-09 · accepted · Omar · Supersedes the "Omar merges" part of D-004 and D-008
Context: Omar merged PR #1 and wants the agents to merge without waiting for him.
Decision: Both agents may merge pull requests into `main` themselves. Still never push commits straight to `main`: work goes on a branch, then a PR, then a merge.
Consequences: Merging = production deploy. Claude merges its small edits once the preview is checked. Antigravity merges a brief's branch only after Claude approves its REPORT. Each merge to `main` gets a CHANGELOG entry. After a merge, the laptop folder is behind `main` until Antigravity pulls.

## D-017 · No Arabic version
2026-12-09 · accepted · Omar
Context: R-17 was a candidate.
Decision: The game stays English-only. R-17 removed from the roadmap.
Consequences: No RTL or translation work.

## D-018 · Per-room target time (later, with the admin portal)
2026-12-09 · accepted · Omar
Context: R-10 play-time check dropped; Omar wants room timing set by an admin.
Decision: An admin sets a target time per room in the portal (R-21). It is a target, not a hard limit. When a player passes it, the room's hint appears automatically. Time never changes the score (total stays 243).
Consequences: Build after the admin portal (R-20). Needs the room's existing hint (`HINT1`) to be triggerable by code; check whether using a hint costs points today before designing it.

## D-019 · Camera: follow by default, arrows turn, C recenters, look-at nudge
2026-12-09 · accepted · Omar (Claude proposed)
Context: Drag-only camera is awkward for non-gamers; S makes the character face the camera.
Decision: Follow camera on by default (no setting). ←/→ turn the view instead of strafing. C recenters. Small look-at nudge (≤30°) toward a clue when standing next to it. No pinch zoom for now. No pointer-lock / first-person mouse look.
Consequences: BRIEF-003. Controls hint changes. Pinch zoom stays a candidate for the mobile pass (R-13).

## D-020 · Start the admin part now
2026-12-10 · accepted · Omar · Supersedes the order in D-012 ("game edits first")
Context: Omar chose the admin side over further game edits (self-hosting libraries, mobile, save progress, how-to-play card, performance, accessibility stay on the ROADMAP).
Decision: Build tracking (R-18), admin portal (R-20) and room target times (R-21) next, following `docs/ADMIN_DESIGN.md`.
Consequences: Backend first (tables + RLS + functions + retention), then game hookup, then portal. The publishable Supabase key may live in the page (it is public by design, RLS protects data); the secret/service-role key never goes in the repo or the page.

## D-021 · Supabase setup for the admin part
2026-12-10 · accepted · Omar
Context: Choices from docs/ADMIN_DESIGN.md.
Decision: New free Supabase project `the-carter-file` (Frankfurt). Admins use email + password; Omar creates accounts in the dashboard, Claude adds them to `admins`; public sign-up off. Claude builds and owns the backend (migrations in `supabase/migrations/`); Antigravity builds the game hookup and the portal. Unfinished runs are recorded.
Consequences: Free projects pause after about a week with no activity (wake from the dashboard; consider Pro before rollout). Any schema change goes through Claude as a new migration file.


## D-022 · Version 1.0: rebuilt office, people and interface, split into several files
2026-12-23 · accepted · Omar (approved the merge on 2026-12-23)
Context: Omar asked for major improvements to everything: performance, gameplay, design, character motion and realism. The single file could not hold animated people or prepared lighting.
Decision: Keep Three.js 0.147 (D-006) and no build step, but replace the single file (D-003) with plain ES modules plus self-hosted engine, fonts and assets. Use the Microsoft Rocketbox characters and motion capture (MIT). Lighting is computed ahead of time and stored with the rooms. Results are written only from the live address, so previews never touch real records. Progress survives a refresh in the same tab (sessionStorage); the name and employee ID are never stored on the device.
Consequences: The game needs a web server to run locally (opening the file directly no longer works). Case wording, answers, scoring and the saved data are the same as 0.5.0. Covers R-11, R-14 to R-16, R-24, R-25 and most of R-13.

## D-023 · Controls after the first testers: click to walk, calmer camera
2026-12-23 · accepted · Omar (approved the merge on 2026-12-23) · Adjusts D-019
Context: A tester said the motion or controls feel a bit off, and Omar asked for a better experience. Measured in 1.0: 305 leg steps a minute when running, a quarter of a second between the mouse and the picture, and a camera that turned by itself (24 degrees on average) at every clue.
Decision: Speeds 2.0 m/s in rooms, 2.3 in the lobby and corridor, 4.2 running, each with a gait captured near that speed. The mouse is direct. The nudge from D-019 stays, but only brings in a clue that is at the edge of the picture. Add click or tap to walk. Add "Camera help" on or off.
Consequences: Keyboard and stick controls stay the same, so nobody has to learn anything new.

## D-024 · Help for people who don't play games, past scores on the device, faster running
2026-12-24 · accepted · Omar (asked for all three; approved the merge on 2026-12-24)
Context: Omar played 1.1. Running looked slow, the how-to was not enough for non-gamers, and a result could not be found again after leaving it.
Decision: Run at 6 m/s (4.6 in rooms) with the captured full run. A four-page picture guide and a practice that waits for the player. Finished rounds are kept in localStorage (last 20, numbers and dates only).
Consequences: Past scores show only in the same browser. A look-up by employee ID was not built: the game has no sign-in, so anyone could read a colleague's result. That needs a decision by Omar and a database change.

## D-025 · Version 2.0: picture, living office, case board, closing film
2026-12-24 · accepted · Omar (asked for it; approved the merge on 2026-12-24, before R&C has read the new conversations)
Context: Colleagues liked the prototype. Omar asked for much better gameplay, art and experience without a noticeably bigger download.
Decision: Draw everything new by code (post-processing in `js/film.js`, sky, rain, dust and light beams in `js/mood.js`) instead of adding files. Add conversations and a private case board. Keep case wording, answers, scoring and saved data as they are; badges never touch the score.
Rejected: an evidence wall in the public lobby (showing a case to colleagues is poor confidentiality practice), and letting colleagues give away clues or gossip about David.
Consequences: About 50 lines of new dialogue need R&C approval (all in `js/story.js`). To go back: 1.2.1 is `main` @ `3cd6f9d`.

## D-026 · Direction: a game that can be changed easily for any team
2026-12-24 · accepted as a goal, design still to be agreed · Omar
Context: Omar will show the prototype to R&C and bring back changes to the story, questions or steps. He hopes the game becomes something that can be adapted to any team's request, in story and in 3D design.
Decision: New work should move case-specific text and settings out of the code, not add more. How far to go (R-34) is planned after R&C's first round, because their changes show what really needs to be easy to change.
Consequences: See "What is fixed to this case today" in MEMORY.

## D-027 · The wow comes first: half the game happens "inside the case"
2026-12-25 · accepted "as a start", not live yet · Omar
Context: Most staff are Gen Z. For the prototype Omar wants people to be impressed as much as possible; details of the game come later.
Decision: Each risk gets an impossible world that opens when its room is solved. First built: the opening and the world of Room 1 (`js/dream.js`). It happens only in the player's head and says so, because in real life you report a colleague and do not confront him. Never scored, always possible to skip.
Consequences: If Omar likes it, Rooms 2 to 5 get their own worlds and the end gets a showdown (R-36). New wording is in `DREAM` in `js/story.js`.
Update 2026-12-25: Omar approved going on. Each world must play differently: Room 1 flies, Room 2 (`js/gifts.js`) runs, gets tied up, cuts itself free and then refuses. Worlds are built and shown one at a time.

## D-028 · The worlds of Room 1 and Room 2 are approved for now and go live
2026-12-25 · accepted · Omar
Context: Omar asked to deploy what is made for now and mark it as approved, until the two games are enhanced later.
Decision: 3.0 and 3.1 go live together as 3.1.0. The opening, the flight (Room 1) and the city of gifts (Room 2) stay as they are until Omar opens R-37.
Consequences: This is Omar's approval of the game, not R&C's approval of the wording. The new lines stay under "Needs R&C review" in ROADMAP. Rooms 3 to 5 have no world yet.

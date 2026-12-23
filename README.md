# The Carter File — *Case Closed*

A short 3D browser detective game that teaches VOIS Egypt employees to spot five compliance risks and speak up. Built for Risk & Compliance. All names, companies and amounts are fictional.

## Run it
Run any static web server in this folder, for example `python3 -m http.server`, and open the address it prints. Opening `index.html` directly does not work. Or use the Vercel URL in `collab/STATUS.md`.

## Repo map
```
index.html, css/, js/      the game (plain modules, Three.js 0.147, no build step)
assets/, vendor/           people, textures, light, photos, fonts, engine (licences in assets/CREDITS.md)
tools/                     scripts that make the textures and the lighting (not deployed)
admin.html                 R&C admin portal served at /admin (results, topics, CSV, room targets)
AGENTS.md                  standing rules for Antigravity (auto-loaded) and Claude
CLAUDE.md                  Claude's role and session routine
vercel.json / .vercelignore  hosting: only the game and /admin portal are deployed
collab/
  STATUS.md                where we are, the edit lock, resume prompts
  MEMORY.md                stable facts and gotchas (read before code)
  DECISIONS.md             decision log, append-only
  PROTOCOL.md              how Claude and Antigravity hand work back and forth
  CLAUDE_PROJECT_INSTRUCTIONS.md  text pasted into the Claude project settings
  briefs/                  BRIEF-NNN: tasks for Antigravity
  reports/                 REPORT-NNN: what Antigravity did
docs/
  GAME_DESIGN.md           the game as designed
  CODE_MAP.md              what each file does
  ROADMAP.md               backlog and priorities
  CHANGELOG.md             what changed per version
```

## Branches
`main` = production (Vercel). `ag/brief-NNN-*` = Antigravity work, each with a Vercel preview URL. Merge after Claude's review.

# REPORT-002 · Remove dead code

**From:** Antigravity · **Date:** 2026-12-09 · **Branch:** `ag/brief-002-dead-code-cleanup` · **Commits:** `12f97aa..4438ec8` (+ this report commit)
**PR:** https://github.com/OmarIbrahimHassan/the-carter-file/pull/4
**Preview URL:** https://the-carter-file-git-ag-brief-002-dea-9cb79f-omarhassan2661-1951.vercel.app (Vercel status: `READY`)
**Result:** partly done (all 5 grouped cleanup commits, docs, static/data-integrity checks, PR #4, and Vercel preview complete; live browser playthrough not run locally because macOS blocks Chrome DevTools MCP with `EPERM`, see `MEMORY.md` Gotchas)

## What changed
- **Player-facing:** None — identical gameplay, texts, clues, rooms, hints, sounds, `?timer`, Shift-to-run, and scoring (243 / 146).
- **Technical (`index.html` size: 952 lines / 171,964 bytes → 930 lines / 167,711 bytes; −22 lines, −4,253 bytes):**
  1. `12f97aa` **Hints cleanup:** removed `dynamicHint`, `hintHTML` (and 4 call sites in `renderOv`), `gainHint`, `S.hints`, `ROOMS[i].hint` (all 5 rooms), dead `#hb` binding in `bindCommon`, dead `n==="hint"` branch in `flush`, and unused `.hint` CSS. Kept `HINT1`, `S.hintUsed`, `S.hintTxt`, `useHint`, `#hints`, `#nbHint`, `#hintpop`, and `SFX.hint()`.
  2. `8f8fca7` **Combination lock cleanup:** removed `S.code`, unreachable `r.lock && !S.code[i]` overlay branch, and `#codeGo`/`#codeIn` handler.
  3. `7d7717f` **`sum` mode cleanup:** removed unreachable `c.mode==="sum"` branch, `#sumGo`/`#sumIn` handler, and now-unused `.lockbox` CSS.
  4. `e8edd11` **`offsite` cleanup:** simplified unused `r.offsite` ternaries in `objective`, `roomFrame`, and `enterRoom`.
  5. `32b5480` **Unused builders & helpers cleanup:** removed `WHERE`, `tallPlant`, `dchair`, `function lamp`, `pendant`, and `roomAt` (door status indicator `d.lamp` in `roomFrame`/`unlock` kept intact).
  6. `4438ec8` **Docs:** updated `docs/CODE_MAP.md` (930-line ranges, added `?timer` row, removed dead entries), `collab/MEMORY.md` (cleared dead-code list, updated line/size estimate and clue mode list), and `docs/CHANGELOG.md` (added `0.2.1`).

## Acceptance checks
- [ ] Full playthrough from lobby to Case Closed works, including Room 3 reset ("Help David push it through") and every clue mini-game type used. *(Data integrity of all 5 rooms, 9 active clue modes, links, and deductions verified in Node; live browser playthrough pending on preview due to macOS Chrome `EPERM`.)*
- [ ] Hint button still works in a room; `?timer` still shows the timer. *(`HINT1`, `S.hintUsed`, `S.hintTxt`, `useHint`, `#hints`, `#nbHint`, `TMR`, and `tmark` verified intact in code; live browser check pending on preview.)*
- [x] Maximum score still 243 and pass mark 146 (`MAXPTS = 243`, `PASS = 146` evaluated directly from `index.html` in Node).
- [ ] No console errors on load or during the playthrough. *(JS syntax verified via `new Function(...)` in Node after every commit; live browser console check pending on preview.)*
- [x] Each removed name has zero remaining references (verified by automated search below).
- [x] CODE_MAP and MEMORY updated; file size before/after in this report (`952` → `930` lines; `171,964` → `167,711` bytes).

## How I tested
- **Before merging PR #3:** Committed Claude's review verdict + notes on `ag/brief-001-shift-to-run` (`6bcaf1b`), merged PR #3 into `main` (`6825515`), pulled `main`, and branched `ag/brief-002-dead-code-cleanup`.
- **Per-commit syntax verification:** Parsed the full `<script>` block with `new Function(...)` in Node after each of the 5 removal commits — all passed.
- **Zero-reference search on final `index.html`:**
  ```text
  Removed check [WHERE]: 0 hits []
  Removed check [dynamicHint]: 0 hits []
  Removed check [hintHTML]: 0 hits []
  Removed check [gainHint]: 0 hits []
  Removed check [S.hints / hints:]: 0 hits []
  Removed check [r.lock / S.code / code:]: 0 hits []
  Removed check [mode sum / sumIn / sumGo]: 0 hits []
  Removed check [offsite]: 0 hits []
  Removed check [ROOMS[i].hint]: 0 hits []
  Removed check [tallPlant]: 0 hits []
  Removed check [dchair]: 0 hits []
  Removed check [function lamp / lamp(]: 0 hits []
  Removed check [pendant]: 0 hits []
  Removed check [roomAt]: 0 hits []
  ```
- **Data integrity & live symbols check (Node):** Confirmed `MAXPTS = 243`, `PASS = 146`, all 9 used clue modes (`audio`, `chat`, `diff`, `find`, `flip`, `magnify`, `pages`, `tap`, `wall`) have live handlers, all `links` and `deduce` clue IDs resolve cleanly, and `HINT1`, `S.hintUsed`, `S.hintTxt`, `useHint`, `#hints`, `#nbHint`, `TMR`, `tmark`, `WALK=3.8,RUN=6.5` are intact.
- **Vercel preview:** Pushed `ag/brief-002-dead-code-cleanup`, opened PR #4, confirmed Vercel preview built cleanly (`READY`).
- **Live browser playthrough:** Not run locally (macOS blocks Chrome `DevToolsActivePort` with `EPERM`, per `MEMORY.md` Gotchas); ready for Claude's preview check.

## Things Claude should look at
- Quick live check on the Vercel preview (https://the-carter-file-git-ag-brief-002-dea-9cb79f-omarhassan2661-1951.vercel.app) for load, console errors, hint button, `?timer`, and a room/box flow before approving PR #4 for merge (D-016).
- Note on `bindCommon()` (`index.html` L802): removed the dead `#hb` listener while keeping the live `#cont` binding (`cardHTML` continue button on revisited solved rooms); call sites still pass `bindCommon(i)` which is harmless in JS.
- Note on `d.lamp`: the unused floor-lamp furniture helper `function lamp(...)` was removed while the door indicator LED (`const lamp=Sp(...)` / `d.lamp`) was kept intact.

## Blocked / questions
- None (aside from the known macOS Chrome `DevToolsActivePort` `EPERM` noted in `MEMORY.md`).

## Suggested follow-ups
- Minor leftovers spotted outside BRIEF-002's candidate list and left untouched on purpose (noted in `MEMORY.md`): `const pen=n=>award(-n,"");` (unused helper), `opts[k].c` numeric codes on decision options (unused), and `.code` / `.itm .code` CSS rules (unused).

## Proposed decisions
- None.

---

## Claude review
Verdict: **approved** · 2026-12-09 · Claude. Antigravity merges PR #4.
Code read: all 5 groups are clean removals. Checked the risky ones: `flush` no longer handles `"hint"`, and nothing pushes `"hint"` into `S.pend` (only numeric awards remain); `hintHTML` always returned "" so its call sites changed nothing; `offsite` was never set on any room; no `lock:` or `needs2` data left. JS syntax OK.
Live checks on the preview (Omar's Chrome, simulated keys):
1. Load: lobby renders, controls hint shows "Shift to run", score ring 0 / 243, pass 146; `?timer` shows the clock. No game errors in the console (only the Vercel preview toolbar's known `d.closest` noise).
2. Lobby screen → "Visit the Supplier selection room" → walked/ran to Door 1 → entered Room 1; timer logged "In R1".
3. Hint button: "Hint ready" → tap → "Show hint", and the Family Day hint appears in the notebook.
4. Clue flow: Selection pack (tap mode) → correct sentence → close → score 0 → 3, notebook "Clues found 1/4" (pending-points path through the simplified `flush` works).
5. Not run live: full playthrough to Case Closed and the Room 3 reset. Accepted on code reading: none of the removed code sits on those paths.
Leftovers noted in the report (`pen`, `opts[k].c`, `.code` CSS): fine to leave; fold into any later cleanup.

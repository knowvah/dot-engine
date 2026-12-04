# Mission: issue #298: admit graphviz 16.1.2's regression inputs to the corpus

## Objective

ADR-0004 (#297) moved the oracle to graphviz 16.1.2 and set the seven inputs
16.1.2's `tests/` adds aside as `pending-input` in `MANUAL_QUARANTINE`
(`test/corpus/enumerate.ts:207-215`). This mission admits them, corrects six stale
`oracle-crash` reasons the maintainer found on the way, ports upstream's inline
`test_2874` sources as a pinned test, and confirms the issue's two "no port
change" claims (`build_ranks` `d4bffbb00`, `makeCompoundEdge` `2ffee4000`).

Done means:

1. The manifest admits `2745`, `2762`, `2762_1`, `2764`, `2764_1`, `2870_3`
   and the six stale entries; `2760` is `oracle-crash`; no id is added, removed
   or renamed (T1).
2. Every admitted id is classified against native 16.1.2 carried, and each
   divergence is assigned to an issue (T2).
3. The two upstream fixes are pinned by tests that equal native (T3).
4. `docs/known-divergences.md` says what was admitted and lists the new
   render-skip and pending-port rows (T4).
5. Gates green, one squashed commit (T5).

**Only one `src/` file is added**, a test (AD-3). A port divergence found here is
filed, not fixed (AD-6).

**Measured at planning** on base `c00c50a2` ([harness/planning-smoke.md](harness/planning-smoke.md)):
`2762`, `2762_1`, `2764`, `2764_1` and both `test_2874` sources equal native svg
(so both claims hold on svg). `2745` is a render skip; the port's svg equals
native 16.1.1's document. `2760` still segfaults natively. The port throws on
`2870_3` (#300's input; 16.1.1 segfaults on it), `2746`, `2761`, `2761_1`.
The six stale entries all exit 1 with no output natively.

**Out of scope:** registries, dashboards, timings (AD-4); the 23 translated
`divergences.md` pages (AD-5, #311); fixing any divergence (AD-6); the smoke list
`.claude/queue-smoke-ids.txt` in the main checkout (read-only; suggest additions
in the report).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline c00c50a2..`.

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch, and never merge `main` into it.
- **Base sha:** `c00c50a2c9e43797d3de0e6357651604c628aaa8` (the tip at planning).
  If the tip has moved, use the tip at execution start as the base and journal it.
- Per-task commits while working: first `docs(mission): add issue-298 brief` (this
  directory), then `test(T1): …`, `docs(T2): …`, `test(T3): …`, `docs(T4): …`.
  Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T5's last step):** `git tag issue-298/pre-squash`, then
  `git reset --soft <base>`, then one commit:

  ```
  test(corpus): admit graphviz 16.1.2's regression inputs

  <two to four lines: six of seven admitted, 2760 a native crash; six
  stale oracle-crash reasons corrected; test_2874 pinned; classification
  of the admitted ids is on #298>

  Refs: #298
  ```

  Type `test` (no release; `src/` gains only a test). Lines ≤ 80, subject ≤ 72,
  lowercase, no period, no attribution lines. Never push, rebase, sign, open a
  PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS (Gate 4 is a line ratchet) |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Port unchanged | see [T5](batch-2/T5-gates-squash.md#gate-5) | bundle sha256 equal; smoke bytediff 0 changed |
| 6 | Targeted survey | [T2](batch-1/T2-classify.md) | every admitted id classified and assigned |

Oracle (ADR-0004): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` with
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (other
engines), per `test/corpus/oracle-paths.mjs`. Run `oraclePreflight`
(`test/corpus/oracle-env.ts`) before trusting native output. The `/tmp` plugin
dirs lose `config8` overnight (planning regenerated all three): rebuild with
`GRAPHVIZ_BUILD=<build> sh test/corpus/gen-headless-gvbindir.sh <dir>` and
`… all <dir-all>` (with `all`, the out dir is the **second** argument).
Attribution only: 16.1.1 carried `~/git/sseely/graphviz-carried/build/cmd/dot/dot`
with `/tmp/ghl1611-carried`. Check `uptime` before T2's renders; above 12, wait.

Baseline at planning: typecheck 0; `npm test` 632 files, 16317 passed; corpus +
docs 27 files, 2893 passed ([decisions.md](decisions.md#baseline)).

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments and
   new issues). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. Re-enumeration adds, removes or renames an id, or changes the status of any
   entry other than the 13 named in [T1](batch-1/T1-manifest.md). Stop.
4. Gate 5 fails: the bundle differs, or a smoke output changes.
5. A corpus or docs test needs a registry, dashboard or translated page edited to
   pass. That contradicts AD-4/AD-5; journal the coupling and stop.
6. Native 16.1.2 carried disagrees with the planning smoke on any of the 13
   entries' exit status (e.g. `2760` renders, or a stale entry crashes). Re-decide
   that entry by AD-1/AD-2's rule, journal it; stop only if no existing reason fits.
7. An architecture decision in [decisions.md](decisions.md) turns out wrong.

## Push-forward (decide alone, journal it)

- Test wording, file layout inside T1's and T3's write-sets, and which `-T`
  format T3 pins (plain preferred; svg if plain cannot show the clip).
- Which open issue a divergence belongs to: match by upstream number and C
  function, confirm with the 16.1.1/16.1.2 native pair; otherwise follow the
  queue rules' new-defect procedure (audit ticket, then open issue, then
  `follow-up`).
- Docs wording in T4, within AD-5's three places.
- Commenting the classification on #298 and each matched issue (#299, #300,
  #302, #318, others found).

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6, baseline, rollback |
| [batch-1/overview.md](batch-1/overview.md) | T1 manifest, T2 classify |
| [batch-1/T1-manifest.md](batch-1/T1-manifest.md) | quarantine table, manifest, its test, README totals |
| [batch-1/T2-classify.md](batch-1/T2-classify.md) | targeted survey, throw sites, issue comments |
| [batch-2/overview.md](batch-2/overview.md) | T3 pins, T4 docs, T5 gates |
| [batch-2/T3-upstream-pins.md](batch-2/T3-upstream-pins.md) | `test_2874` and `build_ranks` pins |
| [batch-2/T4-docs.md](batch-2/T4-docs.md) | `docs/known-divergences.md` |
| [batch-2/T5-gates-squash.md](batch-2/T5-gates-squash.md) | gates, journal, squash |
| [harness/planning-smoke.md](harness/planning-smoke.md) | planning's native/port smoke |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [diagrams/data-flow.md](diagrams/data-flow.md) | how a manifest entry reaches a verdict |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4, T5 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal).
- Write `.agent-notes/issue-298.md` only for something novel; otherwise say so
  in the journal row.
- Comment on #298 with the result and the classification table. Do not close it.
- Report under "hand-off": the maintainer's pre-merge survey adds rows for the 12
  admitted ids (no committed registry holds them, AD-4); `2870_3` will read
  `errored` until #300 lands; the render-skip ids read `oracle-error`.
- The final message ends with the driver's status line.

## Summary (2026-12-02)

**Tasks:** 5 of 5 done (T1 manifest, T2 classification, T3 pins, T4 docs, T5
gates and squash). Nothing blocked; no `needs-ruling` issue was needed.

**Result.**

- Manifest: 1014 ids, 994 applicable (was 982). Twelve entries admitted
  (`2745`, `2762`, `2762_1`, `2764`, `2764_1`, `2870_3`; `2746`, `2761`,
  `2761_1`, `tree-doc-infosrc-record`, `tree-doc-dotguide-structs`,
  `tree-graphs-directed-structs`); `2760` is `oracle-crash`. No id added,
  removed or renamed.
- Classification ([classification.md](classification.md)): 4 conformant on six
  formats, 7 render skips (the port throws on 3), `2870_3` pending #300.
- Both "no port change" claims hold: `2762`/`2762_1` conformant on six formats
  (`build_ranks`), both `test_2874` sources byte-equal on `-Tplain`
  (`makeCompoundEdge`), each pinned by a test.
- Port unchanged: base and head bundles have the same sha256
  (`73ed1488…c3c5e9`); smoke bytediff 1960 of 1960 identical.

**Decisions:** 28 journal rows, and 11 more from the review below; three
flagged for review: the new issue #349, the stale "#299 waits on a maintainer
ruling" sentence left in `docs/known-divergences.md` for #299's own docs
change, and the outcome line the review added to ADR-0004.

**Gates:** typecheck 0; `npm test` 633 files, 16327 passed (16334 after the
review); `gates.sh` 5 of 5; corpus + docs 27 files, 2896 passed; gate 5 as
above; gate 6 is `classification.md`.

**Issues.** Commented: #300 (`2870_3`), #302 (`2746`), #235 (`2761`,
`2761_1`), #318 (`2745` probe; new `install_in_rank` line), #299 (seven
render-skip ids). Filed: #349 (`follow-up`), `cccomps` component order.

**Hand-off.**

- The maintainer's pre-merge survey adds rows for the 12 admitted ids; no
  committed registry or dashboard holds them (AD-4), so `PARITY-dot.md` still
  says 982 until then.
- `2870_3` will read `errored` until #300 lands. The seven render-skip ids
  read `oracle-error`; the port throws on `2746` (#302) and `2761`, `2761_1`
  (#235) when rendered directly.
- Smoke-list suggestions (`.claude/queue-smoke-ids.txt`, read-only here):
  `2762_1` and `2764_1` (conformant on six formats, small, reach
  `build_ranks`' cluster walk and record ports); `2870_3` once #300 lands.
- Left for others: 23 locale `divergences.md` pages (#311); the #299 wording.
- Code review: generated PARITY dashboards still show 982 applicable / 6
  oracle-crash / 7 pending-input against the manifest's 994 / 1 / 0, by design
  (AD-4). Revisit if the pre-merge survey is skipped before merge.
- Code review: locale pages still describe the 16.1.2 inputs as quarantined
  pending-input, which is deliberate (AD-5, tracked on #311). Revisit if #311
  is closed without a translation pass.

## Review (2026-12-02)

`/code-review` over the mission commit: APPROVE, 0 Critical, 0 Warning, 34
Suggestion, 10 Note. 43 fixed, 1 refuted (the journal's review rows say which
and why), all amended into the one commit. No library behaviour change: the
base and head bundles are still byte-equal.

- Tests: direct tests of both `makeCompoundEdge` guards beside the render
  pins; the `buildRanksFindStart` cases moved to `mincross-build.test.ts` and
  extended; the manifest test pins the totals and scopes its `oracle-crash`
  assertion to 16.1.2's inputs.
- Harness: `classify.mjs` reports a harness fault as one (exit 2) and cleans up
  its children; re-run, it gives the same 78 rows.
- Docs: the corpus README's reason and configuration tables; two wordings in
  `docs/known-divergences.md`; an outcome line under ADR-0004 decision 4
  (flagged for review: an accepted ADR gained a line).
- Gates after the fixes: typecheck 0; `npm test` 633 files, 16334 passed;
  `gates.sh` 5 of 5; corpus + docs 27 files, 2896 passed; bundles sha256-equal;
  smoke bytediff 1960 of 1960 identical; gate 6 re-measured with the changed
  harness.

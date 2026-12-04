# Mission: issue #301: `conc_slope` falls back when a node has no in or out edges

## Objective

Graphviz 16.1.2 `154365525` and `fe5ff99a6` (upstream #2764) give
`conc_slope` (`lib/common/splines.c:295-320`) a fallback for each empty list.
With `cnt_in == 0` it uses `m_in = atan2(y, x)`, and with `cnt_out == 0` it
uses `m_out = atan2(-y, -x)`, where `x` and `y` are the node's own coordinates.
The port's `concSlope` (`src/common/splines-path-shared.ts:45-58` at the base
`62434299`) divides by the zero count and reads `list[0]` unguarded.

The port does not reach that today, and planning found why. C's last
`endpath` in `make_regular_edge` (`lib/dotgen/dotsplines.c:1851-1852`) tests
the merge on the chain walk's edge head (a merge vnode), but hands `endpath`
the hackflag copy `fwdedgeb.out`. So `conc_slope` runs on the real head, which
in `2764` has no out edges. That is 16.1.1's segfault. The port's `endSeg`
(`src/layout/dot/edge-route-chain.ts:186` at the base) tests the merge on that
real head instead, which avoided the crash and now diverges from 16.1.2.

Done means:

1. `concSlope` has C 16.1.2's two fallbacks, with a unit test per branch (T1).
2. `endSeg` tests the merge on the chain edge's head, as C does. Upstream
   `test_2764`'s two inputs are pinned: they render on six formats,
   `-Tplain` equals native, and the merge slopes equal native's four
   `conc_slope` returns (T2).
3. Smoke bytediff and a targeted survey of every `concentrate=true` corpus id
   show no regression (T3).
4. `docs/known-divergences.md` no longer lists #301 as open work (T4).
5. Gates green, one squashed commit `Refs: #301` (T5).

**Measured at planning** on base `62434299`
([harness/planning-smoke.md](harness/planning-smoke.md)):

- Native 16.1.2 carried calls `conc_slope` 4 times on `2764_1` (and on
  `2764`): -2.2915247133493564 on `Ho0er0est` (the `cnt_out == 0` fallback),
  then -1.0774406980986058 three times on the merge vnode. The port makes only
  the three vnode calls.
- With the scratch candidate (AD-1 + AD-2), the port makes all 4 with native's
  values, the svg paths still equal native's, and `npm test` passes unchanged.
- A reach scan over all 21 `concentrate=true` corpus dot ids and 11 goldens
  finds only `2764` and `2764_1`, and no output moves on any of the 32 inputs.

**Out of scope:** registries, dashboards, `PARITY-*.md` (the maintainer's
pre-merge survey); `docs-site/*/divergences.md` (#311); ADR-0004's history
lines; the C `assert(P->end.theta < 2 * M_PI)` in `endpath`, which the port
has never carried (not this issue); the smoke list in the main checkout
(read-only; suggest `2764_1` in the report).

## Startup (every session and after every compaction)

<!-- Code review: the startup steps rely on maintainer-local ~/.claude docs
     and rules that are not in the repository. Revisit if the queue runs on a
     machine without that profile. -->

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline <base>..`.

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch, and never merge `main` into it.
- **Base sha:** `62434299` (the tip at planning). If the tip has moved, use the
  tip at execution start as the base and journal it.
- Per-task commits while working: first `docs(mission): add issue-301 brief`
  (this directory), then `fix(T1): …`, `fix(T2): …`, `test(T3): …`,
  `docs(T4): …`. Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T5's last step):** `git tag issue-301/pre-squash`, then
  `git reset --soft <base>`, then one commit:

  ```
  fix(dot): fall back in conc_slope when a node lacks in or out edges

  <two to four lines: 154365525 and fe5ff99a6's atan2 fallbacks; the
  last endpath tests the merge on the chain edge's head as C does, so
  2764's hackflag end gets native's slope; test_2764 pinned>

  Refs: #301
  ```

  Lines ≤ 80, subject ≤ 72, lowercase, no period, no attribution lines. Never
  push, rebase, sign, open a PR, or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS (Gate 4 is a line ratchet) |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T3](batch-2/T3-survey.md) step 1 | every change equals native |
| 6 | Targeted survey | [T3](batch-2/T3-survey.md) steps 2-4 | no regression |

Oracle (ADR-0004): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` with
`GVBINDIR=/tmp/ghl1612-carried`, per `test/corpus/oracle-paths.mjs`. Run
`oraclePreflight` (`test/corpus/oracle-env.ts`) before trusting native output.
A missing `config8` is rebuilt with
`GRAPHVIZ_BUILD=<build> sh test/corpus/gen-headless-gvbindir.sh <dir>`
(planning found `/tmp/ghl1611` gone, so the bisect dirs may need it too).
Bisect only: 16.1.1 carried `~/git/sseely/graphviz-carried/build/cmd/dot/dot`
with `/tmp/ghl1611-carried`. Check `uptime` before survey renders; above 12,
wait.

Baseline at planning: typecheck 0; `npm test` 634 files, 16358 passed
([decisions.md](decisions.md#baseline)). No `lint` script exists.

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments,
   new issues, and the queue rules' journal and notes). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. Native 16.1.2 carried disagrees with planning. Either its `conc_slope`
   returns on `2764`/`2764_1` (lldb, [harness/planning-smoke.md](harness/planning-smoke.md))
   are not the four planning recorded, or the port's slopes after T2 are not
   native's. Diagnose to a mechanism (port vs C `file:line`). Stop if the fix
   lies outside T1/T2's write-sets.
4. Gate 3, 5 or 6 shows an output that equalled native on base and differs on
   head, or a changed output that does not equal native (queue-rule exceptions
   aside).
5. The reach set on the head is larger than planning's (`2764`, `2764_1`)
   and a newly reached id's output changes. Treat it under stop 4. Journal
   it even when it passes.
6. An architecture decision in [decisions.md](decisions.md) turns out wrong.

## Push-forward (decide alone, journal it)

- Test names and layout, the mock wrapper's shape (AD-3), and comment wording
  inside T1/T2's write-sets.
- How T2 explains why `2764`'s drawing does not move although its end slope
  becomes constrained (planning's open question). Answer it in the journal.
  It is not a stop.
- Survey script details (copying #300's `classify.mjs` is the default; it
  already has the `/private/var` real-path fix).
- Docs wording in T4.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6, baseline, rollback |
| [batch-1/overview.md](batch-1/overview.md) | T1, T2 |
| [batch-1/T1-conc-slope.md](batch-1/T1-conc-slope.md) | the fallbacks, unit tests, docblock |
| [batch-1/T2-endseg-merge.md](batch-1/T2-endseg-merge.md) | `endSeg` merge test, `test_2764` pin, comments |
| [batch-2/overview.md](batch-2/overview.md) | T3, T4, T5 |
| [batch-2/T3-survey.md](batch-2/T3-survey.md) | gate 5 smoke bytediff, gate 6 survey |
| [batch-2/T4-docs.md](batch-2/T4-docs.md) | `docs/known-divergences.md`, #311 comment |
| [batch-2/T5-finish.md](batch-2/T5-finish.md) | gates, journals, squash, issue comment |
| [harness/planning-smoke.md](harness/planning-smoke.md) | planning's lldb trace, candidate and reach scan |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [diagrams/data-flow.md](diagrams/data-flow.md) | `2764_1`'s hackflag end, before and after |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4, T5 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal).
- Write `.agent-notes/issue-301.md` only for something novel; otherwise say so
  in the journal row.
- Comment on #301 with the result. Do not close it.
- The final message ends with the driver's status line.

## Summary (2026-12-02)

**Tasks:** 5 of 5 done (T1-T5). Nothing blocked, nothing quarantined.

**What landed.** `concSlope` is C 16.1.2's body with both fallbacks, and
`endSeg` tests the merge on the chain edge's head as C's last `endpath` does.
On `2764` and `2764_1` the port now makes native's four `conc_slope` calls
with native's values; upstream `test_2764` is pinned in
`src/layout/dot/conc-slope-2764.test.ts`. No output moves on any corpus id
measured, because the only bezier the new slope shapes lies inside the head
node and `clip_and_install` drops it ([harness/survey.md](harness/survey.md)).

**Decisions:** 17 journal rows; one flagged for the maintainer (add `2764_1`
to the queue smoke list, which this session cannot write). Two departures from
the brief's letter, both journalled: the slope rows compare the stored theta
with native's return `+ Math.PI` instead of subtracting π from the port's
value, and `survey-table.mjs` prints `no reference` for a render-skip row.

**Gates (head):** typecheck 0; `npm test` 635 files, 16372 passed (baseline
634, 16358); `gates.sh` 5/5; `vitest test/corpus test/docs` 27 files, 2896
passed; smoke bytediff 1960 jobs, 0 diffs, 0 capped; targeted survey 126 rows
(21 `concentrate=true` ids, six formats), none changed; reach set `2764`,
`2764_1`, as planned.

**Follow-ups:** none filed. #311 has a comment for the 23 `docs-site`
locales that still list #301. Per-task history: tag `issue-301/pre-squash`.

**Review (2026-12-02, amended into the same commit).** `/code-review` gave
0 Critical, 1 Warning, 33 Suggestion and 6 Note: 39 fixed, 1 refuted (C itself
writes `spline_merge(aghead(e))` where the finding wanted the bound `hn`). No
output change: `src/` gained comments only and the bundle is sha256-equal.
The tests grew (9 unit tests with literal expectations, 12 in
`conc-slope-2764.test.ts`, with the diagnostics, the edges' `pos` and the two
other `endSeg` callers pinned), the harness reports its own faults and was
re-run with the same rows, and the record gained a rollback that says the two
edits are one unit. One observation went to #209: V8's `atan2` is one ulp
from the oracle's libm on some `conc_slope` arguments, with no output
difference seen. Gates after the review: typecheck 0; `npm test` 635 files,
16379 passed; `gates.sh` 5/5; `vitest test/corpus test/docs` 27 files, 2896
passed; smoke bytediff 1960 jobs, 0 diffs, 0 capped; targeted survey 126 rows,
none changed. The rows are in [decision-journal.md](decision-journal.md).

The per-task shas this directory and the project journal cite (`502a345a`,
`c85257e4`, `9382a170`, `945cb409`) are not ancestors of the squashed commit.
They resolve only through two local tags, which are not pushed:
`issue-301/pre-squash` (the last per-task commit) and
`issue-301-conc-slope-fallback/pre-review` (the squashed commit before the
review's fixes were amended into it). On another clone, or after the tags are
deleted, read the squashed commit instead.

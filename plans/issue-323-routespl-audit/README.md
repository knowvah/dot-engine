# Mission: issue #323: audit common/routespl.c

## Objective

A file audit (`file-audit` label): read `lib/common/routespl.c` (16.1.2) top to
bottom against the port, decide and journal every function (ported here,
already ported, or not needed), port every branch and diagnostic of the
functions touched, and resolve the children: #227, #229, #276, #277, #278.

**What planning found (base `0fd71f5e`, carried 16.1.2 oracle).** The port's
box router (`src/common/splines-routespl.ts`) follows C's geometry but drops
most of its stderr:

| C site (`routespl.c`) | Port | Child | Native reach |
|---|---|---|---|
| `checkpath` `box 0 has LL coord > UR coord` (:621) + `printpath` | silent `return true` (:202) | #227 | none known |
| `checkpath` `box %zu has LL coord > UR coord` (:628) + `printpath` | silent `return true` (:207) | #227 | none known |
| `routesplines_` `illegal values of prev %d and next %d, line %d` (:338, :372) | silent `return false` (:322, :342) | #229 | `2723` (`line 340`) |
| `routesplines_` `Unable to reclaim box space …` warning (:540) | missing; fallback present (:517-524) | #276 | probe `c276-reclaim` |
| `routesplines_` `cannot find NORMAL edge` (:275) | missing | — | none (invariant) |
| `routesplines_` `edge is a loop at %s` (:389) | missing | — | none (invariant) |
| `routesplines_` `Proutespline failed` (:446) | silent, and unreachable: `routeSpline` never fails (#302) | — | none |
| `simpleSplineRoute` NULL on `Proutespline` < 0 (:156) | returns the partial fit | — | none |

The other two children are not routespl.c defects on their face: #277 (a
`pack`-only flat-adjacent route difference; `makeFlatAdjEdges` runs in both
arms) needs a diagnosis first; #278 is a test fixture that 16.1.x no longer
drives down its old path and needs re-reducing.

Done means: every row of the table prints what native prints (tests pin C's
text; `2723` and `c276-reclaim` pin native's stderr whole); the #278 fixture
again pins a lost labelled flat edge on 16.1.2; #277 has a diagnosis artifact
(fixed here only if its origin is in routespl.c); every routespl.c function has
a journal verdict. Type `fix`.

**Out of scope:** #299 (native 16.1.2 renders nothing after a layout error:
the stdout of every error row differs for that reason); #302 (route.c's
failure signal); pathplan's `triangulation failed` / `… not in any triangle`
stderr lines (`lib/pathplan/shortest.c`); removing the port's own fitter in
`edge-route-poly.ts` (AD-9).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session (file-audit section
   included). Where they disagree with this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch's
   overview. Check finished work with `git log --oneline 0fd71f5e..`.

## Branch and commits

- Branch `chore/issue-queue`, checked out in the queue worktree. Create no
  branch; never merge `main` into it.
- **Base sha:** `0fd71f5ee008c7d5a1fce63b36ee00debc1cfba1`. If the tip moved,
  use the tip at execution start, rebuild the base bundle from it, journal it.
- Per-task commits while working: first `docs(mission): add issue-323 brief`
  (this directory), then one per task (`fix(T1): …`, `test(T2): …`).
  `git -c commit.gpgsign=false commit -F <msgfile>`.
- **Finish (T6):** `git tag issue-323/pre-squash`, `git reset --soft <base>`,
  one commit:

  ```
  fix(common): port routespl.c's routing diagnostics

  <two to four lines: checkpath, routesplines_ and simpleSplineRoute now
  print C's errors and warning at C's sites; the 2796 lost-edge fixture is
  re-reduced on 16.1.2; #277's finding>

  Refs: #323, #227, #229, #276, #278
  ```

  Add `#277` to `Refs:` only if T4 fixed it. Lines ≤ 80, subject ≤ 72,
  lowercase, no period, no attribution. Never push, rebase, sign, open a PR,
  or use `git stash`.

## Quality gates (in order; record each in the journal)

| # | Gate | Command | Pass |
|---|---|---|---|
| 1 | Types | `npm run typecheck` | exit 0 |
| 2 | Unit | `npm test` | exit 0 |
| 3 | Goldens | `bash test/golden/gates.sh` | 5/5 PASS |
| 4 | Corpus + docs | `npx vitest run test/corpus test/docs` | exit 0 |
| 5 | Smoke bytediff | [T6](batch-3/T6-gates-squash.md#gate-5) | every change equals native |
| 6 | Targeted survey | [T6](batch-3/T6-gates-squash.md#gate-6) | expectations in [harness/survey.md](harness/survey.md) |

Oracle (ADR-0004 + ADR-0003): `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried`, from `test/corpus/oracle-paths.mjs`. Before
trusting native output check `ls /tmp/ghl1612-carried/config8`; if missing,
`GVBINDIR=/tmp/ghl1612-carried <dot> -c`. Check `uptime` before gates 5 and 6
and before any native loop (T2's ddmin); above 12, wait. Load was 108 at
planning.

Baseline at planning: typecheck and `npm test` green on `0fd71f5e` (619 files,
15838 tests).

## Stop conditions

1. A non-test file outside the task's write-set must change. Journal and stop.
2. A gate-6 row differs from [harness/survey.md](harness/survey.md)'s expected
   head value. Write the diagnosis artifact and stop.
3. Gate 5 shows a change that is not a native-equal line (the queue rules'
   exceptions apply). Diagnose and stop.
4. The same gate check fails twice in a row after fix attempts. Diagnose to a
   stated mechanism, journal, stop.
5. A decision in [decisions.md](decisions.md) turns out wrong (for example
   native prints a different `line` number, or the reclaim warning prints
   more than once per edge on the probe).
6. A criterion looks as if it needs #299 or #302 fixed: a brief error; journal
   and stop.

Not stops (journal and go on): T4 finds #277's origin outside routespl.c;
T2 finds only predicate (b); T5 finds a branch difference in the straight-edge
functions too large for the mission (follow-up per the queue rules).

## Push-forward (decide alone, journal it)

- Helper names, test names, test file split (a new
  `splines-routespl-diagnostics.test.ts` is fine), comment wording.
- Helper extraction to stay under the complexity hook's limits.
- Extra probes in `harness/probes/`; a row that moves away from native is
  stop 2.
- Updating an existing test that pinned the silent behaviour, with native's
  output as evidence.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-9, baseline, rollback, auto-confirmed table |
| [batch-1/overview.md](batch-1/overview.md) | T1 checkpath + polygon diagnostics; T2 #278 fixture |
| [batch-2/overview.md](batch-2/overview.md) | T3 realedge, loop, reclaim, Proutespline; T4 #277 diagnosis |
| [batch-3/overview.md](batch-3/overview.md) | T5 audit of the rest of the file; T6 gates, squash, reports |
| [harness/survey.md](harness/survey.md) | probes, reach set, expected head values |
| [harness/compare.mjs](harness/compare.mjs) | native vs base vs head, stdout and stderr |
| [harness/probes/](harness/probes/), [harness/native/](harness/native/) | inputs; native dot stdout/stderr |
| [harness/reach-paths.txt](harness/reach-paths.txt) | gate-6 corpus inputs |
| [harness/results/](harness/results/) | planning TSVs |
| [diagrams/data-flow.md](diagrams/data-flow.md) | routesplines_ flow, diagnostics marked |
| [diagrams/component-map.md](diagrams/component-map.md) | modules touched |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4 | [x] |
| 3: T5, T6 | [x] |

## Session end

- One row in `plans/decision-journal.md` (project journal): per child,
  mechanism and result; gates; accepted-row and toward-native changes.
- `.agent-notes/issue-323.md` (novel only): the `__LINE__` constants and when
  they move; `routeSpline` cannot fail (#302); #277's mechanism.
- Comment on #323: the per-function verdict table and the children resolved
  and not resolved (with reasons). The final message ends with the driver's
  status line.

## Summary (2026-11-26)

**Tasks:** 6 of 6 (T1–T6). Base `0fd71f5e`; per-task history under the tag
`issue-323/pre-squash`.

**Result per child**

| Child | Result |
|---|---|
| #227 | resolved: `checkPath` prints both `LL coord > UR coord` errors and the path dump (unit tests on C's text; no native input known) |
| #229 | resolved: `illegal values of prev %d and next %d, line 340` / `374`; `tests/2723.dot` stderr equals native whole |
| #276 | resolved: the reclaim warning is printed before the fallback; probe `c276-reclaim` stderr, dot and xdot equal native |
| #278 | resolved: the fixture is re-reduced on carried 16.1.2 under predicate (a); lost edge `18 25` |
| #277 | **not resolved**: diagnosed. Origin `lib/dotgen/dotinit.c:initSubg` (the port's `initSubg` does not copy `GD_gvc`), outside routespl.c (AD-6). The artifact and the one-line fix it implies are on #277 |

**Also fixed in the file:** checkpath's repair flags, its fmax/fmin clamp and
`overlap`'s NaN branch; `bend` and the multi-edge spread now use the oracle's
arithmetic (four probes pinned to native). All 21 inventory functions have a
verdict in [decision-journal.md](decision-journal.md).

**Gates:** typecheck 0; `npm test` 624 files / 15877; goldens 5/5; corpus +
docs 2893; smoke bytediff 1960 jobs identical (no accepted-row or
toward-native changes); targeted survey as [harness/survey.md](harness/survey.md)
expects.

**Decisions:** 9 journal rows. For review: files outside the planned
write-sets (new `splines-routespl-check.ts`, `libm-fminmax.ts`, regenerated
`test/corpus/failure-sites.json`, two existing test files); T2's fixture came
from a random subset followed by ddmin, not from ddmin over the full file.

**Follow-ups filed:** #326 (dot's curved caller passes a different edge
list; native loses an edge on two opposing flat edges), #327 (head-label bbox
with `labelangle` declared), #328 (native SIGBUS, port TypeError, on a
polyline multi-edge between overlapping nodes), #329 (signed zero and NaN in
`fma` and the older `fmax`/`fmin` helpers). Comments: #318 (`ns.c:init_rank`
message on 2796; `neatosplines.c:makeSpline` message), #302 (2746 is the
native reach of `Proutespline failed`), #277 (diagnosis).

**Known and left:** `Proutespline failed` and `simpleSplineRoute`'s NULL are
unreachable until #302; `APPROXEQPT`'s fused `DIST2` in `makeStraightEdges` is
unprobed (checklist line on #323).

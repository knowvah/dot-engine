# Mission: issue #302: `reallyroutespline` fails when no split point is found

## Objective

Graphviz 16.1.2 `fbd49b34f` (upstream #2746) makes
`lib/pathplan/route.c:reallyroutespline` return -1 when its max-deviation scan
finds no split point (`if (maxi < 0) return -1;`, carried 16.1.2 `:142`).
`Proutespline` passes the -1 on. The port's `reallyRoute`
(`src/pathplan/route.ts:294-305` at base `29eaef01`) indexes `inps[-1]` there
and throws, and `RouteHelper.run` ignores `reallyRoute`'s result. On
`tests/2746.dot` the port fails with `INTERNAL_ERROR` (`Cannot read
properties of undefined (reading 'x')`). Native prints
`Error: in routesplines, Proutespline failed`, `Error: lost 00 1 edge`.

Done means:

1. `routeSpline` returns `[]` exactly where C's `Proutespline` returns -1. The
   mechanism is confirmed against an instrumented native trace, and a unit
   test covers each failure shape (T1).
2. Every caller handles `[]` as C handles -1. Neato's `makeSpline` prints
   C's `makeSpline: failed to make spline edge (t,h)` and installs nothing
   (this resolves #318's line). `2746`'s stderr equals native's and the port
   renders, per #299's ruling (T2).
3. Smoke bytediff and a targeted survey show no regression; the reach set
   equals planning's (T3).
4. `docs/known-divergences.md` no longer lists #302 as open work (T4).
5. Gates green, one squashed commit `Refs: #302` (T5).

**Measured at planning** on base `29eaef01`
([harness/planning.md](harness/planning.md)): with the AD-1 change as a scratch
edit (reverted), `2746`'s port stderr equalled native's two lines, a document
came back, and `npm test` passed unchanged (635 files, 16379). The failing call
is a two-point leaf: `findMaxDev`'s loop is empty and its first `splineFits`
pass returned 0. A port-only reach scan over 980 applicable ids on six
engines found one input reaching `maxi < 0` (`2746`, `dot`), and zero firings of
the neato `routeSpline` catches. 21 renders stayed over 180 s and are
unscanned (listed in planning.md).

**Out of scope:** registries, dashboards and `PARITY-*.md` (the maintainer's
pre-merge survey); `docs-site/*` (#311); removing the port-only `try/catch`
around `routeSpline` in neato (AD-4); the port's own dot fitter
(`edge-route-poly.ts`, not C); the smoke list in the main checkout
(read-only; suggest `2746` in the report).

## Startup (every session and after every compaction)

1. Read `~/.claude/docs/reference/autonomous-execution.md` in full.
2. Follow the queue rules injected into the session. Where they disagree with
   this brief, they win.
3. Read this README, [decisions.md](decisions.md),
   [decision-journal.md](decision-journal.md), then the current batch overview.
   Check finished work with `git log --oneline <base>..`.

## Branch and commits

- Branch `chore/issue-queue`, already checked out in the queue worktree. Create
  no branch, and never merge `main` into it.
- **Base sha:** `29eaef01` (the tip at planning). If the tip has moved, use the
  tip at execution start as the base and journal it.
- Per-task commits while working: first `docs(mission): add issue-302 brief`
  (this directory), then the per-task commits named in the batch overviews.
  Commit with `git -c commit.gpgsign=false commit -F <msgfile>`: the commit
  stays unsigned, and the maintainer re-signs it with the hardware key before
  the queue branch merges.
- **Finish (T5's last step):** `git tag issue-302/pre-squash`, then
  `git reset --soft <base>`, then one commit:

  ```
  fix(pathplan): fail reallyroutespline when no split point is found

  <two to four lines: fbd49b34f's maxi < 0 return; routeSpline returns
  [] where Proutespline returns -1; makeSpline reports the failure as C
  does; 2746 now prints native's errors instead of throwing>

  Refs: #302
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

Oracle (ADR-0004; ADR-0005 is Proposed and names none):
`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot` with
`GVBINDIR=/tmp/ghl1612-carried` (dot) or `/tmp/ghl1612-carried-all` (other
engines), per `test/corpus/oracle-paths.mjs`. Run `oraclePreflight`
(`test/corpus/oracle-env.ts`) before trusting native output. A missing `config8`
is fixed with `GVBINDIR=<dir> <dot> -c`. Both dirs had it at planning. Check
`uptime` before survey renders; above 12, wait (it was 28 at planning, from
other sessions).

Baseline at planning: typecheck 0; `npm test` 635 files, 16379 passed;
`gates.sh` 5/5 ([decisions.md](decisions.md#baseline)). No `lint` script
exists.

## Stop conditions

1. A file outside the task write-sets must change (other than issue comments,
   new issues, and the queue rules' journal and notes). Journal why and stop.
2. The same gate check fails twice in a row after fix attempts. Diagnose it to a
   stated mechanism, journal it, and stop.
3. Native disagrees with planning. Either the instrumented carried build does
   not fail `2746` at a leaf with `maxi < 0` (T1 step 1), or native's stderr is
   not the two lines in [harness/native-2746-svg.err](harness/native-2746-svg.err).
   Diagnose to a mechanism (port vs C `file:line`). Stop if the fix lies outside
   T1/T2's write-sets.
4. Gate 3, 5 or 6 shows an output that equalled native on base and differs on
   head, or a changed output that does not equal native (queue-rule exceptions
   aside).
5. The head reach set is larger than planning's
   ([harness/planning.md](harness/planning.md#reach)) and a newly reached id's
   output changes. Treat it under stop 4. Journal it even when it passes.
6. An architecture decision in [decisions.md](decisions.md) turns out wrong,
   for example a C caller of `Proutespline` the AD-3 table does not list.

## Push-forward (decide alone, journal it)

- Test names, file names and layout; the mock wrapper's shape; comment wording
  inside T1/T2's write-sets.
- Whether AD-5 (a) also covers (c), so that one test suffices.
- How the neato `makeSpline` test graph makes `translate_drawing` call
  `map_edge` or not (AD-5). State which in the docblock.
- Survey script details (copying #301's `classify.mjs` is the default).
- Docs wording in T4.

## Index

| Doc | What |
|---|---|
| [decisions.md](decisions.md) | AD-1..AD-6, file table, baseline, rollback |
| [batch-1/overview.md](batch-1/overview.md) | T1, T2 |
| [batch-1/T1-reallyroute-fail.md](batch-1/T1-reallyroute-fail.md) | diagnosis, `route.ts` fix, unit tests |
| [batch-1/T2-callers.md](batch-1/T2-callers.md) | neato `makeSpline`, multispline test, `2746` pin, comments |
| [batch-2/overview.md](batch-2/overview.md) | T3, T4, T5 |
| [batch-2/T3-survey.md](batch-2/T3-survey.md) | gate 5 smoke bytediff, gate 6 reach scan and survey |
| [batch-2/T4-docs.md](batch-2/T4-docs.md) | `docs/known-divergences.md`, #311 and #318 comments |
| [batch-2/T5-finish.md](batch-2/T5-finish.md) | gates, journals, squash, #302 comment |
| [harness/planning.md](harness/planning.md) | planning's probe, scratch candidate and reach scan |
| [harness/probe/](harness/probe/) | `probe-2746.mts`, reach scan scripts and counter recipe |
| [diagrams/component-map.md](diagrams/component-map.md) | touched components |
| [diagrams/data-flow.md](diagrams/data-flow.md) | `2746`'s failure, before and after |
| [decision-journal.md](decision-journal.md) | the mission journal |

| Batch | Status |
|---|---|
| 1: T1, T2 | [x] |
| 2: T3, T4, T5 | [x] |

## Session end

- Add one row to `plans/decision-journal.md` (the project journal).
- Write `.agent-notes/issue-302.md` only for something novel; otherwise say so
  in the journal row.
- Comment on #302 with the result. Do not close it.
- The final message ends with the driver's status line.

## Summary (2026-12-02)

**Tasks:** 5 of 5 done (T1-T5). Base `29eaef01`; per-task history under the
local tag `issue-302/pre-squash`.

**Result.** `routeSpline` returns `[]` exactly where C's `Proutespline`
returns -1 (16.1.2 `fbd49b34f`: no split point). `2746` on `dot` prints
native's `Error: in routesplines, Proutespline failed` and `Error: lost 00 1
edge` and renders (it threw `INTERNAL_ERROR` on the base). neato's `makeSpline`
prints C's error and installs nothing on a failed fit; the port-only
`makeStraightEdge` fallback is gone.

**Decisions (journal):** 13 rows. For review:

- T2's neato and multispline expectations are native's under **fault
  injection** (a libpathplan whose `Proutespline` returns -1 on an env var),
  since no input fails there. The technique is new here
  (`.agent-notes/issue-302.md`).
- `multispline.warn.test.ts`'s "site 5" fixture was replaced: the old one never
  reached `genroute`'s member `Proutespline`.
- Outside the planned write-set: one test in `edge-route-poly.branch.test.ts`
  (its "never < 4" residue is now coverable), `routeMember`'s docblock in
  `src/layout/neato/multispline.ts`, and `survey-2746.mjs` in place of a copy
  of #301's `classify.mjs`.
- The reach scan also covered osage (not in planning's six engines).

**Gates:** typecheck 0; `npm test` 637 files, 16390 passed; `gates.sh` 5/5;
`vitest test/corpus test/docs` 27 files, 2896 passed; smoke bytediff 1960
jobs identical; targeted survey: reach = `2746` on `dot` only, six formats,
stderr equal to native on the head ([harness/survey.md](harness/survey.md)).

**Follow-ups:** #351 (upstream `genroute` double free on a failed
`Proutespline`); #311 and #318 commented. Suggested for the maintainer: add
`2746` to `.claude/queue-smoke-ids.txt`. 24 renders are unscanned in the
reach scan: 21 that stayed over 180 s on the six planned engines (the same 21
as planning's) and 3 on osage that timed out at 20 s and were not re-run.

# Decisions: issue #302

## Auto-confirmed (unattended)

Planned unattended (`/plan-mission --unattended #302 --branch
chore/issue-queue`). Each decision took the planner's recommendation; rejected
options and evidence are listed so the maintainer can audit them. Evidence:
[harness/planning.md](harness/planning.md).

Line numbers are at the base `29eaef01`.

### AD-1: `routeSpline` returns `[]` when C's `Proutespline` returns -1

**Question.** How does the port report C's failure? C
`lib/pathplan/route.c:reallyroutespline` (16.1.2, `fbd49b34f`) returns -1 when
the max-deviation scan finds no split point (`:142`, `if (maxi < 0)`), each
recursion level passes the -1 up (`:149-155`), and `Proutespline` returns -1
without setting `output_route` (`:85-87`). The port's `reallyRoute`
(`src/pathplan/route.ts:294-305`) indexes `inps[-1]` and throws a TypeError, and
`RouteHelper.run` (`:307-314`) drops `reallyRoute`'s `false` and returns the
partial `ops` anyway.

- **A (chosen).** `reallyRoute` returns `false` right after `findMaxDev`
  when `maxi < 0`, before it indexes anything. `run` returns `[]` when
  `reallyRoute` returns `false`, and throws away any partial `ops`, as C leaves
  `output_route` unset. This is the contract #323 already ported against:
  `routesplines_` (`src/common/splines-routespl.ts:385-395`) and
  `simpleSplineRoute` (`src/layout/dot/splines-flat-labeled.ts:237-244`) test
  `ps.length === 0`. The success path does not change: `ops` comes out the
  same whenever `reallyRoute` returns `true`.
- **B (rejected).** Return `Point[] | null`. That changes the return type for
  seven callers. Four of them already test `.length`, and the two #323 sites
  would have to change again.
- **C (rejected).** Throw a typed error. C returns -1 and every caller
  branches on it. Exceptions would need a try/catch at each site, and they
  would mix with the port-only catches in neato (AD-4).

Context: the issue's own words: "it should return failure there, and the
callers' failure path should match C's". Decision: A. Consequence: the
`routesplines_` and `simpleSplineRoute` branches #323 ported become reachable.
`tests/2746.dot` reaches the first one (planning: the port's stderr then equals
native's two lines).

### AD-2: C's other -1 returns are allocation failures (not ported)

C's other -1 paths in `route.c` are `calloc` of `tnas` (`:101-104`),
`LIST_TRY_APPEND` in `Proutespline` (`:82-84`) and in `splinefits` (`:244-246`,
`:258-260`, which make `fit < 0` at `:122-125`), and
`mkspline(...) == -1` (`:114-117`). In 16.1.2 `mkspline` only ever returns 0
(`:196`). All of them are memory failures, so none is needed in a GC runtime.
T1 journals each one as "not needed: memory" and adds `@see`s. It does not add
dead branches.

### AD-3: port `makeSpline`'s failure path; the other callers already match

The issue asks that "the callers' failure path should match C's". Each C
caller of `Proutespline`, with its port counterpart:

| C caller | C on -1 | port at base | action |
|---|---|---|---|
| `common/routespl.c:routesplines_` (`:443-447`) | `in routesplines, Proutespline failed`, NULL | `routeThroughPolygon` tests `[]` (#323) | comment only |
| `common/routespl.c:simpleSplineRoute` (`:156-158`) | NULL, no message | `simpleSplineRoute` tests `[]` (#323) | comment only |
| `neatogen/neatosplines.c:makeSpline` (`:560-563`) | `makeSpline: failed to make spline edge (%s,%s)`, return without installing | `installSpline`: null → `makeStraightEdge(e, SINFO)`, silent | **port** |
| `neatogen/multispline.c:genroute` (`:722-726`, `:775-781`) | `Could not create control points for multiple spline for edge (%s,%s)` warning, rv 1 | `routeMember` → null (`length >= 4`) → `warnNoControlPoints` | test only (`[]` mock) |

The port's own dot fitter (`src/layout/dot/edge-route-poly.ts:tryRouteSpline`,
`edge-route-helpers.ts:routeBezier`) is not C. On `[]` it takes its existing
`length < 4` fallback, and #323 measured its reach on the smoke set at 0. No
change.

- **A (chosen).** `installSpline` (`src/layout/neato/splines.ts:520-539`)
  calls `agerrorf(\`makeSpline: failed to make spline edge (${t},${h})\`)` and
  returns without `clipAndInstall`, `addEdgeLabels` or `makeStraightEdge`. That
  is C's `return` at `:562`, and the edge keeps no spline. The port-only
  `makeStraightEdge` (`splines.ts:370`) then has no production caller, so it
  goes, with its two direct tests. This also resolves
  #318's checklist line for `neatosplines.c:makeSpline`, which waited on this
  issue.
- **B (rejected).** Leave `makeSpline` to #318. The issue names the callers'
  failure path as part of done, and this is the only caller that differs.
  #318's line itself says it "depends on `routeSpline` reporting a failed fit".

### AD-4: keep the port-only `try/catch` around `routeSpline` in neato

`SplineHelper.tryRouteSpline` (`src/layout/neato/splines.ts:501-512`) and
`routeMember` (`src/layout/neato/multispline.ts:310-324`) catch any throw from
`routeSpline` and return null. C has no such catch. Removing them would turn
any other port throw in pathplan into a render failure on neato-family
engines. That is a separate behaviour change, outside this issue. Keep both.
Planning's reach scan found that they fire on no corpus id: `caught = 0`
on 980 ids × 6 engines, apart from 21 renders that stayed over 180 s
([harness/planning.md](harness/planning.md#reach)). T2 journals the count. If a
catch fires on any id, file it per the queue rules' new-defect routing
(`C: lib/neatogen/neatosplines.c:makeSpline` or
`lib/neatogen/multispline.c:genroute`).

### AD-5: tests

- **`src/pathplan/route.branch.test.ts`:** `routeSpline` returns `[]` on (a)
  the input the port hands `routeSpline` for `2746` (the top-level call T1
  captures and checks against the instrumented native); (b) a two-point input
  whose first `splinefits` pass returns 0 (the leaf that fails in `2746`); (c)
  a case where the first half of a split fits and the second fails, so partial
  `ops` exist and must be dropped. If (a) already shows (c), journal that and
  keep one test. Each expectation is a literal.
- **`src/layout/dot/proutespline-fail-2746.test.ts` (new):** `renderSvg` on
  `tests/2746.dot`'s 135 bytes, inline. Stderr after the syntax warning equals
  native carried 16.1.2's `Error: in routesplines, Proutespline failed`,
  `Error: lost 00 1 edge`. The render returns a document, per #299's ruling (the
  port renders after a layout error, as libgvc does). Model it on
  `src/layout/dot/routing-failure-once.test.ts`.
- **neato `makeSpline`:** `routeSpline` mocked to `[]` (the
  `splines-routespl-diagnostics.test.ts` wrapper pattern). Assert C's
  `makeSpline` line, that the edge has no `spl`, and the stderr that follows by
  C's flow (`postproc.c:translate_drawing` calls `map_edge`, which prints
  `lost %s %s edge`, only when `Offset` or `Rankdir` is non-zero; derive
  which from the test graph and say so in the test's docblock).
- **multispline:** a `[]` case beside the existing throw-mock cases in
  `multispline.warn.test.ts`.

### AD-6: docs

`docs/known-divergences.md` lists #302 as open work in two places: the 16.1.2
table row (`:1428`), and "On three of the admitted ids the port does not render
either" (`:1489-1493`). T4 removes the row, rewrites that paragraph for
`2761`/`2761_1` only, and keeps `2746` in the render-skip table under
`Proutespline failed` (it is still a native render skip). `docs-site/*` locales
are #311's: comment there, as #301 did.

## File table

| File | Action | What changes |
|---|---|---|
| `src/pathplan/route.ts` | Modify | `reallyRoute` returns `false` on `maxi < 0`; `run` returns `[]` on failure; `@see`s and docblocks (AD-1, AD-2) |
| `src/pathplan/route.branch.test.ts` | Modify | AD-5 (a)-(c) |
| `src/layout/neato/splines.ts` | Modify | `installSpline` failure path (AD-3); remove the port-only `makeStraightEdge`, whose last production caller this was |
| `src/layout/neato/splines.test.ts`, `splines.branch.test.ts` | Modify | drop the direct `makeStraightEdge` tests |
| `src/layout/neato/splines-makespline-fail.test.ts` | Create | AD-5 neato test (name is push-forward) |
| `src/layout/neato/multispline.warn.test.ts` | Modify | `[]` case; header comment |
| `src/layout/dot/proutespline-fail-2746.test.ts` | Create | AD-5 `2746` pin |
| `src/common/splines-routespl.ts`, `src/layout/dot/splines-flat-labeled.ts` | Modify | comments that say `route.ts` does not produce `[]` yet |
| `src/common/splines-routespl-diagnostics.test.ts`, `src/layout/dot/splines-flat-simple-route.test.ts`, `src/layout/dot/edge-route-poly.branch.test.ts` | Modify | header comments only (same claim; the last one's "never < 4" residue note is now false) |
| `docs/known-divergences.md` | Modify | AD-6 |
| `plans/decision-journal.md`, `.agent-notes/issue-302.md` | Modify / Create | queue rules |

No data model, API contract, dependency or env change. `routeSpline`'s
signature is unchanged; only its failure value is new (`[]`, previously a throw
or a partial route).

## Baseline

At `29eaef01`: `npm run typecheck` 0; `npm test` 635 files, 16379 passed;
`bash test/golden/gates.sh` 5/5. No `lint` script exists.

## Rollback

Reversible: revert the squashed commit. The `route.ts` change and the
`makeSpline` change are independent. Reverting only `route.ts` leaves
`makeSpline`'s new branch unreachable again, the state #323 left.

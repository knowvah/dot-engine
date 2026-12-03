# T2: callers' failure paths, and the `2746` pin

## Context

With T1, `routeSpline` returns `[]` where C's `Proutespline` returns -1. Of
the four C callers ([../decisions.md](../decisions.md) AD-3 table), three
already match: `routesplines_`, `simpleSplineRoute` and `genroute`. The fourth
is neato's `makeSpline`
(`lib/neatogen/neatosplines.c:560-563`), which prints
`makeSpline: failed to make spline edge (%s,%s)` and returns without
installing a spline. The port's `SplineHelper.installSpline`
(`src/layout/neato/splines.ts:520-539`) instead falls back to
`makeStraightEdge(e, SINFO)` and prints nothing. #318 has a checklist line for
it that waits on this issue.

## Task

1. **`2746` pin.** Create `src/layout/dot/proutespline-fail-2746.test.ts`
   per AD-5. Before relying on native's stderr, re-capture it from the carried
   oracle on `-Tsvg` (planning: exit 1, the syntax warning, then
   `Error: in routesplines, Proutespline failed`, `Error: lost 00 1 edge`).
   Name the capture date and GVBINDIR in the docblock. Assert the two lines
   after the warning, in order, and that `renderSvg` returns a string that
   contains `<svg`.
2. **neato `makeSpline`.** In `installSpline`, when `tryRouteSpline` returns
   null, call `agerrorf` with C's text (no trailing `\n`, as the port's
   `agerrorf` callers do) and `return`. Update the docblock with
   `@see lib/neatogen/neatosplines.c:makeSpline`. Keep the `try/catch` in
   `tryRouteSpline` (AD-4). Write the test first (AD-5), with `routeSpline`
   mocked to `[]`. It must be red on the base, where the edge gets a straight
   spline and nothing is printed. That call was the last production caller
   of the port-only `makeStraightEdge` (`splines.ts:358-380`, "the port's
   fallback where pathplan routing fails", not C's `routespl.c` function of
   the same name). Planning's grep found its only other uses in
   `splines.test.ts:141-160` and `splines.branch.test.ts:1044-1060`. Remove
   the function and those two direct tests in this commit (dead code).
   Re-grep first; if another caller has appeared, keep it and journal why.
   An existing test that expects the straight fallback after a routing failure
   (for example `splines.test.ts` section 5, "pathplan routing or straight
   fallback") pinned the port's deviation. Change it to C's behaviour, and
   journal each such test with its old and new expectation.
3. **multispline.** Add the `[]` case to `multispline.warn.test.ts`: the
   warning text and `rv` equal the existing throw case.
4. **Comments.** Every comment that says `route.ts` does not produce `[]`
   yet, or that the `< 4` branch is unreachable, now reads as reachable through
   #302. These are in `src/common/splines-routespl.ts:378-384`,
   `src/layout/dot/splines-flat-labeled.ts:233-237`, the headers of
   `src/common/splines-routespl-diagnostics.test.ts`,
   `src/layout/dot/splines-flat-simple-route.test.ts` and
   `src/layout/dot/edge-route-poly.branch.test.ts`. Find them with
   `grep -rn "#302\|does not produce\|never < 4" src`. Change comments only in
   those files.
5. **Catch count (AD-4).** Journal planning's reach-scan count for the two
   neato catches. If it is non-zero, route each id as a new defect per the
   queue rules.

## Write-set

`src/layout/dot/proutespline-fail-2746.test.ts` (new),
`src/layout/neato/splines.ts`, a new neato test file beside it (name is
push-forward), `src/layout/neato/splines.test.ts` and
`splines.branch.test.ts` (only the `makeStraightEdge` tests), `src/layout/neato/multispline.warn.test.ts`,
`src/common/splines-routespl.ts`, `src/layout/dot/splines-flat-labeled.ts`,
`src/common/splines-routespl-diagnostics.test.ts`,
`src/layout/dot/splines-flat-simple-route.test.ts`,
`src/layout/dot/edge-route-poly.branch.test.ts` (comments only in the last
five); this plan's `decision-journal.md`.

## Read-set

`src/layout/neato/splines.ts:495-540`; `src/layout/neato/multispline.ts:300-330`;
`src/layout/neato/multispline.warn.test.ts`;
`src/common/splines-routespl-diagnostics.test.ts:1-60` (mock wrapper);
`src/layout/dot/routing-failure-once.test.ts:1-80` (stderr capture);
carried 16.1.2 `lib/neatogen/neatosplines.c:540-570`,
`lib/neatogen/multispline.c:715-785`, `lib/common/postproc.c:97-167`;
[../decisions.md](../decisions.md) AD-3 to AD-5.

## Interface contract (from T1)

`routeSpline` returns `[]` on C's -1, otherwise the base output (T1).

## Acceptance criteria

- Given `tests/2746.dot`, when the port renders `-Tsvg`, then stderr after the
  syntax warning is `Error: in routesplines, Proutespline failed`,
  `Error: lost 00 1 edge`, as on native carried 16.1.2, and a document is
  returned.
- Given a neato graph routed with `splines=true` and `routeSpline` mocked to
  `[]`, when it is laid out, then stderr carries
  `Error: makeSpline: failed to make spline edge (<t>,<h>)`, the edge has no
  `spl`, and the lines after it are those C's `translate_drawing` gives for
  that graph.
- Given `routeSpline` mocked to `[]` in a multispline route, when it is laid
  out, then the `Could not create control points…` warning is printed once per
  failing edge, as in the throw case.
- Given `grep -rn "does not produce\|never < 4" src`, when run after T2, then
  nothing matches.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.

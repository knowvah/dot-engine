# T1: `reallyRoute` fails when no split point is found

## Context

Upstream `fbd49b34f` (16.1.2, gitlab #2746) adds `if (maxi < 0) return -1;`
after the max-deviation scan in `lib/pathplan/route.c:reallyroutespline`
(carried 16.1.2 `:142-144`). The port's `reallyRoute`
(`src/pathplan/route.ts:294-305`) goes on to read `inps[maxi - 1]` with
`maxi == -1` and throws `TypeError: Cannot read properties of undefined
(reading 'x')` at `ptSub` (`:45`). `RouteHelper.run` (`:307-314`) also
ignores `reallyRoute`'s result.

Planning ([../harness/planning.md](../harness/planning.md)) applied the AD-1
change as a scratch edit (reverted). On `2746` the failing call was a
two-point leaf (`n = 2`, so `findMaxDev`'s loop is empty) whose first
`splineFits` pass returned 0. Its arguments were
`inps = [(0, 7.351093750000059e+26), (0, 5976000000000)]`,
`ev0 = (0, 0)`, `ev1 = (1.673360107095607e-13, -1)`. With the change, the port's
stderr equalled native's, a document was produced, and `npm test` stayed green
(16379).

## Task

1. **Diagnose first** (queue rules, diagnosis mode). Build an instrumented
   copy of the carried oracle in `$TMPDIR` (rsync
   `~/git/sseely/graphviz-carried-1612`, never write the original). Add
   `fprintf(stderr, …)` in `reallyroutespline`, with `%a` for the doubles:
   on entry, `inpn`, every `inps[i]`, `ev0` and `ev1`; after the scan, `fit`
   and `maxi`. Also print the top-level `Proutespline` arguments (barriers,
   `input_route`, `endpoint_slopes`). Run it on `tests/2746.dot` with
   `GVBINDIR=/tmp/ghl1612-carried`, after the oracle preflight
   (`test/corpus/oracle-env.ts:oraclePreflight`). Capture the port's
   `routeSpline` arguments the same way, with a scratch edit you do not
   commit. State the first value where the port and C differ, or that they
   are equal up to the failing leaf. If the port's failing leaf is not
   C's, that is stop 3.
2. In `reallyRoute`, right after `findMaxDev`, add `if (maxi < 0) return false;`
   with a comment that cites `route.c:142` and `fbd49b34f`. In `run`, return
   `[]` when `reallyRoute` returns `false` (AD-1), and document that a failed
   fit returns `[]` and never a partial route. Update `routeSpline`'s
   docblock: it returns `[]` exactly where C's `Proutespline` returns -1.
3. Journal the AD-2 verdicts for the allocation-only -1 paths, and add a
   `@see lib/pathplan/route.c:reallyroutespline` note listing them in the
   `reallyRoute` docblock. Port no dead branch.
4. Tests in `src/pathplan/route.branch.test.ts` per AD-5 (a)-(c), written
   first and red on the base. Expectations are literals (`toEqual([])`, and
   for the controls the exact points the base produces).

## Write-set

`src/pathplan/route.ts`, `src/pathplan/route.branch.test.ts`; scratch files
under `$TMPDIR` only; this plan's `decision-journal.md` and `harness/`.

## Read-set

`src/pathplan/route.ts:229-320`; carried 16.1.2
`lib/pathplan/route.c:68-157` and `:210-279`; `git -C ~/git/graphviz show -w
fbd49b34f`; [../decisions.md](../decisions.md) AD-1, AD-2, AD-5.

## Interface contract (consumed by T2)

`routeSpline(barriers: Edge[], route: Point[], slopes: [Point, Point]): Point[]`.
It returns `[]` if and only if C's `Proutespline` returns -1 on the same
input, apart from allocation failures. Otherwise it returns the same array as
the base, element for element.

## Acceptance criteria

- Given `2746`'s captured `routeSpline` input, when `routeSpline` runs, then
  it returns `[]` and does not throw.
- Given the two-point leaf input above with no barriers, when `routeSpline`
  runs, then it returns `[]`.
- Given an input whose first split half fits and whose second fails, when
  `routeSpline` runs, then it returns `[]` and not the partial `ops`.
- Given every existing `routeSpline` test, when `npm test` runs, then each
  passes unchanged.
- Given the instrumented native trace, when compared with the port's, then
  the journal states the first differing value, or "equal through the failing
  leaf", with both sides' numbers.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert; no data or contract change).

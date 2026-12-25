# T2: port both commits

## Context

C: `lib/pathplan/shortest.c` and `triang.c` in
`~/git/sseely/graphviz-carried-1613` (read-only). The trial port is in
[harness/trial-port.patch](../harness/trial-port.patch). Its output is right on
every listed id except sfdp `42` (accepted drift), but its names and comments
are throwaway.

## Task (tests first)

1. Port `tests/shortestpath_rounding.c`
   (`git -C ~/git/sseely/graphviz show 0becf6e8b`) to
   `src/pathplan/shortest.test.ts`, every block. It passes on the oracle.
2. Port `test_neato_multi_edge_around_node` for `polyline` and `true`: two
   edges, not on top of each other, and equal to native. Capture the values
   with `-Kneato -n -Tplain`; the port's option is `nop: 1`
   (see `test/nop-compound/oracle.test.ts`).
3. Unit tests for the new branches: a zero-length edge (`length2` 0), `t`
   clamped at both ends, the first of two equally near triangles wins, a
   distance just under 1e-6 is taken and one just over is not. Keep the tests
   of both failure messages (their points are 1 and 5 away).
4. `triang.ts`: replace `ccw` and its constants with the sign helper of
   [AD-2](../decisions.md). Rewrite `between`, `intersects` (C now computes the
   four signs once and has one `return` for each case) and `isdiagonal` as C
   has them. `anyCollinear`, `collinearIntersects` and `crossIntersects` split
   a C function that no longer has those parts: fold them into `intersects`.
5. `shortest.ts`: the sign tests in `isPolyCW`, `finddqsplit`, `fuGetPairLast`,
   `fuGetPairNormal` and `pointInTri`; then `MAX_ROUNDING`, `segDist2` and the
   second pass of `findTri`, fused as [AD-3](../decisions.md) lists. Use
   `dist2`, `fma`, `fmin` and `fmax` from `src/common/`.
6. Every ported symbol has its `@see`. The comment on `ccw` that explains
   rejected end points moves to `findTri` and says what is true now.

## Write-set

`src/pathplan/{triang,shortest}.ts`, `src/pathplan/shortest.test.ts`,
`src/pathplan/pathplan.test.ts`, one new test file for step 2 under
`src/layout/neato/`.

`src/layout/dot/dot-ortho-fusion.test.ts` calls `TriangHelper.between`: keep
that name and signature.

## Interface contract

`shortestPath(poly: Poly, eps: [Point, Point]): Point[] | null` is unchanged;
`null` still means failure, after one `console.warn` line.

## Acceptance criteria

- Given an end point 1e-14 outside a side, when `shortestPath` runs, then it
  returns the route the C test expects and prints nothing.
- Given an end point more than 1e-6 outside, when it runs, then it returns
  `null` and warns with C's message.
- Given `git grep -nE "ISCCW|ISCW|ISON|\bccw\(" src/pathplan`, then there is no
  match.
- Given `npm test`, then only the 8 tests of T3 fail.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible.

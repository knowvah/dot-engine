# T3: realedge, loop, reclaim warning, Proutespline failure (#276)

## Task

In `routeSplinesInternal` (`src/common/splines-routespl.ts:439-527`), port
C's `routesplines_` steps the port lacks, in C's order (AD-3, AD-4, AD-5):

1. **realedge** (C `routespl.c:271-277`): walk `pp.data` through
   `info.to_orig` while `edge_type !== NORMAL`. None found:
   `agerrorf('in routesplines, cannot find NORMAL edge')`, return `null`,
   before `checkPath`. Reuse the dump's walk (`dumpEdgeNames`,
   `DumpEdgeLike`): one helper returns the edge, the dump reads its names.
   C's `nedges++`/`nboxes +=` stay unported (AD-8).
2. **loop** (C `:308`, `:387-392`): after the flip and before the polygon
   loops, if the real edge's tail is its head:
   `agerrorf(\`in routesplines, edge is a loop at ${head name}\`)`, return
   `null` **with the boxes still flipped** (C returns before its unflip).
   The illegal prev/next returns already leave them flipped, as C does;
   keep that.
3. **Proutespline failed** (C `:443-448`): the existing
   `if (ps.length === 0) return null;` gains
   `agerrorf('in routesplines, Proutespline failed')` first. Comment: the
   signal is `routeSpline`'s `[]`, which #302 must produce.
4. **trivial bounds** (C `:468-507`): C's `is_horizontal`/`is_vertical`
   start as `spl.pn > 0`; guard `isTriviallyBounded` the same way.
5. **reclaim** (C `:509-545`): `runLimitLoop` returns C's `unbounded` flag;
   when set, `agwarningf(\`Unable to reclaim box space in spline routing for edge "${tail}" -> "${head}". Something is probably seriously wrong.\`)`,
   then the fallback already there (`makePolyline(pl)`, `limitBoxes(…,
   INIT_DELTA)`). Drop the re-scan (`anyUnbounded`).
6. **simpleSplineRoute** (`src/layout/dot/splines-flat-labeled.ts:235-240`,
   C `routespl.c:135-173`): return `null` when `routeSpline` returns `[]`
   (C returns NULL silently on `Proutespline` < 0).

## Tests first

- `data: null` → `null` + `Error: in routesplines, cannot find NORMAL edge`;
  a virtual edge whose `to_orig` chain ends in `null` → same; a virtual edge
  whose chain reaches a real one → routes as before.
- tail === head → `null` + `Error: in routesplines, edge is a loop at <name>`;
  assert the boxes are left flipped when the input had
  `boxes[0].ll.y > boxes[1].ll.y`.
- `vi.mock` the pathplan `routeSpline` to return `[]`: `routeSplines` returns
  `null` and prints `Error: in routesplines, Proutespline failed`;
  `simpleSplineRoute`'s caller sees `null` (test through the exported
  flat-labelled entry point, or export the helper for test only if that is the
  file's existing pattern).
- Probe `c276-reclaim` (`harness/probes/c276-reclaim.gv`): the port's stderr
  equals native's (`harness/native/c276-reclaim.err`): one warning line,
  `"a" -> "b"`. dot and xdot output unchanged (already equal native).
- A unit test where the loop exhausts `LOOP_TRIES` (a box the spline never
  reaches): warning printed once, boxes bounded by the polyline.

## Write-set

`src/common/splines-routespl.ts`, `src/common/splines-routespl.test.ts` or
`src/common/splines-routespl-diagnostics.test.ts`,
`src/layout/dot/splines-flat-labeled.ts`, a test beside it (new file allowed).

## Read-set

- `~/git/graphviz-16.1.2/lib/common/routespl.c:135-173, 256-559`
- `src/common/splines-routespl.ts:21-63, 405-527`
- `src/common/splines-path-begin.ts:225-240` (where `P.data` is set)
- `src/pathplan/route.ts:290-320` (why `[]` never comes today)
- `decisions.md#ad-3`, `#ad-4`, `#ad-5`

## Acceptance

- Given `pp.data === null`, when `routeSplines` runs, then it returns `null`
  and agerr gets `in routesplines, cannot find NORMAL edge`.
- Given a self-loop path, then `edge is a loop at <head>` and boxes stay
  flipped.
- Given `c276-reclaim`, when the port lays it out (dot, xdot), then stdout and
  stderr equal native's byte for byte.
- Given `routeSpline` mocked to `[]`, then `Proutespline failed` is printed
  and both callers return `null`.
- Smoke bytediff (T6 gate 5) shows no new `cannot find NORMAL edge`,
  `edge is a loop` or `Proutespline failed` line on any id.

## Observability / rollback

N/A — stderr text only. Reversible.

## Commit

`fix(T3): port routesplines_'s realedge, loop and reclaim diagnostics`

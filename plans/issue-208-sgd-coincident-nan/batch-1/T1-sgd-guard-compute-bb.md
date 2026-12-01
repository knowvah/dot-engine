# T1: remove the sgd guard; port compute_bb's NaN semantics

## Context

Read the README's table first: it gives the mechanism, origins, and the
prototype ([../harness/prototype.diff](../harness/prototype.diff)). The
prototype is evidence, not code to paste. It inlined `2147483647`, used
`__fmin` aliases, and also touched `polyVertexBB` by accident (then reverted).
Write the change properly: named constant, JSDoc `@see`, comments that cite C.

## Task

1. Red tests first (AD-1 and AD-2 in [../decisions.md](../decisions.md) list
   them). Confirm each fails on the base before changing source.
2. `src/layout/neato/sgd.ts:348`: delete `if (mag === 0) continue;`.
3. `src/layout/neato/splines.ts:842-866` `computeBBFromPos`: start at
   `INT_MAX` / `-INT_MAX`, use `fmin`/`fmax` from `src/common/libm-fminmax.ts`
   in its `expandbp`, and swap the `!Number.isFinite` fallback for a
   `g.nodes.size === 0` early return of the zero box. Keep the `@see
   lib/common/utils.c:compute_bb`, and cite `geomprocs.h:expandbp` /
   `expandbbf`.
4. `src/layout/pack/index.ts` `expandBounds` (`:84-97`), the raw-point arm of
   `expandBoundsByEdge` (`:146-152`) and `computeSubgraphBB` (`:192-199`): the
   same change. In the label arm (`:159-164`), use C `addLabelBB`'s comparisons
   (`utils.c:536-548`): `if (min < b.llx) b.llx = min` and so on. Check
   `updateBbBz` (refineSplines arm) against `emit.c:735-757`, and journal the
   result.
5. Layout-level test file `src/layout/neato/sgd-coincident.test.ts`: lay out
   `harness/repro.gv` with neato and render `dot` and `xdot`. Assert they equal
   `harness/native/repro.dot` / `.xdot` (read the files, or inline the expected
   strings). Do the same for `probe-apart.gv` (finite: proves that coincident
   nodes moved apart by an earlier term still give native). T2 adds the plain
   assertions.
6. Build a head bundle and run `node plans/issue-208-sgd-coincident-nan/harness/compare.mjs <bundle>`.
   Expect every row SAME except plain and plain-ext on `repro` and `2556`
   (those need T2). Journal the output.
7. Commit `fix(T1): …`.

## Write-set

`src/layout/neato/sgd.ts`, `src/layout/neato/sgd.test.ts`,
`src/layout/neato/splines.ts`, `src/layout/neato/splines.branch.test.ts`,
`src/layout/pack/index.ts`, `src/layout/pack/index.branch.test.ts`,
`src/layout/neato/sgd-coincident.test.ts` (new), this mission's
`decision-journal.md`.

## Read-set

`src/common/libm-fminmax.ts` (header and `fmin`/`fmax`);
`~/git/sseely/graphviz-carried-1612/lib/common/utils.c:520-643`;
`lib/common/geomprocs.h:40-66`; `lib/common/emit.c:735-780`;
`lib/neatogen/sgd.c:210-240`; `lib/neatogen/neatosplines.c:835-850`;
`src/layout/neato/splines.ts:830-1005`; `src/layout/pack/index.ts:60-200`;
`src/layout/neato/splines.branch.test.ts:770-790`.

## Acceptance criteria

- Given two coincident unfixed nodes and one term with `d > 0`, when
  `sgdIteration` runs, then all four coordinates are NaN (red on the base).
- Given a graph with one node at NaN, when `computeSubgraphBB(g, 0)` runs, then
  it returns `ll = (2147483647, 2147483647)`, `ur = (-2147483647, -2147483647)`.
  `computeBBFromPos` gives the same.
- Given a NaN node plus a finite node, then both functions return the finite
  node's box. Given an edge label at NaN, the label arm leaves the box
  unchanged.
- Given an empty graph, then both functions still return the zero box.
- Given `harness/repro.gv`, when laid out with neato, then `dot` and `xdot`
  output equal `harness/native/repro.dot` / `.xdot`.

## Quality bar

`npm run typecheck` clean. The touched test files pass. Complexity hooks
(30 NLOC per function, CCN 10) pass: split helpers if `expandBoundsByEdge`
grows.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: restore the six files to the base ([../decisions.md](../decisions.md#rollback)).

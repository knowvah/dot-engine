# T1: clear `par` and the removed slack nodes' links

## Context

Read the README's "What planning found" and "Why no reader can see the change"
first. The defect: `removeAuxEdges` (`src/layout/dot/position-aux.ts`, near the
end of the file) does what C's `remove_aux_edges` does, except the `free`s.
Two references C leaves dangling therefore stay live in the port:
`NodeInfo.par` and a removed slack node's own `next`/`prev`.

## Task

1. **Red.** Write the tests below and run them on the unchanged source. Journal
   the failing count. Every new assertion on `par`, `next` or `prev` must fail
   on the base.
2. **Green.** In `removeAuxEdgesNode`, add `n.info.par = undefined;` after the
   `save_out`/`save_in` restore (AD-1). In `removeSlackNodes`' `SLACKNODE`
   branch, after the `nnext.info.prev` write, add
   `n.info.next = undefined; n.info.prev = undefined;` (AD-2). Give each a short
   comment: C frees the object here and leaves the pointer dangling; in JS the
   reference would keep it alive; no reader (for `par`: `dfsRangeInit` writes it
   before any read in each `rank2`, and C's `feasible_tree` also zeroes it,
   `ns.c:669`).
3. Run the touched test files and `npm run typecheck`. Then run
   `node --expose-gc --import tsx plans/issue-204-ndpar-release/harness/retained.mts <c400>`
   once and check it shows `nodesWithPar=0 linkedSlackNodes=0`. Generate the
   prefixes with `GV_TESTS=~/git/graphviz-16.1.2/tests bash plans/issue-145-2475-heap/harness/prefix.sh $TMPDIR/i204 "100 400"`.
4. Commit `fix(T1): clear par and slack links in removeauxedges` (body: one
   line of why, `Refs: #204`).

## Tests

In `position-aux.branch.test.ts` (extend the existing describe blocks):

- `removeAuxEdgesNode`: given a node with `info.par` set to an edge, then
  after the call `info.par` is `undefined` (both branches: with and without
  `out`/`in`).
- `removeSlackNodes`: in each of the three removal cases (head, middle, tail),
  the removed slack node's `info.next` and `info.prev` are `undefined`. In the
  middle case also assert the surviving neighbours' links (already tested;
  keep them).
- `removeAuxEdges`: given a chain `a → sn → c` where every node has a `par`,
  then after the call `a` and `c` have no `par`, and `sn` has no `par`, `next`
  or `prev`.

New `position-aux.release.test.ts` (layout level, through the real pipeline,
following how other dot tests in `src/layout/dot/*.test.ts` lay out a parsed
graph, for example `position.test.ts`):

- Given `digraph { subgraph cluster_a { a -> b } b -> c; c -> c [label=x] }`
  laid out with dot, then every node in `g.info.nlist` has `info.par ===
  undefined`, and for each cluster `info.ln` and `info.rn` have
  `info.next === undefined` and `info.prev === undefined`.
- Same graph: no node in `g.info.nlist` has `node_type === SLACKNODE` (this
  already holds and guards the walk).

## Read-set

- `src/layout/dot/position-aux.ts` (the removal functions, ≈ lines 340-370)
- `src/layout/dot/position-aux.branch.test.ts` (lines 730-805)
- `src/layout/dot/position.ts:181-215` (`dotPosition`)
- `src/layout/dot/ns-range.ts:160-264`, `src/layout/dot/ns.ts:225-330`,
  `src/layout/dot/ns-core.ts:90-105` (the `par` readers)
- `~/git/graphviz-16.1.2/lib/dotgen/position.c:553-585`,
  `~/git/graphviz-16.1.2/lib/common/ns.c:661-670,1247-1360`

## Write-set

`src/layout/dot/position-aux.ts`, `src/layout/dot/position-aux.branch.test.ts`,
`src/layout/dot/position-aux.release.test.ts` (new), this mission's
`decision-journal.md`.

## Acceptance criteria

- Given the base source, when the new assertions run, then each `par`,
  `next` or `prev` assertion fails.
- Given the head, when `removeAuxEdges(g)` runs, then every node that was in
  the `nlist` has no `par`, and every removed slack node has no `next` or `prev`.
- Given c400 on the head, when `retained.mts` runs, then it prints
  `nodesWithPar=0` and `linkedSlackNodes=0`.
- Given `npm run typecheck`, then exit 0.

## Observability requirements

N/A: no new observable operation. Heap evidence is T2's.

## Rollback notes

Reversible: two field writes per function. Reverting restores the base's
retention and nothing else.

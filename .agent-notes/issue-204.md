# issue #204: references C leaves dangling after `remove_aux_edges`

## Observation: the port and C differ in who writes `ND_par`
- **Context**: checking that clearing `NodeInfo.par` at the end of `dotPosition` cannot be seen by a later network simplex run.
- **Finding**: C writes `ND_par` in two places per `rank2`: `feasible_tree` zeroes it for every node through `ND_subtree_set(n, 0)` (`lib/common/ns.c:669`; `ND_subtree`/`ND_subtree_set` are macros over `ND_par`, `ns.c:302-303`, so the tight-tree search reuses the field as a `subtree_t *`), and `dfs_range_init` then writes the tree edge for every node of the spanning tree (`ns.c:1252-1283`). The port keeps subtrees in a `Map` (`src/layout/dot/ns-subtree.ts`), so `feasibleTree` never touches `par`: only `dfsRangeInit` (`ns-range.ts:182,192`) and `dfsRange` (`:234,259`) write it. A node's `par` therefore survives from one run into the next run's `feasibleTree` in the port, where C has already zeroed it. Every port reader (`ns-core.ts:100`, `ns.ts:235,258,292`, `ns-range.ts:121-122,230,258`) runs after `initCutvalues` → `dfsRangeInit` in the same run, so the stale value is never read.
- **Impact**: a new reader of `par` placed before `initCutvalues` in a run (inside `feasibleTree`, `tightTree`, the subtree merge) would read the previous run's tree edge in the port and 0 in C. Add the C zeroing at the top of `feasibleTree` first if such a reader is ever ported.
- **Confidence**: High

## Observation: a C `free` with a pointer left dangling is a retained object in the port
- **Context**: `remove_aux_edges` (`lib/dotgen/position.c:553-585`) frees every x-pass aux edge and every slack node. The port's `removeAuxEdges` did everything except the `free`s.
- **Finding**: two pointers dangle in C after it and were live references in the port: `ND_par` of every node in the root `nlist` (the x-pass tree edge, which holds its `EdgeInfo` and a slack `Node` through `Edge.tail`), and a freed slack node's own `ND_next`/`ND_prev` (`GD_ln`/`GD_rn` keep two slack nodes per cluster reachable, and each stale `next` reached the next slack node). On the c400 prefix of `2475_1` (8,020 nodes) that was 8,020 tree edges through `par`, and 8,028 removed slack nodes reached over stale `next`/`prev` from the 800 cluster `ln`/`rn` nodes (two per cluster, all 800 still linked and still holding a `par`), held from the end of position to `freeLayout`. The heap left by layout fell by 14.6 MiB with both cleared (57.5 → 42.9, post-GC `heapUsed`, bytes / 2^20), about 1.9 KiB per node; that is heap growth divided by the node count, attributed to the two references, not a sum of object sizes from a snapshot. Measured across `dotPosition` on c400 (post-GC `heapUsed` before `createAuxEdges` and after `removeAuxEdges`): +11.8 MiB on the base, −2.9 MiB with both cleared; native +0.2 MB (issue #204, the issue's units). The drop below the pre-position level was not traced to its objects; the issue's snapshot counted 6,001 edges reachable through `par` before position (left by the rank pass), which the clear also releases.
- **Impact**: when porting a C cleanup function, read each `free` as "which fields still point at this object", and drop those in the port where no later reader exists. `GD_ln`/`GD_rn` themselves were left: `make_lrvn` tests `if (GD_ln(g)) return`, and `dot_compute_bb` reads `ND_rank(GD_ln(g))` (only from `set_aspect`, before `remove_aux_edges`). The peak heap is inside the x pass and does not move.
- **Confidence**: High

## Observation: a failing `toEqual` on a `Node` prints the whole graph
- **Context**: the first red run of `position-aux.release.test.ts` compared `[ln.info.next, …]` with `[undefined, …]`.
- **Finding**: vitest's diff serialises the `Node`, its `NodeInfo`, the graph and every node reachable from it: several thousand lines for a five-node graph.
- **Impact**: assert on a boolean or a name (`n.info.next !== undefined`, `nodes.map((n) => n.name)`) when the expected value is "no object", so a regression gives a readable failure.
- **Confidence**: High

## Observation: a probe count named for what it anchors reads as what it reaches
- **Context**: the code review of #204 read "800 linked slack nodes" (c400) as the number of slack nodes the stale links retained.
- **Finding**: `retained.mts` counted the cluster `ln`/`rn` nodes that still held a `next` or `prev`, which is two per cluster by construction (800 on 400 clusters). Walking `next`/`prev` from those anchors reaches 8,028 other removed slack nodes on the base (866 on c100, 17,474 on c800) and 0 on the head. The probe's heap figures are `heapUsed / 1048576`, so MiB, and were written as "MB"; the per-node figure came out as 1.8 "KB" by mixing the two (it is 1.86 KiB on c400).
- **Impact**: a retention probe should print the reach (objects found by walking the reference), not only the number of roots that hold it, and should print its unit. Divide by 1024 or by 1000 throughout, not one of each.
- **Confidence**: High

## Observation: post-GC `heapUsed` across a large layout is bimodal
- **Context**: repeating `retained.mts` on the 2475_1 prefixes during the #204 review.
- **Finding**: `retainedByLayout` repeats to 0.1 MiB on c100 (8.4) and c400 (42.9, five runs across three sessions), but c800 reads one of two values 1.2 MiB apart on either tree (head 88.9 or 90.1, base 120.7 or 121.9), independent of load (5 to 40).
- **Impact**: one run is enough for a difference of tens of MiB; for a difference near 1 MiB take three runs and report the values. The cause of the two levels was not looked for.
- **Confidence**: Medium

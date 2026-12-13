<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: collapse every rank set, then every cluster

**Agent:** inline. **Depends on:** nothing.
**Commit:** `fix(T1): collapse rank sets before clusters`

## Context

`node_induce` drops a node from a cluster when a rank set has already marked it. One
pass in declaration order does that only when the rank set comes first. When the
cluster comes first, the node is unioned into both sets, and `mark_clusters` deletes it
too late: the cluster's ranks then describe nodes it no longer has.

## Write-set

| File | Change |
|---|---|
| `src/layout/dot/rank-collapse.test.ts` | new, written first |
| `src/layout/dot/rank-collapse.ts` | new: `collapseSetsPass`, `collapseSets` ([AD-1](../decisions.md#ad-1-the-two-functions-live-in-a-new-file)) |
| `src/layout/dot/rank.ts` | drop `collapseSets` (lines 331-343), import it; correct the section comment |
| `docs/process-statics.md` | line 62: the `rank.ts` lines that read `clType`, and the new file |

## Read-set

- Patch 0002 (README); `src/layout/dot/rank.ts:153-360,500-513`
- `src/layout/dot/rank.branch.test.ts:615-660` (helpers and the existing wrapper test)

## Steps

1. Write the tests of the acceptance criteria and see them fail. Take the native
   `-Tplain` values from the carried oracle, and say so in the file header.
2. Port `collapse_sets_` branch for branch: `is_local_cluster` is
   `c === CLUSTER && clType === LOCAL`; a local cluster collapses in the cluster pass
   only, anything else with a class in the rank-set pass only, and a subgraph without a
   class is walked in both. Under `clusterrank=global|none` a cluster still goes to
   `collapseRankset`, in the first pass. Carry the C's comment on why the order matters.
3. `collapseSets(rg, g)` runs the pass with `false`, then with `true`.

## Interface contract (consumed by `rank.ts`)

```ts
/** @see lib/dotgen/rank.c:collapse_sets */
export function collapseSets(rg: Graph, g: Graph): void;
```

## Tests that turn red

These use a graph that no longer breaks. T2 and T3 repair them; leave them red here and
list them in the commit body. Any other red test is stop condition 3.

| File | Cases |
|---|---|
| `src/gvc/node-in-box-pad.test.ts` | the `abort-*` ones |
| `src/layout/dot/conc.test.ts` | `rebuild_vlists failure propagation` (3) |
| `src/layout/dot/empty-rank-2759.test.ts` | both |
| `src/layout/dot/newrank.test.ts` | `newrank moves c onto b ...` |
| `src/common/shape-diagnostics.test.ts` | `dot-c225-anon-rankset` |
| `src/common/edge-in-box.test.ts` | `corpus 1581 under dot ...` |

## Acceptance criteria

- Given each graph of `test_2760_rankset_after_cluster`, when rendered as plain, then the
  output equals native and the two nodes of the rank set have the same y.
- Given the same graphs with the rank set declared before the clusters, when rendered as
  plain, then the output equals native, as it did before the change.
- Given a cluster followed by a rank set that shares a node, for each of `same`, `min`,
  `max`, `source` and `sink`, when `dot1Rank` runs, then the node is no longer in the
  cluster's node set and no warning is printed.
- Given a rank set inside a plain subgraph that follows the cluster, when `dot1Rank` runs,
  then the node leaves the cluster too (the walk of a subgraph without a class).
- Given `clusterrank=global`, when the graph is laid out, then its output equals native
  (the branch that sends a cluster to `collapseRankset`).

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gate 1 green; gate 2 red only as listed. Every function has its `@see`. Change nothing
else in `rank.ts`.

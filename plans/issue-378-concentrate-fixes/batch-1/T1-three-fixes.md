<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: port the three concentrate=true fixes

**Agent:** inline. **Depends on:** nothing.
**Commit:** `fix(T1): port three concentrate=true fixes`

## Context

With `concentrate=true` the port draws an arrowhead at a node's centre, draws a repeated cluster
edge twice, and drops an edge that differs from another only in its port. Upstream fixed the three
in graphviz!5212, and the carried oracle has the fixes.

## Write-set

| File | Change |
|---|---|
| `src/layout/dot/concentrate-5212.test.ts` | new, written first: the MR's seven graphs, #234's graph and the two `line-*` probes against native |
| `src/common/splines-clip.test.ts` | unit cases for the reversed test |
| `src/layout/dot/classify.branch.test.ts` | `handleClusterMergeable` under `concentrate` |
| `src/layout/dot/cluster.branch.test.ts` | `interclexp` skips an `IGNORED` edge |
| `src/layout/dot/conc.branch.test.ts` | `resolveDownRep`, `resolveUpRep` with ports that differ |
| `src/common/splines-clip.ts` | patch 0004 |
| `src/layout/dot/classify.ts`, `src/layout/dot/cluster.ts` | patch 0005 |
| `src/layout/dot/conc.ts` | patch 0006 |

## Read-set

- The C ranges and patches in the README; [harness/prototype.patch](../harness/prototype.patch)
- `src/common/splines-clip.ts:400-425` and `:462-480`
- `src/layout/dot/classify.ts:318-360`, `cluster.ts:100-125`, `conc.ts:120-165`
- `src/layout/dot/rank-minmax.test.ts:1-60` (how a native `-Tplain` reference is written)
- `harness/probes/*.gv`; `test/helpers/stderr.ts`

## Steps

1. Write the tests of the acceptance criteria and see them fail. Take references from the carried
   oracle (`GVBINDIR=/tmp/ghl1613-carried`) and say so in the file header.
2. **0004.** `getPortConfig` takes the two end nodes that `resolveEndpoints` returns, so
   `clipAndInstall` calls `resolveEndpoints` first, as the C does its `SWAP` first
   ([AD-2](../decisions.md#ad-2-the-reversed-test-reads-the-ends-after-the-swap)). Then
   `reversed = tn !== orig.tail && (tn === orig.head || hn === orig.tail)`. Carry the C's comment.
   The file may not pass 507 lines: pick `[tail, head]` ports once instead of four conditionals.
3. **0005.** In `handleClusterMergeable`, when `prev` has a `to_virt` and the root has
   `concentrate`, set `e.info.edge_type = IGNORED` instead of merging. In `interclexp`, skip an
   `IGNORED` edge after the `agContainsEdge` test; `prev` stays as it is. Carry the C's comment.
4. **0006.** Both `resolve*Rep` functions also require
   `portcmp(f.info.head_port, e.info.head_port) === 0` (down) or the tail ports (up).

Write it from the C. The prototype shows one form that passes every check below; its one-line style
is not a model.

## Interface contract

Internal to each file. `getPortConfig(tn: Node, hn: Node, orig: Edge)` is called only by
`clipAndInstall`. The exported signatures of `resolveDownRep`, `resolveUpRep` and `interclexp` do not
change.

## Acceptance criteria

- Given the seven `mr-*.gv` graphs, when rendered as plain, then stdout equals native and stderr is
  empty. Also, as the MR's tests assert: every edge of the `mr-449-*` graphs has a spline; in the
  `mr-695-*` graphs each (tail, head) pair is drawn once; in the `mr-732-*` graphs no arrow tip is
  inside its head node.
- Given `issue-234.gv`, when rendered as plain, then stdout equals native.
- Given `line-no-concentrate.gv` and `line-record-no-concentrate.gv`, when rendered as plain, then
  stdout equals native (a reversed flat edge takes its ports after the swap).
- Given a piece whose tail is virtual and whose head is the original's head, when it is installed,
  then the head port's `clip` and box are used. The mirror case (virtual head, original tail), a
  true reversal by tail, and one by head each have a case.
- Given an `IGNORED` edge into a cluster, when `interclexp` runs, then its `to_virt` stays unset and
  it is not in `ND_other`. Given a repeated cluster edge without `concentrate`, then it is merged as
  before.
- Given a kept node with an edge to the same node at another port, when `resolveDownRep` or
  `resolveUpRep` runs, then it makes a new virtual edge; at the same port it reuses the edge.

Expected red after this task: only the 13 tests that [T2](../batch-2/T2-repair-tests.md) lists.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gate 1 green; gate 2 red only as listed above. Every touched function keeps its `@see`.

<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: move the reorder family and add the early exit

**Agent:** inline. **Depends on:** nothing.
**Commit:** `perf(T1): stop reorder at a pass that exchanges nothing`

## Context

`reorder` makes one bubble pass per node of the rank. A pass reads the order, the
medians and `left2right`, and changes only the order, so after a pass that
exchanges nothing every later pass exchanges nothing too.

## Write-set (all in `src/layout/dot/`)

| File | Change |
|---|---|
| `mincross-reorder.ts` | new: the moved functions and the early exit |
| `mincross-reorder-equiv.test.ts` | new: old sort as reference, rank generator |
| `mincross-reorder.test.ts` | new: the pass-count tests of step 4 (added during execution) |
| `mincross-order.ts` | drop the moved code (lines 221-318) and unused imports; import `reorder` |
| `mincross-order.test.ts`, `mincross-order.branch.test.ts`, `mincross-window.test.ts`, `mincross-reorder-perf.test.ts` | import path; `reorderFindRp` renamed to `findComparable` |

## Read-set

- C: `ef7eb456d:lib/dotgen/mincross.c` 1406-1440 and 1582-1640 (see README)
- `src/layout/dot/mincross-order.ts:221-343`, `mincross-cross.ts:51-108,180-195`
- [AD-1](../decisions.md#ad-1-a-new-file-mincross-reorderts),
  [AD-5](../decisions.md#ad-5-the-old-sort-is-kept-only-in-the-test)

## Steps

1. Write `mincross-reorder-equiv.test.ts` first. Copy the base's four functions
   into it unchanged as the reference (`git show de388a82:src/layout/dot/mincross-order.ts`).
   Add a seeded generator (no `Math.random`) that builds two identical root and
   subgraph ranks per case, varying: rank size 1-12 in a window with `vStart` 0 and
   above; few distinct medians, so ties are common; nodes with no median
   (`-1` and `undefined`); 0-3 clusters; cluster skeleton vnodes
   (`ranktype` CLUSTER and `node_type` VIRTUAL); a `flat` matrix on about a third
   of the ranks, with `flip` on and off; `reverse`, `hasfixed` and remincross on
   and off; `r` 0 and 1. Both ranks' `valid` flags start true.
2. Move the functions with their comments. `reorder` becomes `reorderBubble` plus
   a `reorder` that keeps the two `rank === undefined` guards and calls it.
   Extract `invalidateRank(ctx, r)`.
3. Add the early exit in the C's position: after the pass, before `ep--`. Keep the
   C's comment. `reorderInner` already returns whether its pass exchanged.
4. Add a test that the early exit is taken: a sorted rank of n nodes with
   `hasfixed` set makes one pass. Count reads of one node's `mval` through a
   getter, so `src` needs no hook.

## Interface contract (consumed by T2)

```ts
export function reorder(ctx: MincrossContext, g: Graph, r: number, reverse: boolean, hasfixed: boolean): void;
export function reorderBubble(/* same */): void;
export function findComparable(g: Graph, vlist: Node[], lp: number, ep: number): { rp: number; muststay: boolean }; // shared result object
export function invalidateRank(ctx: MincrossContext, r: number): void;
```

The test file exposes to T2: the generator, the reference sort, and a compare
helper that checks the root's node list, every node's `order`, and both flags.

## Acceptance criteria

- Given 20,000 or more generated ranks, when the reference and the new `reorder`
  run on equal copies, then node lists, orders and both `valid` flags are equal.
- Given a sorted rank with `hasfixed` set, when `reorder` runs, then exactly one
  pass is made and `valid` stays true.
- Given a rank that needs exchanges, when it has r > 0, then ranks r and r-1 are
  invalid; with r = 0, only rank 0 is touched.
- Given the moved tests, when they run, then only import lines and the renamed
  function changed in them.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gates 1 and 2. Every function carries `@see lib/dotgen/mincross.c:<name>`; the
file header names both MRs and #375. Change nothing else in the moved code.

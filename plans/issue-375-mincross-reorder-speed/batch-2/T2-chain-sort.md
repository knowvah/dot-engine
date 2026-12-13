<!-- SPDX-License-Identifier: EPL-2.0 -->

# T2: port the chain sort

**Agent:** inline. **Depends on:** T1 (its functions and its test generator).
**Commit:** `perf(T2): work out reorder's remaining reverse passes`

## Context

With `reverse`, equal medians exchange in every pass, so T1's early exit never
fires on a rank with ties. When every pass compares the same positions, those
positions form chains that sort independently. Once a chain is sorted, each
further `reverse` pass only moves the first node of each run of equal values to
the end of its run, so the remaining passes are a rotation.

## Write-set (all in `src/layout/dot/`)

| File | Change |
|---|---|
| `mincross-reorder.ts` | the functions below; `reorder` picks the path |
| `mincross-utils.ts` | `ChainScratch` type and `chainScratch?` on `MincrossContext` |
| `mincross-cross.ts` | export `isClusterSkeletonVnode` (added during execution) |
| `mincross-reorder.test.ts` | one test per branch (the file comes from T1) |
| `mincross-reorder-equiv.test.ts` | coverage counters for both paths |

## Read-set

- C: `ef7eb456d:lib/dotgen/mincross.c` 1406-1640 (see README)
- [AD-2](../decisions.md#ad-2-any-exchange-invalidates-the-rank),
  [AD-3](../decisions.md#ad-3-the-scratch-space-lives-on-the-context),
  [AD-4](../decisions.md#ad-4-read-ctxremincross)

## Functions

| C | Port | Watch for |
|---|---|---|
| `reorder_is_positional` | `reorderIsPositional(ctx, g, r)` | `flat` may be `undefined`; `mval` may be `undefined` (means -1); read the window at `vStart` |
| `chain_scratch_reserve` | `chainScratchReserve(ctx, n)` | AD-3 |
| `chain_pass` | `chainPass(s, m, reverse)` | returns "was already sorted", which is false only if a strictly greater value moved; also report whether it exchanged (AD-2) |
| `reorder_chain` | `reorderChain(ctx, g, r, m, reverse)` | `passesLeft` starts at `n - 1` with the **rank's** n, not the chain's m; write through the root rank at the saved orders |
| `reorder_chains` | `reorderChains(ctx, g, r, reverse)` | `slots` hold indexes into `rk.v`; a `muststay` pair ends the chain and the right node starts the next one |
| `reorder` | dispatch | `hasfixed` is unused on the chain path, as in the C |

`findComparable` returns a shared object: read `rp` and `muststay` before the next
call.

## Steps

1. Write `mincross-reorder.test.ts` first, red: one test per branch of the
   functions above, with exact node lists.
2. Port the functions in the C's order, with the C's comments and `@see` tags.
3. Extend the equivalence test. Count, over the generated cases: chain path,
   bubble path, chain path with remincross and two or more clusters, a rotation
   with `shift` not 0, and a rotation that returns the rank to its initial order.
   Assert each counter is at least 100, so the test cannot pass by missing a path.

## Acceptance criteria

- Given 20,000 or more generated ranks per setting of `reverse` and remincross,
  when the reference and `reorder` run, then node lists, orders and both `valid`
  flags are equal, and every counter in step 3 is at least 100.
- Given two nodes with equal medians alone on a rank and `reverse`, when `reorder`
  runs, then the order is unchanged and `valid` is false (AD-2).
- Given three nodes with equal medians alone on a rank and `reverse`, when
  `reorder` runs, then the result equals three single rotations: the initial order.
- Given a rank with a `flat` matrix, or (without remincross) a clustered node that
  has no median, or nodes of two clusters, when `reorderIsPositional` runs, then it
  returns false; with remincross and no matrix it returns true.
- Given a rank wider than the current scratch, when `reorder` runs, then the
  scratch grows; on a narrower rank the same arrays are reused.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the commit.

## Quality bar

Gates 1 and 2. `npx vitest run --coverage src/layout/dot/mincross` shows
`mincross-reorder.ts` at 90% or more for lines, branches and functions. No
allocation per pass or per chain.

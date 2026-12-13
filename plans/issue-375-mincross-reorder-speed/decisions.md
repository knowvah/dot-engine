<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #375

## Auto-confirmed (unattended)

No person confirmed these; each names what was rejected and the evidence.

### AD-1: A new file `mincross-reorder.ts`

- **Context:** `mincross-order.ts` is 401 lines; the port adds roughly 200, and the
  complexity hook blocks files over 500.
- **Decision:** move the reorder family to `src/layout/dot/mincross-reorder.ts` and
  import `reorder` from it in `mincross-order.ts`. No re-exports: the four tests
  that import the moved names change their import path.
- **Rejected:** adding to `mincross-order.ts` (over the limit); re-exporting
  (a second path for one symbol).
- **Names:** `reorderFindRp` becomes `findComparable` and the old `reorder` becomes
  `reorderBubble`, as in the C. `reorderFindLp` and `reorderInner` keep their names:
  they are parts of `reorder_bubble` that the port had already split out.

### AD-2: Any exchange invalidates the rank

- **Question:** when does the chain sort set `valid = false`?
- **Finding:** the old sort invalidates when any pass exchanged something. The
  fork's `reorder_chain` invalidates only if a node **ends** somewhere else. They
  differ when the `reverse` rotation brings every run back to its start: two nodes
  with equal medians, alone on a rank, exchange twice; the old code leaves the rank
  invalid, the fork's leaves it valid.
- **Evidence:** `harness/valid-flag-probe.ts`, run on `de388a82`: 339,456 random
  ranks that take the chain path. Orders differ on 0. The fork's flag differs on
  12,891, all with `reverse`, all with the final order equal to the initial one.
  The "any exchange" flag differs on 0.
- **Decision:** `reorderChain` returns true if any `chainPass` exchanged a pair.
  This is the one deliberate deviation from the fork's C. State it in the
  function's doc comment, with this reason.
- **Why:** the issue says the `valid` flags must be equal, and the port's
  behaviour then cannot change at all. No exchange is missed by the early stop:
  with `reverse`, a run of equal values already exchanges in the first pass.
- **Cost:** some recounts in `ncross` that the fork's C skips; the old code did
  them too.
- **Rejected:** the C's line as written. It cannot be seen in the output (an
  unchanged order has an unchanged crossing count), and it is closer to the C, but
  it fails the issue's own acceptance test. It is a one-line switch if the
  maintainer prefers it; the test's flag assertion then becomes "valid stays true
  exactly when the order is unchanged".

### AD-3: The scratch space lives on the context

- **Context:** the C passes `chain_scratch_t *` through `mincross_step` and
  `reorder`. In the port `reorder` already has 5 parameters, the hook's limit.
- **Decision:** an optional `chainScratch?: ChainScratch` on `MincrossContext`,
  created by `chainScratchReserve(ctx, n)`, replaced when a rank needs more room.
  Arrays: `slots` and `orders` as `Int32Array`, `mvals` as `Float64Array`,
  `nodes: Node[]` (the C's `chain_item_t` as two parallel arrays, so a pass does
  not allocate). `chain_scratch_free` is not needed: memory only, and the context
  dies with the layout.
- **Rejected:** a sixth parameter (blocked); a module-level scratch (the
  module-globals fitness test exists to stop that); a fresh array per chain
  (garbage in a hot loop).

### AD-4: Read `ctx.reMincross`

`reorderIsPositional` reads `ctx.reMincross`. `left2right` reads the module twin in
`mincross-cross.ts`; `mincross.ts:154` and `:397` set both on adjacent lines, and
nothing else writes either. Rejected: a getter in `mincross-cross.ts`, which would
shift lines that `docs/process-statics.md` and the fitness test cite. Tests that
call `reorder` with remincross on must set both, through one helper.

### AD-5: The old sort is kept only in the test

The equivalence test holds a verbatim copy of the base's `reorder`, `reorderInner`,
`reorderFindLp` and `reorderFindRp` as its reference. Rejected: exporting an old
path from `src` (dead production code); comparing with stored results (covers fewer
ranks).

### AD-6: Commit type `perf`

`perf(dot): ...`: the only intended change is speed. semantic-release makes it a
patch release.

## Operational readiness

- **Observability:** N/A, no new observable operation.
- **Rollback:** Reversible; revert the commit. No data or API change.
- **Scale:** the sort's cost on a rank of n nodes falls from n passes to the passes
  needed to sort it. Scratch memory is linear in the widest rank.
- **Failure mode:** a changed layout. Detected by gates 5 and 6, and by the
  maintainer's full bytediff before the merge.

## Baseline

`de388a82`, 2026-12-12: `npm run typecheck` exit 0; `npm test` exit 0 (661 files,
17180 tests). Load was 15 to 29 from a bytediff of another session that uses this
worktree's `test/tools`. Do not stop it, and do not edit `test/tools`.

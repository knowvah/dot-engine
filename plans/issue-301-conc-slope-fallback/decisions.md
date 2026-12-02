# Decisions: issue #301

## Auto-confirmed (unattended)

Planned unattended (`/plan-mission --unattended #301 --branch
chore/issue-queue`). Each decision took the planner's recommendation; rejected
options and evidence are listed so the maintainer can audit them. Evidence:
[harness/planning-smoke.md](harness/planning-smoke.md).

Source line numbers in this file (`splines-path-shared.ts:45-58` and `:38-44`,
`edge-route-chain.ts:186`, `:180-185` and `:158-161`) are at the base
`62434299`; the commit moved them.

### AD-1: port `conc_slope`'s two fallbacks verbatim

**Question.** How does `concSlope` (`src/common/splines-path-shared.ts:45-58`)
take 16.1.2's `154365525` (no out edges) and `fe5ff99a6` (no in edges)?

- **A (chosen).** Mirror C 16.1.2 `lib/common/splines.c:295-320` line for line.
  Keep the two sum loops, then `if (cntIn > 0) { x1, y1, mIn = atan2(y1, x1) }
  else mIn = atan2(y, x)`, and `if (cntOut > 0) { x2, y2, mOut = atan2(y2, x2) }
  else mOut = atan2(-y, -x)`. Return `(mIn + mOut) / 2.0`. Keep the operand
  order and the separate `x`/`y` locals, so the doubles are C's.
- **B (rejected).** Guard the division only (`cntIn ? sIn / cntIn : 0`) and
  keep one expression. That is not C's fallback: C changes the whole angle, not
  the mean, and B gives a different theta.
- **C (rejected).** Return early with a fixed theta when a count is 0. Not C.

**Absent list.** The port reads `n.info.in?.size ?? 0`. C's lists are always
allocated (the 16.1.1 crash was at `list[0]` of an empty list, address 0, past
both sum loops). The port's `undefined` list counts as size 0 and takes the
fallback, as the calloc-zeroes hazard in CLAUDE.md says. Keep the coercion.

Context: the port divides by zero (NaN) or throws a TypeError where C 16.1.2
falls back. Decision: A. Consequence: the `cnt_in == 0` branch is reached by no
corpus input (planning reach scan), so T1's unit tests are its only coverage.

### AD-2: restore C's merge test at the last `endpath`

**Question.** The port never reaches the fallback. Its `endSeg`
(`src/layout/dot/edge-route-chain.ts:186`) tests `splineMerge(portEdge.head)`.
C tests `spline_merge(aghead(e))` on the chain walk's edge `e` and passes
`hackflag ? &fwdedgeb.out : e` to `endpath`
(`lib/dotgen/dotsplines.c:1851-1852`; the smode close at `:1797` passes the
same `e` to both). Does #301 restore C's test?

- **A (chosen).** `endSeg` tests `splineMerge(chainEdge.head)`, the node C
  tests, and still calls `endPath` on `portEdge`. One token changes. For every
  `endSeg` caller, `chainEdge` is C's `e` at that call:
  - `closeSmodeSeg` passes the same edge as both.
  - `closeDeadEnd` with `ei === 0` passes `beginEdge`/`segs[0]`. C's `e` is
    `fwdedgea.out`, whose head is `aghead(le)`, the first vnode, which is
    `segs[0].head`.
  - `finishChain` passes `endEdge`/`segs[ei]`.
- **B (rejected).** Keep the port's test and port only the fallback. The
  fallback would then be unreachable from the port's entry points, and the
  port would keep a deviation whose only reason was 16.1.1's crash. The
  comment at `:180-185` says so, and it calls that test "as C does", which is
  wrong. At 16.1.2 the deviation gives an unconstrained end slope where native's
  is constrained.
- **C (rejected).** File it as a follow-up. The fix is one token, in the same
  call chain (`endpath` → `conc_slope`). The queue rules put a defect in the
  ported function's path inside the mission when it is in the write-set.

**Evidence.** Planning probe: with A and AD-1 together, the port makes
native's 4 `conc_slope` calls in native's order with native's values
(-2.2915247133493564 on `Ho0er0est`, then -1.0774406980986058 three times).
With A alone it throws on `2764_1`. With neither it makes 3 calls. The reach
scan over every `concentrate=true` corpus id (21) and golden (11) finds only
`2764` and `2764_1`. The svg is byte-equal between base and candidate on all 32.

**beginSeg.** It tests `splineMerge(portEdge.tail)`. C tests
`spline_merge(tn)` with `tn = agtail(e)`, where `e` is the edge passed to
`beginpath`, so they agree. Only its comment changes ("Symmetric to endSeg"
becomes false).

### AD-3: tests

- **Unit (T1)**, in `src/common/splines-path-shared.test.ts`: one test per
  branch, on hand-built nodes. Both counts > 0 is the old formula, unchanged.
  `cnt_out == 0` gives `mOut = atan2(-y, -x)`. `cnt_in == 0` gives
  `mIn = atan2(y, x)`. Both 0 gives the mean of the two fallbacks. Absent
  `info.in`/`info.out` takes the fallback with no throw. Expected values come
  from the C formula written out in the test with the node's numbers, and the
  test says which C line each one mirrors.
- **Regression (T2)**: new `src/layout/dot/conc-slope-2764.test.ts` ports
  upstream `test_2764` (`tests/test_regression.py:6509-6525`, which asserts
  only "no crash"). It does three things:
  1. Renders `tests/2764.dot` and `tests/2764_1.dot`, verbatim, on svg, xdot,
     `-Tdot`, plain, json and cmapx with no throw. `-Tplain` must equal native
     16.1.2 carried's stdout, pinned with the oracle named in the header.
  2. Records the merge slopes. `vi.mock('../../common/splines-path-shared.js')`
     wraps `setStartTheta`/`setEndTheta`. Those are cross-module calls from
     `splines-path-begin.ts`/`splines-path-end.ts`; `concSlope` itself is
     called within its own module and cannot be intercepted. The wrapper
     records `merge`-true slopes (the start theta, and the end theta − π).
  3. Asserts the recorded slopes equal native's lldb values, in order.

  The test must fail before T2's change (3 values, no `Ho0er0est` entry).

### AD-4: comments that become false

- `concSlope`'s docblock (`:38-44`) says merge nodes "always carry both lists".
  Rewrite it: the 16.1.2 fallbacks, with `@see lib/common/splines.c:conc_slope
  (16.1.2, 154365525, fe5ff99a6)`. Mention that a merge test on the chain's head
  can hand it the real head of a hackflag edge (`2764`).
- `endSeg`'s comment (`:180-185`): replace it with C's rule (merge on the walk's
  edge head, endpath on the hackflag view) and cite `dotsplines.c:1797,
  1851-1852`.
- `beginSeg`'s comment (`:158-161`): drop "Symmetric to endSeg" and say that
  `portEdge.tail` is C's `tn`.

### AD-5: docs change only in `docs/known-divergences.md`

Delete the #301 row of the 16.1.2 table (`docs/known-divergences.md:1428`). Its
claim "none in the walked corpus" stays true; the row goes because the work is
done. `docs-site/*/divergences.md` (23 locales list #301) are stale already and
tracked by #311: add one comment there naming #301. Registries, dashboards and
`PARITY-*.md` are out of scope (the maintainer's pre-merge survey). ADR-0004 is
history; leave it.

### AD-6: no ADR-0003 carve-out applies

This is the oracle's own behaviour (16.1.2, ADR-0004), not a carried fix. No
`oracle-patches/` entry and no new divergence, so no maintainer ruling is
needed. The issue's maintainer comment (2026-11-26) says the port can be done
from the C diff and the upstream test input, and that there is no registry row
to flip.

## Baseline

On `62434299` at planning: `npm run typecheck` exit 0; `npm test` 634 files,
16358 passed. No `lint` script exists; the queue gates replace it. Under the
planning candidate (AD-1 + AD-2, no new tests), `npm test` also passed 16358.

## Rollback

Reversible. The mission is one squashed commit on `chore/issue-queue`. That
commit also holds this plan directory, the project journal row and the docs
edit, and `plans/` is kept, so do not revert the whole commit. To undo the
behaviour only, revert it without committing and put the kept files back:

```sh
C=$(git log --format=%H --grep='^Refs: #301$' -- src/common/splines-path-shared.ts)
git revert --no-commit "$C"
git checkout HEAD -- plans/ .agent-notes/issue-301.md
git commit
```

`git revert` merges, so later edits to the same files survive or show up as
conflicts. (`git checkout "$C"^ -- <paths>` would overwrite them silently; use
it only while no later commit touches those files.) The docs sentence in
`docs/known-divergences.md` goes with the revert, and #301's row comes back to
the pending table.

**The two source edits are one unit.** Do not revert one alone:

- `src/common/splines-path-shared.ts` alone (the fallbacks gone, the merge
  still tested on the chain edge's head): `2764` and `2764_1` throw on every
  format, a TypeError on the empty out list's `list[0]`. Planning measured it
  ([harness/planning-smoke.md](harness/planning-smoke.md), "Candidate fix").
- `src/layout/dot/edge-route-chain.ts` alone (the merge tested on the real
  head again): nothing throws, the port stops asking for the slope and leaves
  the end unconstrained, and the slope rows of
  `src/layout/dot/conc-slope-2764.test.ts` fail with three merges and no
  `Ho0er0est` (journal, T2's red check).

**What changes for a consumer.** No API, data or file-format contract changes.
`concSlope` no longer returns NaN or throws for a node with an empty in or out
list. One shape of multi-rank concentrated edge gets native's constrained end
slope: an edge whose chain ends at a merge vnode and that is routed through the
hackflag views. In the corpus that is only `2764`/`2764_1`, and their drawings
do not move.

What that evidence covers: the reach scan read the 21 applicable dot corpus
ids and the 11 goldens whose input text sets `concentrate=true`, and on the
two ids it reaches the constrained piece of the route lies inside the head
node and is clipped away. It does not show that the slope is inert in general.
On an input where that piece survives the clip, the edge's last bezier can
differ from the previous release's, and the difference is toward native
16.1.2, which constrains the same slope. No such input is known. The only
place the change is observable on the corpus is the theta `setEndTheta`
stores, which `src/layout/dot/conc-slope-2764.test.ts` pins. The other
engines are not reached: `splineMerge` in `src/layout/neato/splines.ts` always
returns false.

Observability: N/A, a library layout function.

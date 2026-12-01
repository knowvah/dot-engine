# Decisions: issue #208

## Auto-confirmed (unattended)

| # | Question | Taken | Rejected | Evidence |
|---|---|---|---|---|
| AD-1 | Port native's NaN, or keep the guard as an accepted divergence (the issue's question) | Port: remove the guard and carry the NaN through bb and the writers | Keep the guard and add an accepted divergence | CLAUDE.md: "Port every branch", "Still in doubt: keep the C behavior". A new divergence is the maintainer's call, so the port can't accept one itself. Precedent: the journal rows for #144 / #197 (osage `inf`/`nan`, `scanStrtod`), the `fcvtzs` NaN → 0 row, #323 (`libm-fminmax`). The prototype reaches native on 18/18 jobs with neutral finite output (160/160 bytediff) |
| AD-2 | How the port's `compute_bb` treats NaN | C's forms: `INT_MAX` / `-INT_MAX` start values, `fmin`/`fmax` from `src/common/libm-fminmax.ts` for the `EXPANDBB` / `expandbp` arms, `if (v < bb)` comparisons for the `addLabelBB` arm, and no not-finite fallback. A graph with no nodes still gets the zero box | (a) Special-case NaN in the writers. (b) Keep ±Infinity starts with `fmin`/`fmax`: gives ±Infinity bb, not native's ±INT_MAX | `geomprocs.h:45-66`, `utils.c:536-548,596-597`; native `bb="0,0,-4.295e+09,-4.295e+09"` = translate of `{INT_MAX, -INT_MAX}`. The prototype equals native on the repro and on `2556` |
| AD-3 | `printG5` on non-finite values and −0 | Print `nan`, `inf`, `-inf`, `-0`, as macOS `printf("%.5g")` does (checked at planning with a C program: `-0\|nan\|nan\|inf\|-inf` for −0, NaN, −NaN, +inf, −inf) | Keep `String(v)` | `output.c:66-74`; `printfNonFinite` in `src/util/printf-round.ts:89` already models the same libc |
| AD-4 | A6b (`2556`) once it equals native | Close it: drop or close the accepted entry per the file's own convention, and rewrite the A6b section as "(closed)" with the real mechanism in English and all 23 locales (refresh the source hashes) | Leave A6b open with stale, wrong text | With the prototype, `2556` sfdp is SAME in all six formats. A6b's "(int)NaN" story is contradicted by `fmin`/`fmax` in `geomprocs.h` |

## AD-1: remove the guard

`sgdIteration` (`src/layout/neato/sgd.ts:336-355`) drops `if (mag === 0)
continue;`. No other line changes. The JSDoc's `@see` stays. A unit test calls
`sgdIteration` on two coincident unfixed nodes with `d > 0` and expects all
four coordinates to be NaN. A third node joined to one of them by a second term
after the first must become NaN too. A layout-level test pins the repro's
native plain text from `harness/native/repro.plain`.

## AD-2: compute_bb NaN semantics

Two port functions mirror `compute_bb`:

- `computeBBFromPos` (`src/layout/neato/splines.ts:842-866`), used by
  `splineEdgesShifted` (C `spline_edges`, `neatosplines.c:835-850`).
- `computeSubgraphBB` and its helpers `expandBounds` and `expandBoundsByEdge`
  (`src/layout/pack/index.ts:84-199`), the final bb of every non-dot engine and
  pack's component box.

In both: start at `{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}`. Use `fmin`/`fmax`
for node boxes and raw spline points (C `EXPANDBB` → `expandbbf`, and
`expandbp`). Use C's `if (min < bb.LL.x) bb.LL.x = min` form for edge labels
(`addLabelBB`). Replace the not-finite fallback with an explicit
`g.nodes.size === 0` early return of the zero box. For an empty graph that keeps
today's result, which is what the old fallback gave whenever there were no
nodes (edges need nodes). Comment that C leaves `GD_bb` untouched there
(`utils.c:590-594`), and that the port's callers assign a zero box. Check the
`refineSplines` arm's `updateBbBz` against `emit.c:735-757` (comparisons,
NaN-skipping). Fix it only if it differs.

*As built:* the shared pieces (`startBounds`, `expandbp`, `expandbbf`,
`addLabelBB`) are in a new module, `src/common/compute-bb.ts`, which both
functions call; `INT_MAX` is exported from `src/common/arith.ts`. See the
README Summary, "Decisions to review" 1 and 3.

*Consequence on finite input:* none. `fmin`/`fmax` equal `Math.min`/`Math.max`
on finite operands, −0 included (`libm-fminmax.ts` header). An `INT_MAX` start
differs from Infinity only if every node lies beyond ±2^31 points.

Tests (branch tests next to the existing ones in
`src/layout/pack/index.branch.test.ts` and
`src/layout/neato/splines.branch.test.ts`): one NaN-positioned node gives
`{INT_MAX, INT_MAX, -INT_MAX, -INT_MAX}`. NaN plus a finite node gives the
finite node's box. A NaN label is ignored. The empty graph still gives the zero
box. Update the existing test at `splines.branch.test.ts:775` (its title names
the removed `Number.isFinite` guard).

## AD-3: printG5

`printG5` (`src/render/map.ts:103`): NaN → `nan`, +inf → `inf`, −inf → `-inf`,
−0 → `-0`, +0 → `0`. Reuse `printfNonFinite` if you export it from
`src/util/printf-round.ts` (that file is in T2's write-set), or keep a local
equivalent. `src/render/map.branch.test.ts:72-74` asserts today's `'Infinity'`
/ `'NaN'` and changes to the C text. Add −0.

*As built:* `printfNonFinite` stays private. A new exported
`printfGSpecial` (zero and non-finite values; it throws for a value that has
digits) is what `printG5` calls. See the README Summary, "Decisions to
review" 2.

## AD-4: A6b

Only after T1 and T2, and only to the extent that `compare.mjs` shows `2556`
SAME. If every format is SAME, close the entry. If some formats still differ,
keep the entry and rewrite its bound to what remains, with the mechanism. The
section's part (2), edge draw suppression, is SAME in xdot and svg with the
prototype. Check it on the head before writing.

*As built:* closed, and two accepted entries were retired, not one
(`accepted-divergences-engines.json` and `accepted-divergences-json.json`).
The locale pages are translated but their `sourceHash` is not refreshed
(#311). See the README Summary, "Decisions to review" 4 and 5.

## Baseline (planning, `274f3d43`)

- Working tree clean at start. Branch `chore/issue-queue` checked out at
  `274f3d432cddf82e4d1455330e4afa81c67ed9b9`.
- `npm run typecheck` exit 0. `npm test`: 629 files, 16234 tests, all pass.
- No lint script exists. `typecheck` is the static gate.
- `compare.mjs`: base [harness/results-base.txt](harness/results-base.txt)
  (6/18 SAME), prototype [harness/results-prototype.txt](harness/results-prototype.txt)
  (18/18).

## Rollback

Reversible, no migration. Output changes only for layouts with non-finite
coordinates, and for plain output of −0. `git show --stat <the mission commit>`
is the authority on what changed. To roll back, restore to the base
(`274f3d43`), together:

- **Source:** `src/layout/neato/sgd.ts`, `src/layout/neato/splines.ts`,
  `src/layout/pack/index.ts`, `src/layout/pack/poly-place.ts`,
  `src/render/map.ts`, `src/render/dot/xdot-ops.ts` (a comment only),
  `src/util/printf-round.ts`, `src/common/arith.ts`. Delete
  `src/common/compute-bb.ts`, which the base does not have.
- **Tests:** restore `sgd.test.ts`, `splines.branch.test.ts`,
  `pack/index.branch.test.ts`, `pack/poly-place.branch.test.ts`,
  `map.branch.test.ts`, `printf-round.test.ts`, `arith.test.ts`. Delete the
  new `compute-bb.test.ts`, `neato/sgd-coincident.test.ts` and
  `sfdp/nan-layout.test.ts`.
- **Registries:** put the `2556` entry back in both
  `test/corpus/accepted-divergences-engines.json` and
  `test/corpus/accepted-divergences-json.json`.
- **Docs:** `docs/known-divergences.md` and all 23
  `docs-site/<locale>/divergences.md` pages (the A6b section and the three
  passages that point at it).
- **Gate pin:** `test/golden/line-limit-baseline.txt` (`splines.ts` back to
  1014).

Order matters for a partial rollback. The `fillLine` change in
`poly-place.ts` (with `croundInt` in `arith.ts`) exists because the guard is
gone: never revert `poly-place.ts` or `arith.ts` while `sgd.ts` keeps the guard
removed, or a nan component packed beside a finite one hangs again
(`harness/probes/twocomp.gv`). Restore the guard in `sgd.ts` first, or
everything at once.

Keep this directory and the journal rows (CLAUDE.md keeps `plans/`), so don't
`git revert` the whole squashed commit.

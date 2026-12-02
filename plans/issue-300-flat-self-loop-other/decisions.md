# Decisions: issue #300

## Auto-confirmed (unattended)

Planned unattended (`/plan-mission --unattended #300`). Each decision took the
planner's recommendation; rejected options and evidence are listed so the
maintainer can audit them.

### AD-1: port the filter as an explicit `skipLoops` argument

**Question.** How does the port add `aghead(e) != agtail(e)` to the `ND_other`
scan only (not the `ND_flat_in` scan)?

- **A (chosen).** Give the private helper `hasNonAdjacentLabel(edges, skipLoops)`
  a second, required boolean; `rankHasNonAdjacentLabel` passes `false` for
  `flat_in` and `true` for `other`. Two or three changed lines.
- **B (rejected).** A second helper `hasNonAdjacentNonLoopLabel`. About eight
  new lines: `src/layout/dot/flat.ts` is 539 lines at HEAD, and the
  complexity hook (`~/.claude/hooks/check-complexity.py:232-237`) blocks any
  write that grows a file over 500 past its HEAD length. Comments would have
  to be trimmed to make room.
- **C (rejected).** Inline the `other` loop in `rankHasNonAdjacentLabel`. Same
  line growth as B, and the function's CCN rises.

**Evidence.** C 16.1.2 `lib/dotgen/flat.c:286-292`: the filter is on the
`ND_other` loop only; the `ND_flat_in` loop (`:280-285`) is unchanged. Upstream
commit `33bead027`, one line.

Context: the port's helper is shared by both scans. Decision: A. Consequence:
both call sites name the choice; the C has no helper, so there is no function
boundary to keep.

### AD-2: port `test_2870` as a pinned regression test

**Question.** What test proves the symptom equals native?

- **A (chosen).** New `src/layout/dot/flat-self-loop-2870.test.ts`: the four
  upstream inputs `tests/2870_{0,1,2,3}.dot` verbatim. Upstream asserts only
  that `dot` exits 0. The port test asserts that every input renders without
  throwing on the six walked formats (svg, xdot, `-Tdot`, plain, json, cmapx),
  that each `-Tplain` equals native 16.1.2 carried's stdout, and that
  `2870_3` lays out with `g.info.abomShift` 0 (the issue asks that the
  abomShift renumbering is not entered).
- **B (rejected).** Add the inputs to `empty-rank-2759.test.ts`: that file is
  about the 16.1.1 empty-rank guards, a different upstream issue.
- **C (rejected).** Rely on the corpus row `2870_3`: no committed registry holds
  it (#298 AD-4), so nothing in `npm test` would catch a regression.

**Evidence.** Planning probe ([harness/planning-smoke.md](harness/planning-smoke.md)):
with the filter, the port's svg, xdot, plain and json for `2870_3` equal native
16.1.2 carried.

### AD-3: keep stale-comment fixes inside the mission

The comments that describe 16.1.1's unfiltered scan become false. Fix them in
the same commit, because they would mislead the next reader: `flat.ts`'s
docblocks on `rankHasNonAdjacentLabel` and `needsAbomination` (`@see` moves to
`16.1.2, 33bead027`); `flat.branch.test.ts`'s describe titles and the
self-loop test (it flips to `false`); and `flat-other-label.test.ts`'s
`SRC_A`/`SRC_H` docs, which say "Abomination fires" for a labeled rank-0
loop. Planning measured that native 16.1.1 and 16.1.2 carried give identical
svg and plain on probe-a and probe-h, so their pinned values stay. Re-label
them as 16.1.2 after T1 re-checks.

Rejected: leave the comments (they would describe behaviour the port no longer
has); file a follow-up (the files are in the write-set anyway).

### AD-4: docs change only in `docs/known-divergences.md`

Delete the #300 row from the 16.1.2 table (`:1428`), and change the paragraph
below it (`:1433-1436`) from "`2870_3` is the #300 row above" to say that
`2870_3` equals native on every format it walks. Registries, dashboards and
`PARITY-*.md` are out of scope: the maintainer's pre-merge survey writes them,
and no committed registry holds `2870_3` (#298 AD-4). ADR-0004's lines 49-61 are
history; leave them.

### AD-5: no ADR-0003 carve-out applies

This is the oracle's own behaviour (16.1.2, ADR-0004), not a carried fix. No
`oracle-patches/` entry, no new divergence, no maintainer ruling needed.

### AD-6: earlier symptom fixes stay

Upstream's commit message says the earlier empty-rank guards (`ca3353d80`,
`1a77ac9df`, `8e06a6261`, `d49e3a529`, `9fca64d0f`) "are still required". The
port's equivalents (`position-ycoords.ts` guards, `self-loop.ts:sizeyAtMaxrank`,
`empty-rank-2759.test.ts`) are not touched.

## Baseline

On `cf01e5ac` at planning: `npm run typecheck` exit 0; `npm test` 633 files,
16334 passed. No `lint` script exists; the queue gates replace it. Under the
planning scratch fix, `npm test` failed exactly one test,
`flat.branch.test.ts > rankHasNonAdjacentLabel > returns true for a labeled
self-loop in other`, which AD-3 flips.

## Rollback

Reversible. The mission is one squashed commit on `chore/issue-queue`
(`fix(dot): skip self loops in flat_edges' other scan as 16.1.2 does`). That
commit also holds this plan directory, the project journal row,
`.agent-notes/issue-300.md` and the docs edit, and `plans/` is kept, so do not
revert the commit whole. To undo the behaviour only, take the code, its tests
and the docs row back from the commit's parent:

```sh
git checkout <commit>^ -- src/layout/dot/flat.ts \
  src/layout/dot/flat.branch.test.ts src/layout/dot/flat-other-label.test.ts \
  src/layout/dot/empty-rank-2759.test.ts src/layout/dot/position-ycoords.ts \
  docs/known-divergences.md
git rm src/layout/dot/flat-self-loop-2870.test.ts
```

After it `2870_3` throws again on every format (`recomputeMaxht`,
`src/layout/dot/position-ycoords.ts`), and #300 is open work again.

**What changes for a consumer.** No API, data or file-format contract changes.
Layout output does change for one shape, as it does between native 16.1.1 and
16.1.2: a graph whose lowest rank has a labeled self-loop in `ND_other` as its
only labeled non-adjacent edge, with the gate open (a cluster, or a flat edge
on that rank). The port no longer adds the empty rank above it. In the corpus
only `2870_3` changes, from a throw to native's drawing; the reach scan's other
four ids drop a rank that moved nothing. The mission journal's T4 diagnosis row
has an input whose drawing moves (`2870_3` without `rankdir=LR`).

Observability: N/A, a library layout function.

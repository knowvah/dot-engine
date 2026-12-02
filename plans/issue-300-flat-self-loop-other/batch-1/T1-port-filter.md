# T1: port the `ND_other` self-loop filter, with tests

## Context

Graphviz 16.1.2 `33bead027` (upstream #2870, #2759) adds
`aghead(e) != agtail(e)` to `flat_edges`' `ND_other` scan before
`abomination(g)`:

```c
/* lib/dotgen/flat.c:276-293 (16.1.2) */
if (GD_rank(g)[0].flat || GD_n_cluster(g) > 0) {
  ...
  for (j = 0; !found && (e = ND_flat_in(n).list[j]); j++)
    if (ED_label(e) && !ED_adjacent(e)) { abomination(g); found = true; }
  for (j = 0; !found && j < ND_other(n).size; j++) {
    e = ND_other(n).list[j];
    if (ED_label(e) && !ED_adjacent(e) && aghead(e) != agtail(e)) { abomination(g); found = true; }
  }
}
```

Without the filter the port adds an empty rank for a labeled rank-0 self-loop.
On `2870_3` (`ranksep="1.0 equally"`) the `flatEdges` re-run of `setYcoords`
reads that rank's missing leader and throws at
`src/layout/dot/position-ycoords.ts:142` (`recomputeMaxht`), as 16.1.1
segfaulted in `set_ycoords`' recompute-maxht block, `lib/dotgen/position.c:811-824`
(its `rank[r].v[0]` reads are at 816 and 818).

## Task (TDD)

1. **Red.** In `src/layout/dot/flat.branch.test.ts`:
   - flip `returns true for a labeled self-loop in other` (`:755-760`) to expect
     `false` and retitle it (cite `flat.c:286-292`, 16.1.2, `33bead027`);
   - add: a labeled, non-adjacent self-loop in **`flat_in`** still returns
     `true` (the filter is on `ND_other` only; one test per branch);
   - add to `needsAbomination`: gate open by a cluster, rank 0's only labeled
     edge is a non-adjacent self-loop in `other`, so it returns `false` (the
     `2870_3` shape);
   - retitle the two describes from `16.1.1` to `16.1.2`.
2. **Red.** Create `src/layout/dot/flat-self-loop-2870.test.ts` (AD-2), modelled
   on `src/layout/dot/empty-rank-2759.test.ts`: verbatim sources of
   `~/git/graphviz-16.1.2/tests/2870_{0,1,2,3}.dot`; native 16.1.2 carried
   `-Tplain` stdout for each, captured with the oracle (run `oraclePreflight`
   first; header names the binary and `GVBINDIR`); for each input, assert no
   throw on svg, xdot, dot, plain, json, cmapx and `plain` equal to native;
   assert native's stderr is empty and the port's `agseterrf` capture is
   empty; for `2870_3`, a `createDefaultContext().layout(g, 'dot')` leaves
   `g.info.abomShift` at 0 (see `src/gvc/rerender.test.ts:257-265` for the
   pattern). Confirm `2870_3` fails before the fix.
3. **Green.** `src/layout/dot/flat.ts` (AD-1): `hasNonAdjacentLabel(edges,
   skipLoops: boolean)`; the loop's test gains `&& !(skipLoops && e.head ===
   e.tail)`; `rankHasNonAdjacentLabel` passes `false` for `flat_in` and `true`
   for `other`. Do not grow the file past 539 lines (the hook blocks it).
4. **Comments (AD-3).** In `flat.ts`, rewrite the docblocks of
   `hasNonAdjacentLabel`, `rankHasNonAdjacentLabel` (`:417-423`) and
   `needsAbomination` (`:433-444`): `@see lib/dotgen/flat.c:flat_edges
   (16.1.2, 33bead027) 276-293`. Drop "no loop filter, so a labeled self-loop
   counts". Replace the last sentence of `needsAbomination`'s doc (the
   self-loop example no longer holds) with one true at 16.1.2 or delete it.
   In `src/layout/dot/flat-other-label.test.ts`, re-render probe-a and probe-h
   natively with 16.1.2 carried. Planning found them equal to 16.1.1, so the
   constants stay. Re-label the header and the two `NATIVE_*` docs as 16.1.2,
   and say that at 16.1.2 the loop no longer triggers abomination. Do the same
   check for the other `NATIVE_*` constants in the file: re-capture each, and
   if one differs, stop (stop 3).
5. Check `src/layout/dot/self-loop-abomination.test.ts`: lay out its `SRC`
   and read `g.info.abomShift`. If it is still 1 (the labeled `sh0018->sh0010`
   flat edge keeps the gate's scan true), journal it and leave the file
   alone. If it is now 0, the test no longer reaches the path it is named for.
   Journal that and file it per the queue rules' new-defect procedure (test
   coverage, `lib/dotgen/dotsplines.c:dot_splines_`). Do not rewrite it here.
6. Gates 1-2, then commit `fix(T1): …`.

## Write-set

`src/layout/dot/flat.ts`, `src/layout/dot/flat.branch.test.ts`,
`src/layout/dot/flat-self-loop-2870.test.ts` (new),
`src/layout/dot/flat-other-label.test.ts`.

## Read-set

`~/git/graphviz-16.1.2/lib/dotgen/flat.c:250-335`; `git -C ~/git/graphviz show
-w 33bead027`; `src/layout/dot/flat.ts:380-470`;
`src/layout/dot/flat.branch.test.ts:700-850`;
`src/layout/dot/empty-rank-2759.test.ts` (pattern);
`src/gvc/rerender.test.ts:250-266` (abomShift read);
[../harness/planning-smoke.md](../harness/planning-smoke.md).

## Acceptance criteria

- Given a rank whose only labeled non-adjacent edge is a self-loop in
  `ND_other`, when `rankHasNonAdjacentLabel` runs, then it returns `false`.
- Given the same self-loop in `ND_flat_in`, when it runs, then it returns `true`.
- Given `tests/2870_3.dot`, when rendered on each of the six formats, then none
  throws, `-Tplain` equals native 16.1.2 carried, and `g.info.abomShift` is 0.
- Given `tests/2870_{0,1,2}.dot`, when rendered, then `-Tplain` equals native.
- Given the full unit suite, when `npm test` runs, then it passes with no other
  test edited than those named here.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).

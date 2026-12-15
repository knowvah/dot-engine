<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: gates, journals, squash

## Task

1. Run the gates from the [README](../README.md#quality-gates) in order. Record
   each in the mission journal.
2. **Gate 5.** `git diff --stat <base> -- src` must be empty. Then the queue
   rules' bundle bytediff does not apply. Journal the empty diff. If `src/`
   changed, that is stop condition 1.
3. **Gate 6, the targeted survey.** The nine twopi arrows ids, chosen because
   they are the A1 family and the only rows the pin can reach.
   - The five rows come from T2's walk; journal their status, `nDiffs` and
     `firstDiff`, before and after.
   - The four others: confirm the committed rows are unchanged.
   - The plain and json twopi rows of all nine are unchanged.
   - T1's 40-run histograms stand as the native measurement.
4. Add one row to `plans/decision-journal.md`. Write `.agent-notes/issue-391.md` on
   two points: the probe cache makes a hand edit to a walk row last only until the
   next survey, and how pins work. Check first that no note already covers them.
5. Comment on #391 with: the pin file, the five new rows, the dashboard counts,
   the histograms, and the observations below. Do not close it; it closes when the
   branch merges.
6. Fill in this brief's README `## Summary`. Then `git tag
   issue-391/pre-squash`, `git reset --soft <base>`, and one commit:

   ```
   test(corpus): pin the twopi arrows rows as oracle-nondeterministic

   Native twopi draws Z->I and i->Z two or three ways from run to run (GTS
   edge order by address), so five A1 rows had no single native output.
   The walk probe's per-machine cache kept them diverged; a committed pin
   list now marks them oracle-nondeterministic on every walk.

   Refs: #391
   ```

   Commit with `git -c commit.gpgsign=false commit -F <msgfile>`.

## Observations to report (not to act on)

- `json-parity-twopi`: `share-newarrows` reads `accepted`, while its four
  siblings read `oracle-nondeterministic` (AD-2).
- The other four arrows ids could be pinned for the same reason. That is for
  the maintainer to decide (AD-2).

## Write-set

`plans/issue-391-twopi-arrows-nondeterministic/decision-journal.md`,
`plans/issue-391-twopi-arrows-nondeterministic/README.md` (Summary and batch
checkboxes), `plans/decision-journal.md`, `.agent-notes/issue-391.md`.

## Acceptance criteria

- Given the gates, when run, then 1–4 pass, Gate 5's `src/` diff is empty and
  Gate 6 is journalled.
- Given the finish, when `git log --oneline <base>..` runs, then it shows exactly
  one commit with footer `Refs: #391`, and the tag `issue-391/pre-squash` exists.

## Observability

N/A.

## Rollback

Reversible: `git revert` the one commit.

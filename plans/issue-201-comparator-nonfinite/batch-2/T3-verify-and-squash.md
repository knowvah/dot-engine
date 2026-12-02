# T3: verify, file the follow-up, squash

## Task

1. Run gates 1-4 of the [README](../README.md#quality-gates-in-order-record-each-in-the-journal)
   and journal each. Gate 5 is n/a (no `src/` change); journal that.
2. Run the [targeted survey](#targeted-survey) and journal the table.
3. File one `follow-up` issue (AD-4): `compare-map.ts:131-132` and its `extractNumbers`
   (`:100-107`), `compare-plain.ts:330`, `compare-dot.ts:454` let a NaN delta pass; the fix
   is `test/golden/compare-numeric.ts`. Labels `follow-up` and the area; not `queue:ready`.
4. Tick the status boxes, add the project-journal row, write `.agent-notes/issue-201.md`.
5. Squash per the README's "Finish" step.

## Targeted survey

How the ids were chosen: the only corpus rows whose native output holds a non-finite token
(scan of the xdot oracle cache for all engines at planning; the svg cache has none). For
each, render the port's svg and xdot at the head, render native with the carried oracle
(after `oraclePreflight`), and run the base comparators (from `git show <base>:...` into
`$TMPDIR`) and the head comparators on the same pair.

| Engine | Id | Format | Expected base | Expected head |
|---|---|---|---|---|
| osage | 1221, 1332, 2721 | svg | pass | pass |
| osage | 1221, 1332, 2721 | xdot | pass | pass |
| sfdp | 2556 | svg | fail, 9 diffs | fail; journal count |
| sfdp | 2556 | xdot | fail, 6 diffs | fail; journal count |

A head `fail` on an osage row is stop condition 4. A changed `2556` count is expected
(accepted A6, NaN-garbage serialization): journal the head count and the new diff paths for
the maintainer's survey; do not edit `PARITY-sfdp.md` or the acceptance.

## Write-set

`plans/issue-201-comparator-nonfinite/decision-journal.md`, this brief's `README.md` and
batch overviews (status boxes only), `plans/decision-journal.md`, `.agent-notes/issue-201.md`.

## Acceptance criteria

- Given gates 1-4, then each exits 0 and the journal records it.
- Given the survey, then every row matches the table, and the journal holds the head
  `2556` counts.
- Given the follow-up issue, then it exists with label `follow-up` and is not
  `queue:ready`.
- Given `git log --oneline <base>..HEAD`, then it is exactly one commit, subject
  `test(golden): compare non-finite numbers exactly in xdot and svg`, footer `Refs: #201`,
  with tag `issue-201/pre-squash` on the pre-squash tip.

## Observability requirements

N/A — no new observable operations.

## Rollback notes

Reversible: revert the squashed commit; the tag keeps per-task history.

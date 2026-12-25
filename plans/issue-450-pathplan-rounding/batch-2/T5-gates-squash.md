# T5: gates, journals, squash

## Task

1. Gates 1–4 from the
   [README](../README.md#quality-gates-in-order-record-each-in-the-journal).
2. Bundles: `npm run build:js` on the head, copy `dist/index.js` to
   `$TMPDIR/head.mjs`. For the base, do the same in a temporary detached
   worktree under `$TMPDIR` (as `.agent-notes/issue-145.md` describes), then
   remove it.
3. <a id="gate-5"></a>**Gate 5.** Run in the background, after `uptime` shows a
   load under 12:

   ```sh
   npx tsx test/tools/bytediff.ts $TMPDIR/base.mjs $TMPDIR/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/smoke.json
   ```

   Compare each changed output with the oracle.
4. <a id="gate-6"></a>**Gate 6** (under two minutes):

   ```sh
   npx tsx plans/issue-450-pathplan-rounding/harness/survey.ts $TMPDIR/head.mjs
   ```

   The ids are those whose native output the MR changes, from the issue's sweep
   of 1021 ids under six engines, plus the two that still fail.

   | Rows | Pass |
   |---|---|
   | dot `1332`, `2470` | no native output, 3 diagnostics on each side |
   | sfdp `241_0`, `241_1` | `@0.01=0` |
   | sfdp `42` | `@0.5` at most 492 (the base); 170 at planning. No structural diff at 0.5 ([AD-4](../decisions.md#ad-4)) |
   | the other 20 | `bytes=true` |

   Every row has the same number of diagnostics on both sides.
5. Report lists: sfdp `42` under "accepted-row changes", with the counts at both
   tolerances. Any row that uses the queue's second exception goes under
   "toward-native changes".
6. Add one row to `plans/decision-journal.md`: the mechanism, both commits, the
   ids that move, the retired entries, the gates. Name patches 0027 and 0028
   for every reference that moved (ADR-0003).
7. `.agent-notes/issue-450.md` if something novel turned up. Correct
   `.agent-notes/pathplan-fma-contraction-map.md` where it names `ccw`.
8. Comment on #450 with the result, including that `1332` and `2470` still fail
   natively. Do not close it.
9. Squash as the README's "Finish" says.

## Write-set

`plans/issue-450-pathplan-rounding/**`, `plans/decision-journal.md` (one row),
`.agent-notes/issue-450.md`, `.agent-notes/pathplan-fma-contraction-map.md`.

## Acceptance criteria

- Given the head, when gate 6 runs, then every row meets the table.
- Given the squashed head, when the log from the base is listed, then it shows
  exactly one commit, with footer `Refs: #450`.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (the tag keeps the per-task history).

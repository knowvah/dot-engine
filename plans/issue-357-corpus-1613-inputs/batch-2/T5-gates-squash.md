# T5: gates, record, squash

## Task

1. Run gates 1–4 from the README, in order, and record each result in
   [../decision-journal.md](../decision-journal.md).
2. <a id="gate-5"></a>**Gate 5 (port unchanged).** `git diff --stat <base> -- src`
   lists only T3's test files and fixture (plus any comment-only `@see` line T3
   journalled). Build the base bundle (a temporary worktree under `$TMPDIR` at
   `<base>`; symlink `node_modules`, then `npm run build:js`) and the head bundle
   (`npm run build:js`), and copy each `dist/index.js` to `$TMPDIR` as `.mjs`.
   The two sha256 values must match. If T3 added a comment to a production file,
   a difference made only of comments passes: check it with `diff` before calling
   it a halt. Then run
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs <smoke-ids> <out>.json`
   with the smoke list at `~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt`
   (read-only): every job must be identical. Remove the temporary worktree with
   `git worktree remove`.
3. Gate 6 is T2's `classification.md`. Link it in the journal, and say how the
   ids were chosen (the eight entries T1 changed are the whole reach: no `src/`
   behaviour changes).
4. Add one row to `plans/decision-journal.md`. Write `.agent-notes/issue-357.md`
   only for something novel (candidates: `2750` as a library exit rather than a
   render skip; the port's single-graph `parse` against native's multi-graph
   run; any T2 attribution). Otherwise say so in the journal row.
5. Fill a "Summary" section at the end of this plan's README and tick the batch
   boxes, then squash per the README's "Branch and commits".
6. Comment on #357: the brief path, the classification table, the issues
   commented or filed, the hand-off note (the eight ids have no registry rows
   until the pre-merge survey, and `2750` reads `oracle-error`), and smoke-list
   suggestions. Do not close the issue.

## Write-set

`plans/decision-journal.md`, this plan's `decision-journal.md` and `README.md`
(the summary and batch checkboxes only), `.agent-notes/issue-357.md`; a comment on
#357.

## Acceptance criteria

- Given the head, when gates 1–4 run, then each exits 0 (gate 3: 5/5).
- Given the base and head bundles, when the smoke bytediff runs, then every job
  is identical, and the sha256 values match or differ only in comments.
- Given the squash, when `git log --oneline <base>..` runs, then it shows exactly
  one commit with footer `Refs: #357`, and the tag `issue-357/pre-squash` exists.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (`git reset --soft` is local; the pre-squash tag keeps
the per-task history).

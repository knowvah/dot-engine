# T5: gates, record, squash

## Task

1. Gates 1–4 from the README, in order; record each result in
   [../decision-journal.md](../decision-journal.md).
2. <a id="gate-5"></a>**Gate 5 (port unchanged).** `git diff --stat <base> -- src`
   lists only T3's test file(s) and comment-only lines. Build the base bundle (a
   temporary worktree under `$TMPDIR` at `<base>`; symlink or install
   `node_modules`, then `npm run build:js`) and the head bundle
   (`npm run build:js`); copy each `dist/index.js` to `$TMPDIR` as `.mjs`. If
   T3 touched only test files and comments, the two sha256 values should match;
   a mismatch from comment-only edits is expected only if esbuild keeps
   comments, so check with the diff of the two bundles before calling it a
   halt. Then run
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs <smoke-ids> <out>.json`
   with the smoke list at `~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt`:
   every job identical. Remove the temporary worktree.
3. Gate 6 is T2's `classification.md`; link it in the journal.
4. Add one row to `plans/decision-journal.md`. Write `.agent-notes/issue-298.md`
   only for something novel (candidates: the `gen-headless-gvbindir.sh all`
   argument order; a throw-site finding).
5. Fill a "Summary" section at the end of this plan's README, then squash per
   the README's "Branch and commits".
6. Comment on #298: brief path, classification table, issues commented or filed,
   the hand-off note (the 12 admitted ids have no registry rows until the
   pre-merge survey; `2870_3` reads `errored` until #300), smoke-list suggestions.

## Write-set

`plans/decision-journal.md`, this plan's `decision-journal.md` and `README.md`
(summary and batch checkboxes only), `.agent-notes/issue-298.md`.

## Acceptance criteria

- Given the head, when gates 1–4 run, then each exits 0 (gate 3: 5/5).
- Given base and head bundles, when the smoke bytediff runs, then every job is
  identical, and the bundle sha256 values match or differ only in comments.
- Given the squash, when `git log --oneline <base>..` runs, then it shows exactly
  one commit with footer `Refs: #298`, and tag `issue-298/pre-squash` exists.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (`git reset --soft` is local; the pre-squash tag keeps
per-task history).

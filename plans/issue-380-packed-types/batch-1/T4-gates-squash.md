# T4: gates, journals, squash

## Task

1. Gates 1–4 from the [README](../README.md#quality-gates-in-order-record-each-in-the-journal).
   Record each in [decision-journal.md](../decision-journal.md).
2. <a id="gate-5"></a>**Gate 5 (port unchanged).** `git diff --stat <base> --
   src` is empty. Then build the bundles of the base and the head and compare
   their sha256: the base in a temporary worktree under `$TMPDIR` (`git
   worktree add --detach "$TMPDIR/base380" <base>`, `npm run build:js` there
   with `node_modules` symlinked, as `.agent-notes/issue-145.md` describes),
   the head here. `dist/index.js`, `dist/api.js` and `dist/render.js` must be
   identical. Remove the temporary worktree. Identical bundles mean every smoke
   output is unchanged, so the smoke bytediff is not needed: journal that.
3. <a id="gate-6"></a>**Gate 6 (targeted survey).** No corpus id can reach the
   change: it touches packaging (`dist/**/*.d.ts`), CI, and docs, not any
   layout or render code path. Journal that, with gate 5's sha256 as the
   evidence.
4. The packed-types check: `npm run build && npm run check:packed-types`
   exits 0. Also check out the base `package.json` into the temporary
   worktree and show the check red there, or reuse T1's journalled output.
5. Add one row to `plans/decision-journal.md`: the mechanism (tsc does not
   copy `.d.ts` inputs, so `dist/errors.d.ts:11` imported a missing file), the
   fix, the check, and the gates.
6. `.agent-notes/issue-380.md` only if something novel turned up.
7. Comment on #380 with the result and the CI step. Do not close it.
8. Squash as the README's "Finish" says: tag `issue-380/pre-squash`,
   `git reset --soft <base>`, one `fix(types): …` commit with `Refs: #380`.

## Write-set

`plans/issue-380-packed-types/decision-journal.md`,
`plans/issue-380-packed-types/README.md` (batch status, a Summary section),
`plans/decision-journal.md` (one row), `.agent-notes/issue-380.md` (optional).

## Acceptance criteria

- Given the squashed head, when `git log --oneline <base>..` runs, then it
  shows exactly one commit, with footer `Refs: #380`.
- Given base and head bundles, when their sha256 are compared, then all three
  are equal.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (the tag keeps the per-task history).

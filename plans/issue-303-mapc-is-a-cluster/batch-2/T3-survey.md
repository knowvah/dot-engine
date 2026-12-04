# T3: gate 5 (smoke bytediff) and gate 6 (targeted survey)

## Task

1. **Gate 5.** Use #302's recipe
   (`plans/issue-302-routespline-fail/batch-2/T3-survey.md` step 1). Build the
   base bundle in a temporary worktree under `$TMPDIR` at `<base>`: symlink
   `node_modules`, run `npm run parser:regen`, then `npm run build:js`. Build
   the head bundle, and copy each `dist/index.js` to `$TMPDIR` as `.mjs`. Run
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt <out>.json`.
   **Expected:** the only diffs are `2717` on `fdp` (svg, xdot, json, plain;
   cmapx stayed identical at planning). Compare each changed head output with
   20 native draws (`-Kfdp`, `GVBINDIR=/tmp/ghl1612-carried-all`, cwd the
   16.1.2 `tests/`). It passes when it equals one draw: byte-equal for xdot and
   plain, and for svg and json by the corpus comparators at 0.01 (the generator
   comment and the worker's JSON layout differ on every row). Journal the draw
   counts per layout. Any other diff, or no matching draw, is stop 4. Remove
   the worktree.
2. **Gate 6, reach.** Run
   `npx tsx plans/issue-303-mapc-is-a-cluster/harness/reach-scan.mts plans/issue-303-mapc-is-a-cluster/harness/reach-head.jsonl`.
   It imports `isACluster` from `src/layout/dot/rank.js`, which still
   re-exports it after T1. It must report `2717` changed, and guard
   `graphs-b145`, `graphs-fdp`, the same as `reach-base.jsonl`. Otherwise stop 5.
3. **Gate 6, the comparison.** How the ids were chosen: the reach set
   (`2717`), the guard set (`graphs-b145`, `graphs-fdp`: cluster-edge users,
   mapped on both sides), #224's `2841`, and the `cluster=true` ids with no edge
   to the cluster (`2854_1`, `2855`, `2475_2`; add `2475_1` only if its base
   fdp render finishes within 120 s). Render each with fdp on base and head on
   svg, xdot, `-Tdot`, plain, json and cmapx (the corpus workers; base from the
   worktree). Every id except `2717` must be byte-identical base vs head,
   stdout and stderr. For `2717`, record each format's verdict against native
   (step 1's rule). Run `oraclePreflight` first. Check `uptime`; above 12,
   wait.
4. Write `../harness/survey.md` with a row per id, format and side: base vs
   head identical (y/n), head vs native (equal / equal to draw k of 20 /
   diverged with diff-line count), stderr equal (y/n). A format equal to
   native on base and not on head is stop 4.

## Write-set

This plan's `harness/` and `decision-journal.md`; scratch under `$TMPDIR`.

## Read-set

[../harness/planning.md](../harness/planning.md);
`plans/issue-302-routespline-fail/batch-2/T3-survey.md`;
`test/tools/bytediff.ts` header; `test/corpus/oracle-nondeterminism.ts`.

## Acceptance criteria

- Given the smoke list, when bytediff runs on base and head, then the only
  changed outputs are `2717` on fdp, and each equals a native draw.
- Given the head reach scan, when compared with `reach-base.jsonl`, then
  `changed` and `guard` are equal.
- Given `2841`, `graphs-b145`, `graphs-fdp`, `2854_1`, `2855` and `2475_2` on
  fdp, when rendered on base and head, then each format is byte-identical.

**Observability:** N/A. **Rollback:** reversible (no tracked file outside `harness/`).

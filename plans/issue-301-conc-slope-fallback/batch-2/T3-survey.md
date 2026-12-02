# T3: gate 5 (smoke bytediff) and gate 6 (targeted survey)

## Task

1. **Gate 5.** Build the base bundle in a temporary worktree under `$TMPDIR`
   at `<base>`: symlink `node_modules`, run `npm run parser:regen` (the
   generated `src/parser/dot.js` is ignored, so the worktree lacks it; #300's
   journal), then `npm run build:js`. Build the head bundle the same way, and
   copy each `dist/index.js` to `$TMPDIR` as `.mjs`. Run
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs <smoke-ids> <out>.json`
   with `~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt` (read-only; it
   holds one `concentrate` id, `graphs-b56`). Every changed output must equal
   native, or it is a halt (stop 4), subject to the queue rules' accepted-row
   and toward-native exceptions. Remove the worktree.
2. **Gate 6, the reach set.** The change reaches an id when an `endSeg` call's
   merge test differs between `chainEdge.head` and `portEdge.head`, or
   `concSlope` sees a zero count. Merge vnodes exist only under
   `concentrate=true`, so the candidates are the 21 applicable dot corpus ids
   whose input sets it, listed in
   [../harness/planning-smoke.md](../harness/planning-smoke.md#reach).
   Re-derive that list from `test/corpus/corpus-manifest.json` and the
   inputs; journal any difference. Re-run the reach scan on the head with
   `../harness/probe/reach.mts` and `reach-instrument.patch`, in a scratch
   worktree, never committed. The patch is two one-line insertions written
   against base. On the head neither hunk applies: T1's `concSlope` body moved
   the context of the first, and T2 changed the `endPath` line the `endSeg`
   hunk uses as context. Apply both by hand (`patch --fuzz` or an edit) and
   keep the `endSeg` counter comparing both heads. (The review replaced the
   patch with one cut against the committed source: see `survey.md`.)
   Planning found `2764`, `2764_1`; a larger set is stop 5.
3. Compare base and head with native 16.1.2 carried for all 21 candidates on
   svg, xdot, `-Tdot`, plain, json and cmapx, using the corpus walkers'
   comparators. Copy `plans/issue-300-flat-self-loop-other/harness/classify.mjs`
   into `../harness/` (it has `CLASSIFY_PORT_REPO` for the base worktree and the
   `/private/var` real-path fix) and point it at the id list. Run
   `oraclePreflight` first. Check `uptime`; above 12, wait.
4. Write the table to `../harness/survey.md`: id, format, base verdict, head
   verdict, native diff-line counts. Any format conformant on base that is
   not conformant on head is a regression (stop 4). A row already diverged on
   base must not grow. The 11 concentrate goldens are covered by gate 3
   (`gates.sh`); planning found their svg byte-equal under the candidate.
5. Commit `test(T3): …` (the harness and survey files only).

## Write-set

`plans/issue-301-conc-slope-fallback/harness/` (survey script copy, id list,
`survey.md`, scan output).

## Read-set

`plans/issue-300-flat-self-loop-other/harness/classify.mjs`;
`test/tools/bytediff.ts:1-40` (usage); `test/corpus/oracle-paths.mjs`;
`test/corpus/oracle-env.ts` (`oraclePreflight`);
[../harness/planning-smoke.md](../harness/planning-smoke.md).

## Acceptance criteria

- Given base and head bundles, when the smoke bytediff runs, then every changed
  output equals native (or meets a queue-rule exception, listed in the report).
- Given the 21 `concentrate=true` corpus ids, when compared on six formats,
  then no format conformant on base is non-conformant on head.
- Given the head, when the reach scan runs, then it reports `2764` and
  `2764_1` only, or the difference is journalled under stop 5.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (plan-directory files only).

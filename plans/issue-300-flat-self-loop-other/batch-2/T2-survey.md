# T2: gate 5 (smoke bytediff) and gate 6 (targeted survey)

## Task

1. **Gate 5.** Build the base bundle (a temporary worktree under `$TMPDIR` at
   `<base>`; symlink `node_modules`; `npm run build:js`) and the head bundle;
   copy each `dist/index.js` to `$TMPDIR` as `.mjs`. Run
   `npx tsx test/tools/bytediff.ts <base>.mjs <head>.mjs <smoke-ids> <out>.json`
   with `~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt` (read-only).
   Every changed output must equal native, or it is a halt (stop 4), with the
   queue rules' accepted-row and toward-native exceptions. Remove the worktree.
2. **Gate 6, the reach set.** The ids the change can reach are those where the
   gate is open and rank 0's scan returned `true` only because of a labeled
   self-loop in `ND_other`. Planning listed them with a temporary
   instrumentation of `needsAbomination` over all 994 applicable dot ids
   ([../harness/planning-smoke.md](../harness/planning-smoke.md#reach)).
   Re-run that scan on the head. Put the same throw-away instrumentation in a
   scratch copy, never committed, and revert it before any gate. Use the
   result as the survey set. If the set differs from planning's, journal the
   difference.
3. For every reach id, plus `2870_0`, `2870_1`, `2870_2`, `2759`, `2759_1` (the
   inputs the issue names), compare base and head with native 16.1.2 carried on
   svg, xdot, `-Tdot`, plain, json and cmapx, using the corpus walkers'
   comparators. Reuse `plans/issue-298-corpus-1612-inputs/harness/classify.mjs`:
   copy it into `../harness/` and point it at the id list. Run
   `oraclePreflight` first. Check `uptime`; above 12, wait.
4. Write the table to `../harness/survey.md`: id, format, base verdict, head
   verdict, native diff-line counts. Any id that was conformant on base and is
   not on head is a regression (stop 4). `2759`/`2759_1` json is already
   `diverged` in `test/corpus/json-parity.json` (`cluster/_draw_[missing]`,
   not this issue): it must not grow.
5. Commit `test(T2): …` (the harness and survey files only).

## Write-set

`plans/issue-300-flat-self-loop-other/harness/` (survey script copy, id list,
`survey.md`).

## Read-set

`plans/issue-298-corpus-1612-inputs/harness/classify.mjs`;
`test/tools/bytediff.ts:1-40` (usage); `test/corpus/oracle-paths.mjs`;
`test/corpus/oracle-env.ts:125` (`oraclePreflight`).

## Acceptance criteria

- Given base and head bundles, when the smoke bytediff runs, then every changed
  output equals native (or meets a queue-rule exception, listed in the report).
- Given every reach id and the five named inputs, when compared on six formats,
  then no format conformant on base is non-conformant on head.
- Given `2870_3`, when compared, then all six formats are conformant on head.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (plan-directory files only).

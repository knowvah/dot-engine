<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journals, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(T3): record the conc_slope atan2 model`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (step 4) |
| `plans/issue-370-conc-slope-libm-atan2/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-370.md` | new, only for anything novel (e.g. carried 16.1.3's `conc_slope` returns equal 16.1.2's on these inputs; any input where the model misses native) |
| `.agent-notes/issue-301.md` | one line under the atan2 observation: superseded for `concSlope` by #370 |

## Steps

1. Gates 1-4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build the head bundle with
   `npm run build:js` and copy `dist/index.js` to `$TMPDIR/i370/head.mjs`; the
   base from `git archive <base> | tar -x -C $TMPDIR/i370/base`, with
   `node_modules` linked in, `npm run parser:regen` and `npm run build:js` there,
   to `$TMPDIR/i370/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i370/base.mjs $TMPDIR/i370/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i370/smoke.json
   ```

   Nothing may be capped (repeat a capped job with a higher `BD_CAP_MS`).
3. **Gate 6.** From the repository root:

   ```
   BD_ENGINES=dot BD_CAP_MS=300000 npx tsx test/tools/bytediff.ts $TMPDIR/i370/base.mjs \
     $TMPDIR/i370/head.mjs plans/issue-370-conc-slope-libm-atan2/harness/conc-ids.txt \
     $TMPDIR/i370/t-dot.json
   node plans/issue-378-concentrate-fixes/harness/concentrate-fuzz.mjs \
     $TMPDIR/i370/base.mjs $TMPDIR/i370/head.mjs 1400
   ```

   Pass for both bytediffs: no change, or each changed output's changed lines all
   equal native's and no line that equalled native on the base differs (compare
   against native with the oracle for each changed row; list such rows under
   "toward-native changes" with diff-line counts on base and head). Fuzz:
   `REGRESS: 0` (and journal the `CHANGED`/`KNOWN` counts). How the ids were
   chosen: [AD-5](../decisions.md#ad-5-gate-6-reuses-378s-harness-and-the-concentrate-id-list).
4. **Journal row** in `plans/decision-journal.md`: the mechanism (V8's
   `Math.atan2` one ulp from macOS libm on `conc_slope`'s inputs, origin
   `src/common/splines-path-shared.ts:76,83` on the base), the ruling, the
   files, the gate results, accepted-row and toward-native changes (none
   expected), and that the fallback branches have no reaching input (#378).
5. **Squash:** `git tag issue-370/pre-squash`, `git reset --soft <base>`, then
   one commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(dot): use the correctly rounded atan2 model in conc_slope

   conc_slope averages two atan2 angles, and V8's Math.atan2 misses the
   oracle's macOS libm in the last bit on about a tenth of inputs, so the
   port's slope was one ulp from native's on 2559 and on #301's probe.
   The ruling on #370 widens #209's model by this one function: all four
   calls, the empty-list fallbacks included, now use libmAtan2.

   Refs: #370
   ```

   If gate 5 or 6 moved an output, add one body sentence naming it. Subject
   ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the base and head bundles, when gates 5 and 6 run, then no output
  changes, or every changed line equals native's; the fuzz prints `REGRESS: 0`.
- Given `git log --oneline <base>..`, when read after the squash, then it shows
  one commit, and `issue-370/pre-squash` has the same tree.
- Given gates 1-4 after the squash, when run, then all pass.

## Observability requirements

N/A: no new observable operations.

## Rollback notes

Reversible: revert the squashed commit.

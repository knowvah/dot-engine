<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(mission): record the merge saturation`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-359-merge-saturate/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-359.md` | new: which `ED_weight` sums wrap in native, and that a wrapped negative weight crashes it |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles: `npm run build:js` on
   the head, copy `dist/index.js` to `$TMPDIR/i359x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i359x/base`, with `node_modules` linked in and
   the parser regenerated (`npm run parser:regen`), to `$TMPDIR/i359x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i359x/base.mjs $TMPDIR/i359x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i359x/smoke.json
   ```

   The smoke list is the queue's: corpus ids, one per line, kept untracked in the main
   checkout and read-only for a queue session.

   Expect no diffs.
3. **Gate 6.** From the repo root:

   ```
   H=plans/issue-359-merge-saturate/harness
   B=$TMPDIR/i359x/base.mjs; N=$TMPDIR/i359x/head.mjs
   node $H/compare.mjs $B,$N $H/probes.txt
   node $H/compare.mjs $B,$N $H/rows.txt
   node $H/compare.mjs $B,$N $H/native-fails.txt
   node $H/same.mjs $B $N $H/reach.txt
   CAP_MS=300000 node $H/same.mjs $B $N $H/capped.txt
   ```

   | List | Expected |
   |---|---|
   | `probes.txt` | exit 0: head 0 on all 14; the base throws on the first 8 and is 0 on the rest |
   | `rows.txt` | exit 0: `[0, 0]` on all 10 |
   | `native-fails.txt` | exit 3 (nothing to compare): `PORT-THREW` in both cells of all 14 |
   | `reach.txt` | exit 0: 168 the same |
   | `capped.txt` | no `differs` line. `noResult` at 300 s is no evidence: list those ids in the report |

   Run the two `same.mjs` lists in the background: `reach.txt` took about 6 minutes under
   load, and `capped.txt` can take an hour or more if many inputs reach the cap.

   How the ids were chosen: `reach.txt` is every corpus input whose `dot` render calls
   `mergeOneway`, found with a counter in the prototype over the whole corpus. `rows.txt` is
   the 10 where `e` has a `count` other than 1. `capped.txt` is the inputs that run could
   not finish. The function is in `dotgen`, so only `dot` is surveyed.
4. **Journal row:** mechanism, origin (`src/layout/dot/fastgr.ts:198` on the base), chain (the
   sum passes `INT_MAX`, `x_cutval` rejects it) and ruled out (saturating or wrapping the
   other sums, AD-3); the four other differences of AD-2; probe and reach counts; `2750`;
   the follow-ups of T2; gate results.
5. **Squash:** tag `issue-359/pre-squash`, soft-reset to the base as the queue rules say,
   then one commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(dot): saturate merged edge weights

   Graphviz 16.1.3 sums the weights of merged edges with sadd_saturate.
   The port added them as doubles, so two edges of weight 2000000000
   between the same nodes passed INT_MAX and the layout threw an overflow
   error where Graphviz draws the graph.

   basic_merge and merge_oneway now follow the C in full: minlen is
   raised on the representative only, the count of the merged edge is
   added, and merging an edge that is already merged with the other
   warns and returns.

   Refs: #359
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the two bundles, when gates 5 and 6 run, then the results are the ones above.
- Given `plans/decision-journal.md`, when the maintainer reads the row, then they know what
  changed for `2750` and which sums still throw.
- Given `git log --oneline <base>..` after the squash, then it shows one commit, and
  `issue-359/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

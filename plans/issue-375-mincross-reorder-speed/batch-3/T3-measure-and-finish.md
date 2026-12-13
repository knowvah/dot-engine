<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, timings, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(T3): record the reorder speed changes`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row: both changes, the ruling and its scope, AD-2, gates, timings |
| `plans/issue-375-mincross-reorder-speed/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-375.md` | new: the identity-rotation finding (AD-2); the timings; that native (the carried 16.1.3) has neither change, so port-to-native time ratios in `test/corpus/PERF.md` are stale |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles:
   `npm run build:js` on the head, copy `dist/index.js` to `$TMPDIR/i375/head.mjs`;
   the base from `git archive <base> | tar -x -C $TMPDIR/i375/base`, with
   `node_modules` linked in and the parser regenerated (`npm run parser:regen`),
   to `$TMPDIR/i375/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i375/base.mjs $TMPDIR/i375/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i375/smoke.json
   ```

   Pass: `diffs` is empty. Report each capped job; one capped on the base and not
   on the head is expected of a speed change, the reverse is a halt.
3. **Gate 6.** The same tool with `BD_ENGINES=dot BD_FORMATS=svg,json` on
   `harness/targeted-ids.txt` (52 ids), then with `BD_ENGINES=dot BD_FORMATS=svg
   BD_CAP_MS=900000 BD_LANES=2` on `harness/timing-ids.txt`. Pass: `diffs` is empty
   on both, and no timing id is capped. Equal bytes mean every recorded comparison
   with native still holds, so no native run is needed; say so in the journal.
   How the ids were chosen: dot inputs outside the smoke list, under 150 KB, with
   clusters and `rank=same`, clusters and 20 or more edges, `rank=same` and 20 or
   more edges, or 100 or more edges, one per platform duplicate. Clusters reach the
   remincross and two-cluster paths, flat edges the bubble path, dense graphs ties.
4. **Timings**, alone on the machine, load noted before and after each run:

   ```
   TIMING_RUNS=1 node --stack-size=65500 --import tsx test/tools/timing.ts \
     <bundle> dot plans/issue-375-mincross-reorder-speed/harness/timing-ids.txt <out.json>
   ```

   Order: base, head, base, head. One run renders each id twice (a warm-up, then
   the timed one), so expect 10 to 15 minutes per base run: use a background
   command. Journal a table with both rounds per side, the ratio and the load. If
   the load stays above 12 for an hour, measure anyway and say so.
5. Journals and note, per the write-set. The journal row says the exception covers
   these two changes only.
6. **Squash:** `git tag issue-375/pre-squash`, `git reset --soft <base>`, then one
   commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   perf(dot): stop mincross reorder once a rank is sorted

   reorder made one bubble pass per node of the rank. Stop at the first
   pass that exchanges nothing (graphviz!5213), and work out the result
   of the remaining reverse passes instead of running them
   (sseely/graphviz!3). Layouts do not change.

   The maintainer ruled on #375 that both count as implemented upstream:
   an exception to ADR-0003 for these two changes only.

   Refs: #375
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines.

## Acceptance criteria

- Given the base and head bundles, when gates 5 and 6 run, then no output differs.
- Given `plans/decision-journal.md`, when read, then the row has before and after
  times for all five ids, the load, the ruling's scope and AD-2.
- Given `git log --oneline <base>..`, when read after the squash, then it shows one
  commit, and `issue-375/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2, T3.
**Commit:** `docs(T4): record the rank set order fix`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-376-rankset-before-clusters/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-376.md` | new: which inputs no longer stop the layout, and `nodesep=100000000` as the trigger that does; native refs for a stopped layout need 16.1.1 |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles: `npm run build:js` on
   the head, copy `dist/index.js` to `$TMPDIR/i376x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i376x/base`, with `node_modules` linked in and
   the parser regenerated (`npm run parser:regen`), to `$TMPDIR/i376x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i376x/base.mjs $TMPDIR/i376x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i376x/smoke.json
   ```

   Expect diffs only for 1514, 1581 and 2521 under `dot` (a warning that is gone counts
   as a diff: the tool compares stderr too). Any other key is stop condition 1. Step 3
   shows that these equal native; report 1581's json as a toward-native change (#231).
3. **Gate 6.**

   ```
   node plans/issue-376-rankset-before-clusters/harness/rows.mjs $TMPDIR/i376x/base.mjs \
     $TMPDIR/i376x/head.mjs plans/issue-376-rankset-before-clusters/harness/row-ids.txt
   ```

   Pass: every head count is 0 and stderr is `same`, except the json and 1308_1 cases in
   the README's stop condition 2. Then `bytediff.ts` with `BD_ENGINES=dot BD_FORMATS=svg,json
   BD_CAP_MS=900000 BD_LANES=3` on `harness/targeted-ids.txt` without 2621: pass when
   `diffs` is empty and nothing is capped. Run 2621 apart, in the background, with
   `BD_FORMATS=svg BD_CAP_MS=7000000`: one render takes the port 20 minutes on a quiet
   machine (`perf.json`). At planning the other 18 were identical in svg and json, and
   2621 was not finished.
   How the ids were chosen: every applicable corpus input whose text has both `cluster`
   and `rank=same|min|max|source|sink`, 30 ids: 11 are in `row-ids.txt`, the other 19 in
   `targeted-ids.txt`. A graph without both cannot take a different path.
4. **Journal row:** the mechanism and the ported functions; the 13 rows against native;
   **2760 can leave quarantine** (carried native exits 0 and the port equals it; admission
   left to #357, AD-4); **#225 is affected** (its repro no longer warns, nothing known
   reaches the warning, the text is pinned on `markClusterNode`); the new abort trigger;
   1581 joins #231's json rows under dot; gate results; toward-native changes.
5. **Issue comments** (`gh issue comment`, one or two sentences each): #357 (2760 can be
   admitted), #225 (its repro no longer warns; where the text is tested now), #231 (1581
   joins under dot), #235 (2761 and 2761_1 no longer fail mincross, so the known input for
   it is gone; the code gap stays).
6. **Squash:** `git tag issue-376/pre-squash`, `git reset --soft <base>`, then one commit
   with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(dot): collapse rank sets before clusters

   A node in both a cluster and a rank set left the cluster only when the
   rank set was declared first. Otherwise the cluster was ranked with a
   node it then lost, and layouts broke or stopped. collapseSets now
   collapses every rank set first and every cluster second, as
   graphviz!5195 does (carried oracle patch 0002).

   Tests that used corpus 2825 and 1581 to stop a layout use an overlong
   aux edge instead, because those graphs now lay out.

   Refs: #376
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the base and head bundles, when gates 5 and 6 run, then only the 13 rows change,
  and each equals native within stop condition 2.
- Given `plans/decision-journal.md`, when read, then the row answers the 2760 and #225
  questions.
- Given `git log --oneline <base>..`, when read after the squash, then it shows one
  commit, and `issue-376/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

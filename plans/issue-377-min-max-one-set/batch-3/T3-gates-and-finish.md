<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(T3): record the first and last rank fix`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-377-min-max-one-set/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-377.md` | new: the union order decides the leader, and so the name in the warning |
| `.agent-notes/issue-376.md` | mark the "makes the port hang" and "merged set's kind" entries as superseded by #377 |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles with `npm run build:js` and copy
   `dist/index.js`: the head to `$TMPDIR/i377x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i377x/base`, with `node_modules` linked in and the
   parser regenerated (`npm run parser:regen`), to `$TMPDIR/i377x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i377x/base.mjs $TMPDIR/i377x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i377x/smoke.json
   ```

   Expect diffs only for 1328 under `dot` (cmapx too: the tool compares stderr). Any other key is
   stop condition 1. Nothing may be capped; repeat a capped job with a higher `BD_CAP_MS`.
3. **Gate 6.** All from the repository root:

   ```
   node plans/issue-376-rankset-before-clusters/harness/rows.mjs $TMPDIR/i377x/base.mjs \
     $TMPDIR/i377x/head.mjs plans/issue-377-min-max-one-set/harness/row-ids.txt
   node plans/issue-377-min-max-one-set/harness/probes.mjs $TMPDIR/i377x/head.mjs plain,xdot,dot
   BD_ENGINES=dot BD_CAP_MS=300000 npx tsx test/tools/bytediff.ts $TMPDIR/i377x/base.mjs \
     $TMPDIR/i377x/head.mjs plans/issue-377-min-max-one-set/harness/targeted-ids.txt $TMPDIR/i377x/t.json
   node plans/issue-376-rankset-before-clusters/harness/port-fuzz.mjs $TMPDIR/i377x/base.mjs \
     $TMPDIR/i377x/head.mjs 900
   ```

   Pass: the first two exit 0; the third lists only 1328 and 2745; the fuzz has `regressed: 0` and
   `headHangs: 0` (planning: 14 differ, all `KNOWN`). `probes.mjs` compares whole files, so do not give
   it svg, whose header names the generator.
   How the ids were chosen: [decisions.md](../decisions.md#planning-evidence).
4. **Journal row:** mechanism, origin, chain, ruled out (`ufUnion`, AD-2); the two ported
   functions; the rows and probes against native; gate results; that the release block #376 named
   is lifted.
5. **Issue comment** (`gh issue comment 333`, two sentences): the `collapse_rankset` line is done
   in #377; the `lost a c edge` graph (from the fuzz output) is one more probe.
6. **Squash:** `git tag issue-377/pre-squash`, `git reset --soft <base>`, then one commit with
   `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(dot): keep a first and last rank set on the first rank

   When a min or source set and a max or sink set share a node, they
   become one set, and minmaxEdges2 made a cycle through it: the layout
   was wrong, or never ended. minmaxEdges now keeps the set on the first
   rank and warns, as graphviz!5211 does (carried oracle patch 0003).

   The warning names the leader of the set. collapseRankset now does its
   unions in the order of the C, and gives the merged set its kind, so
   the leader is the one native names.

   Refs: #377
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the base and head bundles, when gates 5 and 6 run, then only 1328 and 2745 change, and
  each equals native.
- Given the four graphs of #376's `harness/hang/`, when rendered with the head, then each ends and
  equals native.
- Given `git log --oneline <base>..`, when read after the squash, then it shows one commit, and
  `issue-377/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

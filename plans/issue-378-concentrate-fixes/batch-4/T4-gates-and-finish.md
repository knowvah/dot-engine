<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2, T3.
**Commit:** `docs(T4): record the concentrate fixes`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-378-concentrate-fixes/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-378.md` | new: no known input reaches the dead-end and empty-list guards; the LCG in `random-graphs.mjs` |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles with `npm run build:js` and copy
   `dist/index.js`: the head to `$TMPDIR/i378x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i378x/base`, with `node_modules` linked in and the parser
   regenerated (`npm run parser:regen`), to `$TMPDIR/i378x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i378x/base.mjs $TMPDIR/i378x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i378x/smoke.json
   ```

   Expect 1960 identical. Nothing may be capped; repeat a capped job with a higher `BD_CAP_MS`.
3. **Gate 6.** All from the repository root, with `H=plans/issue-378-concentrate-fixes/harness`:

   ```
   node $H/probes.mjs svg,json,plain,cmapx,xdot,dot $TMPDIR/i378x/base.mjs $TMPDIR/i378x/head.mjs
   BD_ENGINES=dot BD_CAP_MS=300000 npx tsx test/tools/bytediff.ts $TMPDIR/i378x/base.mjs \
     $TMPDIR/i378x/head.mjs $H/targeted-ids.txt $TMPDIR/i378x/t-dot.json
   BD_ENGINES=neato,fdp,sfdp,circo,twopi,osage,patchwork BD_CAP_MS=300000 npx tsx \
     test/tools/bytediff.ts $TMPDIR/i378x/base.mjs $TMPDIR/i378x/head.mjs $H/engine-ids.txt \
     $TMPDIR/i378x/t-eng.json
   node $H/concentrate-fuzz.mjs $TMPDIR/i378x/base.mjs $TMPDIR/i378x/head.mjs 1400
   FUZZ_CONC=false node $H/concentrate-fuzz.mjs $TMPDIR/i378x/base.mjs $TMPDIR/i378x/head.mjs 1000
   ```

   Pass: `probes.mjs` exits 0 (the five rows and the ten probes); the first bytediff lists only the
   five rows (20 diffs at planning); the second lists nothing; both fuzz runs have `REGRESS: 0`
   (planning: 107 and 58 differ). How the ids were chosen:
   [decisions.md](../decisions.md#planning-evidence).
4. **Journal row:** for each of the three fixes the mechanism, origin `file:line` on the base, chain
   and what was ruled out; AD-2's extra fix; the rows and probes against native; that #234's graph
   equals native now, with its old mechanism never traced; AD-4; gate results; accepted-row and
   toward-native changes (none expected).
5. **Issues** (search for a home first, as the queue rules say):
   - A follow-up for `map_path` ([AD-6](../decisions.md#ad-6-map_path-is-a-follow-up)), label
     `follow-up`, first line `C: lib/dotgen/cluster.c:map_path`, with the four graphs, the mechanism
     and the two unmeasured differences.
   - `gh issue comment 234`: the graph equals native since this mission, the old mechanism was not
     traced; closing is the maintainer's.
   - `gh issue comment 333` and `334`: one checklist line per family of
     [Found on the way](../decisions.md#found-on-the-way), with its example graph.
6. **Squash:** `git tag issue-378/pre-squash`, `git reset --soft <base>`, then one commit with
   `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(dot): port three concentrate=true fixes

   With concentrate=true the head of a merged edge could be drawn at its
   node's centre, a repeated edge to or from a cluster was drawn twice,
   and an edge that differed from another only in its port was dropped.
   The port now follows graphviz!5212 (carried oracle patches 0004 to
   0006). They land together because the third draws correctly only with
   the other two.

   clipAndInstall now chooses the ports after it swaps the ends of a
   reversed flat edge, as the C does. That also corrects some
   splines=line edges without concentrate.

   Refs: #378
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the base and head bundles, when gates 5 and 6 run, then only the five rows change, and each
  equals native.
- Given `git log --oneline <base>..`, when read after the squash, then it shows one commit, and
  `issue-378/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

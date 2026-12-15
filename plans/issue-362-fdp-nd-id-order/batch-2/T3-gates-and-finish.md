<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(mission): record the fdp ND_id check`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-362-fdp-nd-id-order/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes, a dated summary |
| `.agent-notes/issue-362.md` | new: see step 5 |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait (README push-forward). Build both bundles in
   `$TMPDIR/i362/`. Head: `npm run build:js`, copy `dist/index.js` to `head.mjs`. Base:
   `git archive <base> | tar -x -C $TMPDIR/i362/base`, link `node_modules` in, run
   `npm run parser:regen` and `npm run build:js` there, copy to `base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i362/base.mjs $TMPDIR/i362/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i362/smoke.json
   ```

   Expect 0 diffs.
3. **Gate 6.** Two parts, from the repo root (`H=plans/issue-362-fdp-nd-id-order/harness`):

   ```
   BD_ENGINES=fdp BD_FORMATS=plain,json npx tsx test/tools/bytediff.ts \
     $TMPDIR/i362/base.mjs $TMPDIR/i362/head.mjs $H/survey-ids.txt $TMPDIR/i362/survey.json
   C=~/git/graphviz-16.1.3/tests
   node $H/compare.mjs $TMPDIR/i362/head.mjs $H/2879.dot $C/2717.dot $C/share/b124.gv \
     $C/2475_2.dot
   ```

   Expected: 0 diffs between base and head on all 295 ids, and `TOTAL 0 diffs` against
   native. Also record `$C/1436.dot`, `$C/2768.dot` and `$C/2769.dot` against native on
   both bundles. Expect them nonzero and equal between base and head (#211, #224).

   How the ids were chosen: T1 changes the derived port-node name and comments.
   `deriveGraph` runs on every fdp graph, and the port branch and `genPorts` run only
   under a cluster. So the survey takes every applicable corpus input with a cluster
   (`subgraph cluster…` or `cluster=true`) under 20 kB: 293 ids, among them
   `tree-doc-infosrc-plugins`, `1436`, `2717`, `2768` and `2769`. It adds `2475_2` and
   `share-b124` from #356's list. The remaining #356 ids (`1652`, `2108`, `2371`,
   `2475_1`, `2621`) take 2 to 25 minutes each on the port. #356 measured them on this
   port's ordering, and gate 5's base/head identity covers the code path.
4. **Journal row** (`plans/decision-journal.md`): mechanism (16.1.3 orders derived edges,
   port edges and the `genPorts` fan by `ND_id`. `ND_id` is the creation counter, and the
   port's `.id = dg.nodes.size` equals it while names are distinct). Origin
   (`lib/fdpgen/layout.c:402, 428, 454, 488-489, 618`; port `derive.ts:67, 191` (base; `:74, 201` on the head),
   `ports.ts:112`). The chain, and what was ruled out: other order changes in
   `eb0eda57c`, `comp.c`'s marks, and the name-collision case, which goes to #224. Then
   `portName` traced, the tests, the comments from T2, and the gate results.
5. **`.agent-notes/issue-362.md`:** two observations in the template of
   `~/.claude/rules/memory.md`:
   - In fdp's derived graph, the port's `Node.id` stands in for C's `ND_id`. That holds
     only while derived names are distinct: `agnode` reuses a node on a repeated name, and
     the port does not (#224).
   - Two sibling subgraphs that each hold `cluster_a` make native fdp segfault
     (`agedge` → `installedge`). Exclude such inputs from oracle runs, or expect exit 139.
6. **#362 comment** (`gh issue comment 362 -F <file>`): the result (no ordering change),
   the tests that pin it, the re-check rows with their gate 6 numbers (2879, 2717,
   share-b124, 2475_2 0 diffs; 1436, 2768, 2769 unchanged), the link to the #224 and
   #332 comments, and that #357 admits `2879.dot` to the corpus.
7. **Squash:** tag `issue-362/pre-squash`, soft-reset to the base as the queue rules say,
   then one commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   test(fdp): pin derived-graph ND_id order to graphviz 16.1.3

   Graphviz 16.1.3 (eb0eda57c) orders fdp's derived edges, port edges
   and port fans by ND_id, not by node address. ND_id is the order in
   which deriveGraph creates its nodes, and the port's node id already
   counts them the same way, so no layout changes.

   The comments now say so, with 16.1.3 line numbers; portName is a
   named function printing ND_id as C does (the name is internal);
   tests pin the id order, the edge orientation and tests/2879.dot to
   native. A repeated derived-node name, where C reuses the node, is
   left to #224.

   Refs: #362
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the two bundles, when gates 5 and 6 run, then the results are the ones above.
- Given `plans/decision-journal.md`, when the maintainer reads the row, then they know why
  no layout changed, and where the name-collision case went.
- Given `git log --oneline <base>..` after the squash, then it shows one commit, and
  `issue-362/pre-squash` has the same tree.

## Final message

Name the #224, #332 and #362 comments. Give the gate 6 numbers, then the driver's
status line.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

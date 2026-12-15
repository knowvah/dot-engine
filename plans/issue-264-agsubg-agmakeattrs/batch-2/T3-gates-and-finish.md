<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journals, issue comment, squash

**Agent:** inline. **Depends on:** T1, T2.

## Write-set

`plans/decision-journal.md` (one row), `plans/issue-264-agsubg-agmakeattrs/` (journal, README
status), `.agent-notes/issue-264.md` (new), the squashed commit, one comment on #264.

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles: `npm run build:js` on
   the head, copy `dist/index.js` to `$TMPDIR/i264x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i264x/base`, with `node_modules` linked in and
   the parser regenerated (`npm run parser:regen`), then `npm run build:js` there, to
   `$TMPDIR/i264x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i264x/base.mjs $TMPDIR/i264x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i264x/smoke.json
   ```

   Expect no diffs: the smoke ids are DOT text, whose path keeps its order (AD-1), and the
   layout callers change no value (AD-4, AD-5).
3. **Gate 6.** From the repo root:

   ```
   H=plans/issue-264-agsubg-agmakeattrs/harness
   node $H/compare.mjs $TMPDIR/i264x/base.mjs,$TMPDIR/i264x/head.mjs $H/reach.txt
   npx tsx $H/probes.ts svg,dot
   GVBINDIR=/tmp/ghl1613-carried <compiled agsafeset-order> | diff - $H/agsafeset-order.native-16.1.3.txt
   npx tsx $H/order.ts | diff $H/agsafeset-order.native-16.1.3.txt -
   ```

   Compile line for the C probe (planning used it; headers from the source tree, libraries
   from the build):

   ```
   G=~/git/sseely/graphviz-carried-1613; L=$G/build/lib
   cc -I$G/lib -I$G/lib/cgraph -I$G/lib/gvc -I$G/lib/common -I$G/lib/pathplan -I$G/lib/cdt \
     -I$G/build -I$G/build/lib/cgraph -I$G/build/lib/gvc -I$G/build/lib/common \
     -o $TMPDIR/i264x/agsafeset-order $H/agsafeset-order.c \
     -L$L/cgraph -L$L/cdt -L$L/gvc -lgvc -lcgraph -lcdt \
     -Wl,-rpath,$L/cgraph -Wl,-rpath,$L/cdt -Wl,-rpath,$L/gvc
   ```

   | Check | Expected |
   |---|---|
   | `reach.txt` (15) | exit 0: base and head 0 lines on all 15 |
   | `probes.ts` | `api=EQ` on every row except `newrank-fill dot` (#308, `dot-text=DIFF` too) |
   | C probe vs fixture | no diff (the fixture reproduces) |
   | `order.ts` vs fixture | no diff |

   How the ids were chosen: `../decisions.md#planning-evidence`. No corpus input reaches the
   builder; the probes are the builder's survey.
4. **Journal row** in `plans/decision-journal.md`: mechanism (the port's `agsubg` made an
   empty `Graph`, where C's `agsubg` → `agopen1` → `agraphattr_init` → `agmakeattrs` copies
   the parent dict view's values; the parser alone did the copy), origin
   (`src/model/cgraph-ops.ts:205` on the base), chain (a builder subgraph read `""` for
   every inherited attribute: no label, style, `cluster`, `rank`), ruled out (the parser
   path: equal on every probe; the setters: `agsafeset-order.c`; `_new_rank`, `xxx`,
   projections: AD-4, AD-5 and the reach list); the #308 probe gap; gate results; AD-7's
   open choice of footer.
5. **Agent note** `.agent-notes/issue-264.md`: the C probe technique (link a C program
   against the carried build's libcgraph and libgvc to measure API-call orders that DOT
   text cannot express) and the `serialize` observation (decisions, Found on the way).
6. **Squash:** tag `issue-264/pre-squash`, soft-reset to the base as the queue rules say,
   then one commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(cgraph): copy the parent's graph attributes in agsubg

   C's agsubg opens a new subgraph through agopen1, whose agmakeattrs
   copies every graph attribute value visible in the parent. The port's
   agsubg made an empty graph, and only the parser copied, so a subgraph
   made with the builder API inherited nothing: a cluster under a root
   with a label, style or cluster=true drew without them.

   agsubg now copies as C does, through the code the parser already
   used. The builder's graph setters call agxsetGraph, as agsafeset
   would, so a value set on a subgraph prints and an inherited one does
   not. A builder graph now draws as native draws the same graph given
   as DOT text, and getAttr on a new subgraph returns the inherited
   value. A caller that adds an unlabelled cluster inside a labelled
   one now sees the label twice unless it sets label to "".

   Refs: #264
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).
7. **Comment on #264** (`gh issue comment 264 -F <file>`): what landed, the probe table, and
   for the maintainer: the plantuml-engine wrappers (`src/core/graph-layout-build.ts:366-392`)
   need `label: ''` before a release carries this, and AD-7's footer choice.

## Acceptance criteria

- Given the two bundles, when gates 5 and 6 run, then the results are the ones above.
- Given `plans/decision-journal.md`, when the maintainer reads the row, then they know what
  changed for builder callers and that DOT text is unchanged.
- Given `git log --oneline <base>..` after the squash, then it shows one commit, and
  `issue-264/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

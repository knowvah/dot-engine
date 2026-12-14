<!-- SPDX-License-Identifier: EPL-2.0 -->

# T4: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2, T3.
**Commit:** `docs(T4): record the saturating conversions`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-358-saturating-conversions/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-358.md` | new: `sscanf` returns EOF, not 0, on a blank value, so `graph_init`'s `ranksep` keeps `nodesep`; `%d` prints a saturated `unsigned` as -1 |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles: `npm run build:js` on
   the head, copy `dist/index.js` to `$TMPDIR/i358x/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i358x/base`, with `node_modules` linked in and
   the parser regenerated (`npm run parser:regen`), to `$TMPDIR/i358x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i358x/base.mjs $TMPDIR/i358x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i358x/smoke.json
   ```

   Expect no diffs: neither 2783, 2784 nor one of the eight other ids is in the list.
3. **Gate 6.**

   ```
   H=plans/issue-358-saturating-conversions/harness
   node $H/compare.mjs $TMPDIR/i358x/base.mjs,$TMPDIR/i358x/head.mjs $H/probes.txt
   node $H/compare.mjs $TMPDIR/i358x/base.mjs,$TMPDIR/i358x/head.mjs $H/rows.txt
   ```

   Probes: exit 0, the head count is 0 on all 56. Rows, as `[base, head]`:

   | Rows | Expected |
   |---|---|
   | `dot` 2783, 2784 | `[2, 0]` |
   | `osage` 2773, 2773_1, 2776, 2780, 2783, 2784 | `[2, 0]` |
   | `osage` 2746 | `[2, 1]` |
   | `osage` 2774, 2774_1, 2778 | `[3, 1]` |
   | `patchwork`, all ten | `[0, 0]` |
   | `dot`, the other eight | `NATIVE-FAILED 1`: no reference |

   The four rows that keep one line exit 1 for the list; that line differs on the base
   too. They pass by the queue rules' second exception: list them in the report under
   "toward-native changes". Run with `V=1` to see the line.

   How the ids were chosen: every input of the 112 with a large number or a separation
   attribute whose `dot` svg changed (`decisions.md`, planning evidence). The five
   pack-based engines are left out: they print the header with the same function, and
   2783 and 2784 stop at A10 there.
4. **Journal row:** mechanism, origin, chain and ruled out; 2783 and 2784 against native;
   the eight other ids; `sscanf`'s EOF; the wrap in `edgelabel_ranks`; what the
   maintainer's survey restores (AD-6); the follow-ups of T3; gate results.
5. **Squash:** `git tag issue-358/pre-squash`, `git reset --soft <base>`, then one commit
   with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(common): saturate ranksep and the page size

   Graphviz 16.1.3 clamps GD_ranksep, job->width, job->height and the
   page box instead of letting the conversion overflow. The port kept
   ranksep as a double and modelled the wrapped values of 16.1.2, so
   corpus 2783 and 2784 no longer matched.

   ranksep is now also read as sscanf reads it: a blank value keeps the
   nodesep value, and inf, nan and hex are numbers. The halving for edge
   labels wraps in int, which the saturated value can reach.

   Refs: #358
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the two bundles, when gates 5 and 6 run, then the results are the ones above.
- Given `plans/decision-journal.md`, when the maintainer reads the row, then they know
  which survey, walks and registry entries to refresh.
- Given `git log --oneline <base>..` after the squash, then it shows one commit, and
  `issue-358/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

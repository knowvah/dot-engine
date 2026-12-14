<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(T3): record the xdot string fix`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (step 4) |
| `plans/issue-330-xdot-cut-in-character/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes |
| `.agent-notes/issue-330.md` | new: a string inside a string sees the bytes the outer cut left (AD-3) |
| `.agent-notes/issue-202.md` | the native segfault on `T` in `_background` is gone at 16.1.3: mark it superseded |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait. Build both bundles with `npm run build:js` and copy
   `dist/index.js`: the head to `$TMPDIR/i330/head.mjs`; the base from
   `git archive <base> | tar -x -C $TMPDIR/i330/base`, with `node_modules` linked in and the parser
   regenerated (`npm run parser:regen`), to `$TMPDIR/i330/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i330/base.mjs $TMPDIR/i330/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i330/smoke.json
   ```

   Expect every job identical. Nothing may be capped; repeat a capped job with a higher
   `BD_CAP_MS`.
3. **Gate 6**, from the repository root:

   ```
   H=plans/issue-330-xdot-cut-in-character/harness
   node $H/compare-strings.mjs cases
   node $H/compare-strings.mjs fuzz 20000
   node $H/compare-probes.mjs $TMPDIR/i330/head.mjs
   BD_ENGINES=dot BD_FORMATS=json,xdot,svg npx tsx test/tools/bytediff.ts $TMPDIR/i330/base.mjs \
     $TMPDIR/i330/head.mjs $H/targeted-ids.txt $TMPDIR/i330/t.json
   for f in test/golden/inputs/draw-replay-*.dot ~/git/graphviz-16.1.3/tests/xdot_{span,slash_span}.dot; do
     BD_ENGINES=dot,neato npx tsx test/tools/bytediff.ts $TMPDIR/i330/base.mjs $TMPDIR/i330/head.mjs \
       --file "$f" $TMPDIR/i330/r.json || exit 1
   done
   ```

   Pass: 58/58, 20000/20000, 36/36, and every bytediff job identical (93, then 10 per file). The two
   `compare-*` scripts exit 1 on a failure. `bytediff.ts` exits 0 with diffs, so read its summary
   line for every file; `|| exit 1` stops the loop only when a run breaks.

   How the ids were chosen: only text that `parseXDot` reads can change. That is `_background`, the
   draw attributes `-Tjson` reads back, and `getDrawOps`. `targeted-ids.txt` is #202's list (30 ids
   whose labels hold `-`, `\` or non-ASCII text) and 2239, the one applicable input with adjacent
   escaped backslashes. The files are the goldens and upstream tests with a hand-written
   `_background` or `_draw_`; the two upstream ones are quarantined until #357.
4. **Journal row:** for both defects the mechanism, origin (`src/xdot/parse.ts:205-214` on the base),
   chain and what was ruled out (a C bug: the issue's diagnosis); AD-3; gate results; accepted-row
   and toward-native changes: none.
5. **Issue comments:**
   - #330: the result, and AD-1 as a question that blocks nothing: since #207 the kept bytes could be
     escapes, which would equal native; the ruling was followed as written.
   - #361: the parse is ported with #330; upstream's `neato -n1 -Tsvg` test needs #360.
6. **Squash:** `git tag issue-330/pre-squash`, `git reset --soft <base>`, then one commit with
   `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   fix(xdot): stop a string at its byte count inside a character

   An xdot string starts with a byte count. When the count ended inside a
   multi-byte character, the port took the whole character and drew the
   ops after it. Graphviz stops there, sets the parse error and drops
   them, and the port now does too.

   The string ends at its last whole character. Graphviz keeps the first
   bytes of the next one; dropping them is the maintainer's ruling and
   is recorded as A16 in docs/known-divergences.md.

   The same loop now tracks escape prefixes with a flag, as graphviz
   16.1.3 does, so adjacent escaped backslashes count correctly.

   Refs: #330, #361
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the base and head bundles, when gates 5 and 6 run, then each has the result named above.
- Given `git log --oneline <base>..`, when read after the squash, then it shows one commit, and
  `issue-330/pre-squash` has the same tree.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

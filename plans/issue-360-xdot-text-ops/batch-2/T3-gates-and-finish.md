<!-- SPDX-License-Identifier: EPL-2.0 -->

# T3: gates, journal, squash

**Agent:** inline. **Depends on:** T1, T2.
**Commit:** `docs(mission): record the xdot text-op check`, then the squash.

## Write-set

| File | Change |
|---|---|
| `plans/decision-journal.md` | one row (contents in step 4) |
| `plans/issue-360-xdot-text-ops/{decision-journal,README}.md`, `batch-*/overview.md` | mission rows, checkboxes, a dated summary |
| `.agent-notes/issue-360.md` | new: see step 5 |

## Steps

1. Gates 1 to 4 on the head.
2. **Gate 5.** Check `uptime`; above 12, wait (README push-forward). Build both bundles:
   `npm run build:js` on the head, copy `dist/index.js` to `$TMPDIR/i360x/head.mjs`; the
   base from `git archive <base> | tar -x -C $TMPDIR/i360x/base`, with `node_modules`
   linked in and the parser regenerated (`npm run parser:regen`), then `npm run build:js`
   there, to `$TMPDIR/i360x/base.mjs`. Then

   ```
   npx tsx test/tools/bytediff.ts $TMPDIR/i360x/base.mjs $TMPDIR/i360x/head.mjs \
     ~/git/knowvah/dot-engine/.claude/queue-smoke-ids.txt $TMPDIR/i360x/smoke.json
   ```

   Expect no diffs: `src/` changed in comments only.
3. **Gate 6.** From the repo root:

   ```
   H=plans/issue-360-xdot-text-ops/harness
   node $H/compare.mjs $TMPDIR/i360x/head.mjs $(sed "s|^~|$HOME|" $H/inputs.txt)
   node $H/compare.mjs $TMPDIR/i360x/base.mjs $(sed "s|^~|$HOME|" $H/inputs.txt)
   ```

   Expected: `0 diffs` on both (8 inputs × 7 engines × svg and xdot = 112 lines each).

   How the inputs were chosen: the change can reach only a graph whose `_background` or
   `_draw_` holds ops, and the replay runs under every engine. In the 16.1.3 tree
   (`tests graphs doc contrib share`), only `xdot_span.dot` and `xdot_slash_span.dot` hold
   either attribute, and both are `pending-input` (grep at planning). So the list is the two upstream inputs that #357 will admit, the two new goldens, and the
   four existing draw-replay goldens. `draw-replay-a13` is left out: its svg prints
   memory that native has freed, which varies from run to run (step 5).
4. **Journal row:** mechanism (16.1.3 skips a text op with no span; only `xdotBB` builds
   one, under `neato -n`; the port's skip already matches), origin
   (`lib/gvc/gvrender.c:389`, `lib/neatogen/neatoinit.c:560`, port
   `src/gvc/emit-xdot.ts:229`), chain, ruled out (a second `xdotBB` caller; fdp's
   `Nop = 2`; drawing the op), the verdicts on the five functions, the follow-up and the
   comments from T2, and the gate results.
5. **`.agent-notes/issue-360.md`:** two observations in the template of
   `~/.claude/rules/memory.md`:
   - `xdotBB` is reachable only under `neato -n`. Until `-n` is ported, no port path can
     draw an xdot text op or fill `op->bb`.
   - At planning, the carried 16.1.3 oracle printed `polygon fill="red"` on
     `draw-replay-a13`, where `test/golden/refs/draw-replay-a13.svg` holds the freed read
     `fill=""`. Regenerating refs with `gen-svg-refs.ts` can therefore break the A13 test's
     `expect(ref).toContain(FREED_FILL)` guard. Rerun native a few times and record the
     classes before you trust either.
6. **Squash:** tag `issue-360/pre-squash`, soft-reset to the base as the queue rules say,
   then one commit with `git -c commit.gpgsign=false commit -F <msgfile>`:

   ```
   test(xdot): pin _background text ops to graphviz 16.1.3

   Graphviz 16.1.3 no longer crashes on a T op in a graph's _background
   or _draw_: gvrender_textspan skips an op whose span was never built.
   Only xdotBB builds one, and only neato -n calls it, which the port
   does not have. On every path the port has, native now draws what the
   port already drew, so no layout or render code changes.

   Two goldens with native refs pin this. The comments and the known
   divergence that said native segfaults are corrected or removed.
   The locale pages keep their source hash: they already lag the
   English page by two missions.

   Refs: #360
   ```

   Subject ≤ 72, lines ≤ 80, no attribution lines (queue rules).

## Acceptance criteria

- Given the two bundles, when gates 5 and 6 run, then the results are the ones above.
- Given `plans/decision-journal.md`, when the maintainer reads the row, then they know why
  nothing in `src/` changed, and where the `-n` work is filed.
- Given `git log --oneline <base>..` after the squash, then it shows one commit, and
  `issue-360/pre-squash` has the same tree.

## Final message

Name the follow-up issue and the #319 and #357 comments. Say that the fork issue
`gitlab.com/sseely/graphviz/-/work_items/1` (`fix/xdotbb-null-span`) is fixed upstream by
`9b3f45b1a` and is the maintainer's to close. Add the A13 observation, then the driver's
status line.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

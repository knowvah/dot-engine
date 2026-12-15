<!-- SPDX-License-Identifier: EPL-2.0 -->

# T1: text-op goldens and comments

**Agent:** inline. **Depends on:** the brief commit.
**Commit:** `test(xdot): pin text ops in _background to graphviz 16.1.3`

## Context

Under 16.1.3, a `T` op in `_background` or `_draw_` is skipped wherever `xdotBB` has not
built its span, and that is every path the port has
([AD-1](../decisions.md#ad-1-no-behaviour-change)). On the base, the port's tests and
comments still say native segfaults, and the one test pins the port's output with no
reference.

## Write-set

| File | Change |
|---|---|
| `test/golden/inputs/draw-replay-text-background.dot` | new: copy of `harness/draw-replay-text-background.dot` |
| `test/golden/inputs/draw-replay-text-graph-draw.dot` | new: copy of `harness/draw-replay-text-graph-draw.dot` |
| `test/golden/refs/draw-replay-text-{background,graph-draw}.svg` | new: native captures (step 2) |
| `test/golden/refs-xdot/draw-replay-text-{background,graph-draw}.xdot` | new: native captures (step 2) |
| `test/golden/draw-replay.test.ts` | header (lines 3-22), `EXACT_CASES` (line 39), the test at lines 87-96 |
| `src/gvc/emit-xdot.ts` | the doc comment of `emitXdot` (lines 211-215); no code |

## Read-set

- `src/gvc/emit-xdot.ts:43-55, 211-238`
- `test/golden/draw-replay.test.ts` (115 lines)
- `test/golden/gen-svg-refs.ts:1-25, 120-135` (how a ref is captured)
- C: `lib/common/emit.c:1384-1389`, `:3110-3183`; `lib/gvc/gvrender.c:385-400`

## Steps

1. Copy the two inputs from `plans/issue-360-xdot-text-ops/harness/` to
   `test/golden/inputs/`.
2. Capture the four refs from the oracle, for each `<id>` and each `fmt` in `svg`, `xdot`:

   ```
   GVBINDIR=/tmp/ghl1613-carried ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot \
     -Kdot -T<fmt> test/golden/inputs/<id>.dot > test/golden/refs<-xdot if xdot>/<id>.<fmt>
   ```

   Each must exit 0 with empty stderr. A crash or a warning is stop condition 2.
3. `draw-replay.test.ts`:
   - Header: the refs are native graphviz **16.1.3** captures (line 8 says 16.1.0, but the
     five files are 16.1.3 already). Replace lines 16-17 with: 16.1.3's
     `gvrender_textspan` skips a text op with no span (`lib/gvc/gvrender.c:389`), and only
     `xdotBB` builds one, under `neato -n` alone (`lib/neatogen/neatoinit.c:560`), which
     the port does not have. So native draws no text for a `T` op here, and neither does
     the port. Name the two new cases.
   - Add `'draw-replay-text-background'` and `'draw-replay-text-graph-draw'` to
     `EXACT_CASES`.
   - Replace the test at lines 87-96 with one on `input('draw-replay-text-background')`
     that states what the refs show: the svg has no `>hello<` and no `>bye<`, exactly one
     `<text ` (the node label `a`), the ellipse after the text op
     (`<ellipse fill="#00ff00" stroke="#ff0000" cx="30" cy="-30"`), and no warning. Name it
     for what it checks, for example ``'a `T` op with no span draws nothing, and the ops
     after it draw'``.
4. `emit-xdot.ts`, `emitXdot`'s doc comment: replace "C dereferences a null span here and
   a `_draw_` with text crashes native" with the 16.1.3 mechanism: only xdotBB builds a
   span, and only neato `-n` calls it (not in the port), so `op->span` is NULL and
   `gvrender_textspan` returns. Add `@see lib/gvc/gvrender.c:385 gvrender_textspan`, and move its `@see lib/common/emit.c:1362 emit_xdot` to line 1337, where 16.1.3 has it. Keep
   `zeroBoxInClip`'s comment (lines 44-51): it is still true.
5. `npx vitest run test/golden/draw-replay.test.ts src/gvc`, then `npm run typecheck`.

## Acceptance criteria

- Given the two new inputs, when `draw-replay.test.ts` runs, then their svg and xdot match
  the native 16.1.3 refs (`compareSvg` deterministic pass, `compareXdot` no diffs).
- Given `draw-replay-text-background`, when the port renders svg, then no `T` op's text is
  drawn, the ellipse after the `T` op is drawn, and nothing is written to `console.warn`.
- Given the head, when `grep -rn segfault src/gvc test/golden/draw-replay.test.ts` runs,
  then nothing says native crashes on a `T` op.
- Given the head, when `git diff <base> -- src` is read, then only comment lines changed.

## Quality bar

Tests assert specific output (no truthiness checks). The tests pass at once: they pin
behaviour that is already correct, so there is no red step. Journal that. Every new file
carries `SPDX-License-Identifier: EPL-2.0` where its format allows a comment; the `.dot`
inputs follow the five existing `draw-replay-*.dot` files.

## Observability

N/A: no new observable operations.

## Rollback

Reversible: revert the squashed commit.

# issue #208: sgd coincident nodes, nan through bb, plain and pack

## Observation: compute_bb never lets a nan into the box
- **Context**: porting native's nan layout for `mode=sgd` (two coincident
  nodes joined by a term) and closing accepted divergence A6b (sfdp `2556`).
- **Finding**: native's `bb="0,0,-4.295e+09,-4.295e+09"` on an all-nan layout
  is `compute_bb`'s own start box, `{INT_MAX, INT_MAX}` / `{-INT_MAX, -INT_MAX}`
  (`lib/common/utils.c:596-597`), translated by its lower-left corner. Node
  boxes and spline points grow the box with `fmin` / `fmax`
  (`lib/common/geomprocs.h:45-66`), which return the other operand on nan;
  labels grow it with comparisons (`addLabelBB`), which are false on nan. A6b's
  old explanation, "C rounds NaN to int", was wrong: no nan-to-int conversion is
  involved in the bb. The plain graph line `-5.9652e+07` is the same number in
  inches (-4294967294 / 72).
- **Impact**: a port of a C min/max must say which C spelling it mirrors:
  `fmin`/`fmax` (skip nan), the `MIN`/`MAX` macros or an `if (a < b)` (keep the
  left side on nan), or nothing like `Math.min` (returns nan). The shared
  pieces are in `src/common/compute-bb.ts`.
- **Confidence**: High (18 of 18 harness jobs equal native; unit tests per arm)

## Observation: an `int` in C is where a nan stops; in the port it is where a loop never ends
- **Context**: gate 6 probes after removing sgd's zero guard. A nan component
  packed beside a finite one (`a -- b` coincident, plus `c -- d`) never
  returned.
- **Finding**: pack's `fillLine` (`lib/pack/pack.c:123-127`) has
  `int x1 = ROUND(p.x)`. The oracle converts with a scalar `fcvtzs w` (objdump
  of `_fillLine` in the carried `libgvc`), so a nan end point is 0 and the
  Bresenham sweep stops at its first `y == y2` test. The port kept
  `cround(NaN)` = NaN, and `st.y === st.y2` is never true for NaN. The other
  rounding sites in `genPoly` are `double` in C (`round()`), stay nan, and only
  bound loops that then run zero times. `croundInt` (`src/common/arith.ts`) is
  the scalar form. (The vectorised form, `croundNarrow32`, went with #358:
  16.1.3 clamps those sites with `d2i` and `d2u`.)
- **Impact**: when a change lets nan or huge values reach new code, look for C
  `int` variables fed by `ROUND` or a cast on that path, most of all ones that
  end a loop by `==`. Check the instruction in the oracle before picking the
  helper: scalar and vectorised sites differ out of range.
- **Confidence**: High (inspector stack and frame values from the hung process;
  disassembly; the probe equals native after the fix)

## Observation: pausing a synchronous hang in a bundle
- **Context**: finding where the hung render was looping.
- **Finding**: `node --inspect=<port> script.mjs`, then a second node process
  that opens the WebSocket from `http://127.0.0.1:<port>/json`, sends
  `Debugger.enable` and `Debugger.pause`, and reads `callFrames` from the
  `Debugger.paused` event (and `Debugger.evaluateOnCallFrame` for values),
  interrupts a tight synchronous loop. A worker thread that calls
  `inspector.Session.connectToMainThread()` did not: no pause event arrived
  while the main thread was in the loop.
- **Impact**: use the out-of-process client for the next hang. Give every probe
  render its own process and a time cap (`harness/probe-survey.mjs` in the
  mission directory): a vitest test cannot time out a synchronous loop.
- **Confidence**: High for the working method; Medium for why the worker
  method failed (not investigated)

## Observation: the complexity hook and the Gate 4 ratchet bound edits to old files
- **Context**: `splines.ts` (1012 lines, pinned at 1014 in
  `test/golden/line-limit-baseline.txt`), `pack/index.ts` (480, hook limit 500)
  and `map.ts` (798, over the hook limit, so it may not grow; `printG5` CCN 18,
  may not grow either).
- **Finding**: an edit made with a script instead of the Edit tool bypasses the
  hook; the Gate 4 ratchet then catches only the pinned files. Both limits were
  met here by moving shared logic into a new small module rather than trimming
  comments.
- **Impact**: check `wc -l` against both limits before adding lines to an old
  file, and plan the new module in the brief's write-set.
- **Confidence**: High

## Observation: closing an accepted divergence leaves stale walk rows by design
- **Context**: retiring `2556` from the engines and json registries.
- **Finding**: `registry-staleness.test.ts` checks entry → walk row only, so a
  retired entry with a still-`diverged` row passes. `parity-sfdp.jsonl`,
  `json-parity-sfdp.jsonl`, `attribution-sfdp.json(l)` and `PARITY-*.md` keep
  `2556`'s old state until the maintainer's survey. An id can be accepted in
  more than one registry (here: engines and json); grep every
  `accepted-divergences*.json`.
- **Impact**: after the survey, `2556` should read pass on sfdp xdot and json;
  if it does not, that is a regression, not a stale row.
- **Confidence**: High

## Observation: update_bb_bz grows UR with `if` and LL with `else if`
- **Context**: review of #208, adding refine-path tests for
  `computeSubgraphBB` from the INT_MAX start box.
- **Finding**: `update_bb_bz_core` (`lib/common/emit.c:748-757`) tests
  `if (cp[i].x > bb->UR.x) … else if (cp[i].x < bb->LL.x) …`. From
  `compute_bb`'s start box every point of a rising line is above `UR.x`, so
  the `else if` is never reached and `LL.x` stays at INT_MAX: a finite cubic
  `(0,0) (10,0) (20,0) (30,0)` gives `{INT_MAX, 0, 30, 0}`. A cubic with one
  nan control point never passes `check_control_points` (`nan < HW * HW` is
  false), is halved until the ten attempts run out, and adds nothing, its
  finite points included. The port's `updateBbBz` does both
  (`src/common/splines-geom.ts:79-91`); tests in
  `src/layout/pack/index.branch.test.ts`.
- **Impact**: do not "fix" the `else if` to two `if`s, and do not expect
  `update_bb_bz` to initialise a box. It only widens one that already
  encloses a point.
- **Confidence**: High (C read, port read, exact-value tests)

## Observation: json of an all-nan layout is still valid JSON
- **Context**: a review note claimed `-Tjson` prints bare `nan` tokens for
  these layouts.
- **Finding**: it does not. On the repro, `2556` and all 22 nan probes, native
  and the port both write `nan` only inside strings (`"pos": "nan,nan"`), and
  `JSON.parse` accepts every output: the draw ops of a nan node or edge are not
  emitted, and the background polygon's numbers are finite
  (`harness/native/repro.json:32,40,49`). Bare `inf`/`nan` tokens come from
  non-finite *draw-op* numbers (`src/render/json-nonfinite.ts`), which these
  layouts do not have.
- **Impact**: none on code. Do not document nan layouts as "invalid JSON".
- **Confidence**: High (22 probes × port and native parsed)

## Observation: the complexity hook measures an amend against HEAD
- **Context**: review fixes amended into the mission's single commit.
- **Finding**: the hook's no-growth rule for a file over 500 lines compares
  with the committed HEAD. When the commit being amended had shrunk the file
  (`splines.ts` 1012 → 1008), a later amend that adds a comment counts as
  growth even though the commit as a whole does not grow the file (1012 on
  the base, 1012 after). `test/golden/line-limit-baseline.txt` now pins 1012.
- **Impact**: judge growth of an amended commit against its parent, and lower
  the Gate-4 pin to the final count in the same commit.
- **Confidence**: High

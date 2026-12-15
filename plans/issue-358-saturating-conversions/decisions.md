<!-- SPDX-License-Identifier: EPL-2.0 -->

# Decisions: issue #358

## Auto-confirmed (unattended)

Planned without a reviewer on 2026-12-14. Each decision took the recommendation.

### AD-1: port `d2u`, and print it as `%d` does

`d2u` goes into `src/util/math.ts` beside `d2i` (`@see lib/util/gv_math.h:d2u`) and is
exported from `src/util/index.ts`. It clamps to `[0, 4294967295]` and gives 0 for NaN,
which is what the oracle's arm64 `(unsigned)` cast gives. `svg_begin_graph` passes the
`unsigned` to `%d`, so `emitSvgTag` prints `d2u(cround(x)) | 0`: 4294967295 prints as
`-1` and 3e9 as `-1294967296`. Put the `| 0` at the print site, not in `d2u`.

Rejected: clamping to INT_MAX and printing that. Native prints `-1pt`.

### AD-2: `croundInt` for the `d2i(round(x))` sites

`croundInt` (`src/common/arith.ts:73`) is already `d2i(round(x))` with NaN as 0. Use it
for `GD_nodesep`, `GD_ranksep` and the four `pageBoundingBox` values. This also fixes
`nodesep=nan`, where `d2i(NaN)` leaves NaN in the port and native gets 0 (probe: native
width 116, port 62).

Rejected: making `d2i` return 0 for NaN. It has callers in `poly-pack.ts` and
`constraint-adjust.ts` that this issue does not cover.

`croundNarrow32` then has no caller. Delete it, its `INT64_*` constants and its tests: it
modelled the vectorised casts of 16.1.2 that 16.1.3 replaced. Reword `croundInt`'s doc,
which links to it.

### AD-3: read `ranksep` as `sscanf` does

`graph_init` uses one variable `xf` for both attributes, and tests `sscanf(p, "%lf", &xf)
== 0`. On an empty or all-space value `sscanf` returns EOF (-1), not 0, so `xf` keeps the
`nodesep` value. The port took the default there. It also used `parseFloat`, which reads
no `inf`, `nan` or hex. Port the control flow: `scanStrtod` (`src/xdot/strtod.ts`), and
for a null result tell blank (keep `xf`) from non-blank (`DEFAULT_RANKSEP`) with
`isSpace`, which that file exports.

| `ranksep`, with `a->b` | native height | port base |
|---|---|---|
| `""`, `" "` (nodesep 0.25) | 98 | 116 |
| `""` with `nodesep=2` | 224 | 116 |
| `nan` | 88 | 116 |
| `0x1` | 152 | 88 |
| `inf`, `40000000` | -2147483569 | 116, -1414967216 |

Added in review: when only a subgraph declares `ranksep`, the parser still puts the symbol on
the root, with an empty default (`lib/cgraph/grammar.y:bindattrs`), so `sscanf` reads a blank
value there too. `digraph{subgraph s{ranksep=2} a->b}` is 98 high in native, and was 116 in
the port. No corpus input declares it that way.

Rejected: leaving it for a follow-up. The queue rules make a defect in the ported
function part of the mission when the fix is in its write-set. No corpus input has such a
value, so no corpus output moves.

### AD-4: `edgelabel_ranks` wraps in `int`

`GD_ranksep(g) = (GD_ranksep(g) + 1) / 2` with INT_MAX overflows; the oracle wraps to
INT_MIN and stores -1073741824 (probe: `ranksep=40000000 a->b[label=x]` is 113pt high).
The port computes 1073741824. Use `Math.trunc(((ranksep + 1) | 0) / 2)` in
`src/layout/dot/rank.ts:edgelabelRanks`. It equals the present `Math.floor` for every other value,
because `ranksep` is never negative there. Before this mission the value was
not saturated, so this line could not be right or wrong alone.

Rejected: keeping 2^30. It differs from native on three probes (`label=x` rows).

### AD-5: recapture the 2784 fixture

`src/layout/dot/__fixtures__/2784.native-16.1.svg` is 16.1.0 output. Only the generator
line and the header (lines 7 and 8) differ from carried 16.1.3. Replace it with a 16.1.3
capture named `2784.native-16.1.3.svg` and update both tests that read it.

Rejected: editing two lines by hand. A fixture is native output.

### AD-6: parity tables and A10 stay for the maintainer

Queue missions do not run the full survey. `2783` and `2784` become conformant only when
`test/corpus/parity.json` is regenerated; then they rejoin every walk, and the A10
entries that `1ac8efd5` retired are needed again (`circo`, `twopi`, `neato`, `fdp`,
`sfdp`). Adding entries now would fail `registry-staleness`, as no walk row backs them.
`1ac8efd5` removed 14 entries: 11 of `2784` (xdot 5, map 5, json 1 on `circo`) and three
`json` ones of `fdp` (`1652`, `2108`, `2475_2`, #362), which must stay out. The other 19 of
the 30 rows never had one. The port still throws on all 30 (run on 2026-12-14).
The docs (T3) and the final report say so. A10 is an accepted class already, so this
needs no ruling.

## Planning evidence

Prototype: the changes of AD-1 to AD-4 in a copy of `2c1e7dc8`, against carried 16.1.3.

- `harness/probes.txt` (56 lines): 0 lines differ from native on every one; on the base 37
  differ.
- `harness/rows.txt`: [expected cells](batch-3/T4-gates-and-finish.md#steps).
- Reach: 112 corpus inputs have a 7-digit number, an exponent, `ranksep` or `nodesep` in
  their text. Base and prototype svg on `dot`: 10 changed, 95 identical, 7 hit the 60 s
  cap (`1864`, `2475_1`, `2593`, `2621`, `2646`, `2834`, `2854`). None of the 7 sets
  `ranksep` or `nodesep`, and each is either conformant at 16.1.3, where the page
  size is in range, or has no native reference.
- **Eight ids the issue does not name move as well:** `2746`, `2773`, `2773_1`, `2774`,
  `2774_1`, `2776`, `2778`, `2780`. Native fails on them under `dot` (they are
  `oracle-error` rows), so no verdict changes; under `osage` native draws them and the
  prototype's header equals it.
- json of `2783` and `2784` equals native on `dot`, `osage` and `patchwork`, before and
  after: only svg prints the page box in this port.
- The whole `src` suite on the prototype: one red test of 14376, `ortho-failure-2784.test.ts`
  "prints the page size through the native int conversion". `croundNarrow32`'s own tests
  were still there, as the prototype kept the function.

## Found on the way

`harness/known-other.txt` has the probes. T3 files both; neither is fixed here.

1. `margin=nan` and `margin=inf`: native prints `0pt` and `-1pt`, the port ignores the
   value. `lib/common/emit.c:init_job_margin`, port `src/gvc/viewport.ts`.
2. The group scale prints `3.35276e-8`, native `3.35276e-08`: `formatG`
   (`src/render/svg-graph.ts`) is not `%g` below 1e-4.
   `plugin/core/gvrender_core_svg.c:svg_begin_page`.

Also seen, on base and head alike: under `osage`, `2746`, `2774`, `2774_1` and `2778`
each have one other line that differs. (Execution: a font size of 3e26 in `2746`, and
an arrowhead point above 2e17 in the other three, #394.)

## Operational readiness

- **Observability:** N/A, a library with no service; the gates are the signal.
- **Rollback:** Reversible: revert the squashed commit.
- **Scale:** the same number of operations; one BigInt conversion per header is gone.
- **Failure modes:** a wrong svg header for an out-of-range page, found by the corpus
  survey and by T2's tests.
- **Compatibility:** no API change. Output changes only for out-of-range sizes and for the
  `ranksep` / `nodesep` values of AD-2 and AD-3, always to native's output.

## Baseline

At `2c1e7dc8`, 2026-12-14: typecheck exit 0. `npm test`: 18237 passed, 4 timed out at 5 s
(`pt-issue-25`, `corpus-manifest`, two in `rtree-index`) with the load average above 110;
the three files passed alone, 26 of 26, straight after. There is no lint script.

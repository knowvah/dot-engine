# issue-301 mission — observations (2026-12-02)

## Observation: a changed end slope can leave every output byte the same
- **Superseded by #378 (2026-12-13)**: since graphviz!5212 the hackflag edge of
  `2764` and `2764_1` is IGNORED and not routed, so no known input reaches the
  fallback; see `issue-378.md`. The method in **Impact** still holds.
- **Context**: porting 16.1.2's `conc_slope` fallback and C's merge test at the last `endpath`
  (`src/layout/dot/edge-route-chain.ts:endSeg`); `2764` and `2764_1` are the only corpus ids the
  change reaches, and no output of theirs moves on any format.
- **Finding**: the hackflag edge routes as two beziers that meet where the path enters the head's
  own end box. The end slope shapes only the second one, which lies inside the head node, and
  `clip_and_install`'s head loop (`lib/common/splines.c`, `INSIDE` is inclusive on the boundary)
  steps past it and clips the first. Native does the same. The slope is observable only at
  `setStartTheta`/`setEndTheta`: `src/layout/dot/conc-slope-2764.test.ts` wraps them with
  `vi.mock` (`concSlope` is called inside its own module and cannot be intercepted).
- **Impact**: a bytediff with 0 diffs does not show that such a change is inert or untested. Pin the
  intermediate value against an lldb read of native instead of looking for a moved drawing.
- **Confidence**: High

## Observation: reading a C function's double return with lldb on a build without debug info
- **Context**: the carried 16.1.2 build has symbols but no DWARF, so `finish` and frame variables
  are not available for `conc_slope` (a `static` function).
- **Finding**: `plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb` breaks on
  the symbol, and its Python callback sets a second breakpoint on the function's only `ret`
  (entry + 396 on this arm64 build; check with `disassemble -n conc_slope`) and prints register
  `d0`. The values printed are full-precision doubles and equalled the port's with `toBe`.
- **Impact**: native intermediate doubles can be pinned without building an instrumented copy,
  for a function with one `ret` that returns in `d0`.
- **Confidence**: High

## Observation: a fast-edge list can be longer than its `size`
- **Context**: a scratch trace that mapped `n.info.in.list` threw on `undefined`.
- **Finding**: `src/layout/dot/fastgr.ts` (C's `zapinlist`) writes `undefined` into the slot it
  frees, as C writes NULL, so `list.length` can exceed `size`. C loops to the NULL; the port loops
  to `size`.
- **Impact**: iterate `list` by `size` (or `slice(0, size)`), in traces as well as in ports.
- **Confidence**: High

## Observation: #300's `survey-table.mjs` exits 2 on a render-skip row
- **Context**: reusing `plans/issue-300-flat-self-loop-other/harness/survey-table.mjs` on the 21
  `concentrate=true` ids, which include `2825` (native 16.1.2 writes nothing, issue #299).
- **Finding**: the script counted diff lines against native even when native's render was not
  complete, and failed to parse native's empty json. The copy in
  `plans/issue-301-conc-slope-fallback/harness/` prints `no reference` for such a row.
- **Impact**: copy #301's script, not #300's, for an id list that may hold a render skip.
- **Confidence**: High

## Observation: V8's `Math.atan2` and the oracle's libm `atan2` differ in the last bit
- **Context**: the review of #301 pinned `concSlope` against native's `conc_slope` returns (lldb)
  on a third input, `digraph{concentrate=true; a->b->c->d->e->f->g->h->i; a->i; a->h; b->i}`, and
  on `tests/2559.dot`.
- **Finding**: with the same inputs to `atan2` (snapshotted at the call), the port's slope is one
  unit in the last place from native's: -1.7806691510243733 against -1.7806691510243731, and on
  `2559` -2.0799023150469877 against -2.0799023150469882. V8 gives
  `Math.atan2(-72, -3.956822370393837)` as -1.625696968152417 and `Math.atan2(-44.4, -72)` as
  -2.589008303299079; the platform libm (macOS arm64; python3 `math.atan2` agrees with lldb)
  gives -1.6256969681524167 and -2.5890083032990794. On `2764`, `2764_1` and `1436` the two agree
  to the bit. `-Tplain` equals native's on the crafted input; no output difference was seen.
- **Impact**: a `toBe` against a native `conc_slope` value holds only where the two `atan2`
  agree; pin within one ulp, or pick inputs and say why. The class is #209's (V8 against Apple
  `atan2`/`sin`/`cos`); a comment there names `lib/common/splines.c:conc_slope`.
- **Confidence**: High
- **Superseded for `concSlope`** by #370 (2026-12-15): its four calls use `libmAtan2`, and
  the smode and `2559` slopes now equal native's with `toBe`.

## Observation: a probe that counts nothing looks like a probe that found nothing
- **Context**: `harness/probe/reach.mts` printed `reach:0, zero:[]` both for an input that
  reaches nothing and for a tree without the instrumentation.
- **Finding**: the review's patch marks each instrumented module at load, and the probe exits 2
  when a mark is missing; each row also carries the `endSeg` and `concSlope` call totals. Fifteen
  of the 32 scanned inputs make no `endSeg` call at all, so their zero rows carry no evidence.
- **Impact**: give a counting probe a canary and record the totals next to the zeros.
- **Confidence**: High

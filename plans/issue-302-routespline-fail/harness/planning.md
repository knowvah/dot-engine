# Planning evidence: issue #302 (base `29eaef01`, 2026-12-02)

## Native

Carried 16.1.2, `GVBINDIR=/tmp/ghl1612-carried` (`config8` present),
`tests/2746.dot`, `-Tsvg`: exit 1, no output. Stderr, as in
[native-2746-svg.err](native-2746-svg.err):

```
Warning: syntax ambiguity - badly delimited number '300800000000000000000000000l' in line 1 of …/tests/2746.dot splits into two tokens
Error: in routesplines, Proutespline failed
Error: lost 00 1 edge
```

Non-dot engines on the same input, with and without `-Gsplines=true`: every
one exits 0. The only stderr is `some nodes with margin (3.20,3.20) touch -
falling back to straight line edges` on neato, circo, twopi and osage with
`splines=true` (that warning is #245). So no native input reaches neato's
`makeSpline` failure. T2 tests it with a mock, as #323 did for the
routespl.c sites.

## Port at base

[probe/probe-2746.mts](probe/probe-2746.mts) on `2746`: `tryRenderSvg` returns
`{errors: [{type: render, code: INTERNAL_ERROR, message: "Cannot read
properties of undefined (reading 'x')"}]}`. Stderr has only the syntax warning.

## Scratch candidate (AD-1, reverted with `git checkout -- src/pathplan/route.ts`)

`if (maxi < 0) return false;` after `findMaxDev` in `reallyRoute`, and
`if (!RouteHelper.reallyRoute(...)) return [];` in `run`. Results:

- `2746`: stderr = syntax warning, `Error: in routesplines, Proutespline
  failed`, `Error: lost 00 1 edge`, which equals native. `tryRenderSvg` returns
  `{svg}` (the document opens `<svg width="-1pt" height="-1pt"`; native writes
  none, a render skip under #299).
- The failing `reallyRoute` call: `n = 2`,
  `inps = [(0, 7.351093750000059e+26), (0, 5976000000000)]`, `ev0 = (0, 0)`,
  `ev1 = (1.673360107095607e-13, -1)`. With two points `findMaxDev`'s loop
  `1 .. n-2` is empty, so it returns -1. `splineFits` returned 0, because the
  first-pass shortcut test `distN(sps) < distN(inps) - EPSILON1` holds at
  these magnitudes. That would stop even a forced two-point fit.
- `npm test`: 635 files, 16379 passed, the same as the baseline.

## Reach

Scan: [probe/reach-instrument.md](probe/reach-instrument.md). Scratch bundle
from base plus three counters; port only, no native. The ids are the 980
applicable manifest ids whose native time is at most 3 s. Skipped (native time
over 3 s): `tree-share-examples-world`, `1652`, `1718`, `2095_1`, `2108`,
`2222`, `2343`, `2371`, `2475_1`, `2475_2`, `2621`, `2646`, `graphs-b100`,
`graphs-b104`. Engines: dot, neato, fdp, sfdp, circo, twopi. Limit: 20 s per
render.

**Result: one reach, `2746` on `dot` (`hit = 1`). No neato catch fired on
any id (`caught = 0` everywhere), so AD-4's count is 0.**

| engine | ok | threw | still timed out at 180 s |
|---|---|---|---|
| dot | 968 | 7: `2746` (the `route.ts` TypeError); `1411`, `imagepath_test-base`, `share-b545` (parse errors); `1783` (weight); `2761`, `2761_1` (#235) | `1864`, `2064`, `2593`, `2834`, `tree-share-examples-4elt` |
| neato | 970 | 7 (parse errors; `2781`, `2781_1`, `2783`, `2784`: `Map maximum size exceeded`) | `1864`, `2064`, `2593` |
| fdp | 967 | 9 | `1864`, `2064`, `2593`, `2834` |
| sfdp | 972 | 7 | `2593` |
| circo | 967 | 8 | `1864`, `2064`, `2593`, `2834`, `graphs-b103` |
| twopi | 970 | 7 | `1864`, `2064`, `2593` |

The ok column includes the renders that the 180 s re-run completed (33 timed
out at 20 s; 12 then finished, all with `hit = 0`, `caught = 0`). The `2746`
row is the only one whose throw is the `route.ts` TypeError. The remaining
timeouts were renders that ran while the load average was 12-28, from other
sessions. They are unscanned, not unreached: T3's head scan uses the same
limits, and an id in that list counts as newly reached only if it completes
with a hit.

Raw rows: `$TMPDIR/p302/reach-*.jsonl` and `$TMPDIR/p302/rerun/` (scratch, not
kept).

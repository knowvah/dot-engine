# Planning probe: issue #301

Base `62434299` (`chore/issue-queue` tip at planning, 2026-12-02). Oracle:
native 16.1.2 carried, `~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
`GVBINDIR=/tmp/ghl1612-carried` (`config8` present at planning).

## What 16.1.1 hit

`lldb` on 16.1.1 pristine (`~/git/graphviz-16.1.1/build/cmd/dot/dot`) with
`tests/2764_1.dot`: `EXC_BAD_ACCESS` at address 0, `conc_slope + 256`, called
from `endpath + 240`, called from `dot_splines_` (`make_regular_edge`
inlined). That is the read of `aghead(ND_out(n).list[0])` with an empty out
list.

The call comes from `make_regular_edge`'s last `endpath`
(`lib/dotgen/dotsplines.c:1851-1852`, 16.1.2):

```c
endpath(P, hackflag ? &fwdedgeb.out : e, /* is_flat_edge = */ false, &hend,
        spline_merge(aghead(e)));
```

`e` is the chain walk's last edge. The walk stops at a concentrator merge
vnode (`spline_merge(hn)`), so the merge test is true. `endpath` gets
`fwdedgeb.out`, a struct copy of the real edge, so `conc_slope` runs on the
real head, `Ho0er0est`, which has 2 in edges and 0 out edges.

## Native conc_slope calls (16.1.2 carried)

`harness/probe/conc-slope-trace.lldb` (callbacks in `conc_slope_trace.py`;
the return is read at `conc_slope`'s only `ret`, entry + 396):

| input | call | return (`d0`) |
|---|---|---|
| `2764_1` | 1 | -2.2915247133493564 (`Ho0er0est`, the `cnt_out == 0` fallback) |
| `2764_1` | 2-4 | -1.0774406980986058 (the merge vnode) |
| `2764` | 1 | -2.2915247133493564 |
| `2764` | 2-4 | -1.0774406980986058 |

## The port at base

The port makes 3 `concSlope` calls on each input, all on the merge vnode
(coord 108, 91.5), each returning -1.0774406980986058. It never calls
`concSlope` on `Ho0er0est`, because `endSeg`
(`src/layout/dot/edge-route-chain.ts:186`) tests the merge on
`portEdge.head` (the real head, NORMAL, so false) where C tests the chain
edge's head. The comment at `:180-185` says this was done so that the port
would not crash where 16.1.1 crashed. The port's svg edge paths equal native's.

## Candidate fix (scratch, reverted)

`harness/probe/candidate-fix.patch`: `concSlope` takes C 16.1.2's two
fallbacks, and `endSeg` tests `splineMerge(chainEdge.head)`.

- With only the `endSeg` change, the port throws on `2764_1` (unguarded
  `concSlope` on `Ho0er0est`). That confirms which call native's first one is.
- With both changes the port makes 4 calls in native's order with native's
  values, -2.2915247133493564 on `Ho0er0est` (x 135, y 18.5) first, and the
  svg edge paths still equal native's.
- `npm test` under the candidate: 634 files, 16358 passed (no test pins the
  old behaviour, so T1 and T2 have to add their own red tests).

## Reach

`harness/probe/reach.mts` with `harness/probe/reach-instrument.patch` (counts
`endSeg` calls where `splineMerge(chainEdge.head) !== splineMerge(portEdge.head)`,
and lists `concSlope` calls with a zero count; the patch and probe in the tree
now are the review's, cut against the committed source and with call totals
added, and planning's two counters are their `reach` and `zero`). Merge vnodes
only exist under
`concentrate=true`, so the set scanned is every applicable dot corpus id
whose input sets it (21) and every golden input that sets it (11):

- corpus: `1367 1436 1453 167 2087 2183 2361 2368 2368_1 2559 2764 2764_1
  2765 2765_1 2825 graphs-b135 graphs-b15 graphs-b56 graphs-b62 graphs-b69
  graphs-b71`
- goldens: `c90-cdt-concentrate-corridor concentrate-2559 concentrate-b135
  dot-conc-samehead concentrate-167 dot-conc-headtail
  dot-gap-concentrate-html-ports dot-gap-xlabel-headtail
  dot-pack-cluster-concentrate-edgelabel dot-pack-cluster-concentrate
  dot-pack-concentrate`

Result: only `2764` and `2764_1` reach (1 call each). The candidate gives
`concSlope` one zero-count call on each, `Ho0er0est` with `cntIn` 2 and
`cntOut` 0. No input reaches the `cnt_in == 0` branch, so T1's unit tests are
its only coverage. Port svg on base and candidate is byte-equal on all 32
inputs. Of the 32, only `graphs-b56` is in the smoke list.

## Open question for T2 (not a stop)

On `2764`/`2764_1` the end slope goes from unconstrained to constrained
(theta = -2.2915… + π), yet the drawn paths do not move, on native or
the port. T2 states why in its journal row: for example, the segment's route
is dropped or overdrawn, or the 2-point fit ignores the slope. The answer
does not change the fix.

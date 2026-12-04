# T2: test the last `endpath`'s merge on the chain edge's head, pin `test_2764`

## Context

C 16.1.2 `make_regular_edge` (`lib/dotgen/dotsplines.c`) tests the merge on
the chain walk's edge `e` at both of its `endpath` calls:

```c
/* :1797, smode close */
endpath(P, e, /* is_flat_edge = */ false, &hend, spline_merge(aghead(e)));
/* :1851-1852, last segment */
endpath(P, hackflag ? &fwdedgeb.out : e, /* is_flat_edge = */ false, &hend,
        spline_merge(aghead(e)));
```

In `2764` the walk stops at a concentrator merge vnode, so the merge is true.
`endpath` gets `fwdedgeb.out` (a struct copy of the real edge), and
`conc_slope(aghead(fwdedgeb.out))` runs on the real head `Ho0er0est` (in 2,
out 0). 16.1.1 segfaulted there; 16.1.2 takes the `cnt_out == 0` fallback.

The port's `endSeg` (`src/layout/dot/edge-route-chain.ts:175-198`) calls
`endPath(chainPathArgs(w.P, portEdge, hend, splineMerge(portEdge.head), …))`.
On `2764` `portEdge.head` is `Ho0er0est` (NORMAL), so the merge is false and
the end slope is left unconstrained. The comment at `:180-185` says this was
chosen so the port would not crash, and it wrongly says that is what C does.

## Task (TDD)

1. **Red.** Create `src/layout/dot/conc-slope-2764.test.ts` (AD-3), modelled
   on `src/layout/dot/flat-self-loop-2870.test.ts` (from #300). The header
   names upstream #2764, `test_2764` (`tests/test_regression.py:6509-6525`),
   the two commits, the oracle binary and its `GVBINDIR`.
   - Copy `~/git/graphviz-16.1.2/tests/2764.dot` and `2764_1.dot` verbatim
     into the test (`2764.dot` is one line; keep its bytes).
   - Pin native 16.1.2 carried `-Tplain` stdout for each, captured with the
     oracle after `oraclePreflight`. Native exits 0 on both. Its stderr (at
     planning) is 5 "port 0 unrecognized" warnings on each input, plus 3
     "badly delimited number '0H'" warnings on `2764`. The port's stderr
     differs on those lines (#216, and the file-name wording, see
     `plans/issue-298-corpus-1612-inputs/classification.md:185-187`), so do
     not assert stderr equality. Pin native's stderr in the header as a
     record, and say why it is not asserted.
   - For each input: no throw on svg, xdot, `-Tdot`, plain, json, cmapx;
     `-Tplain` equals native.
   - Slopes. `vi.mock('../../common/splines-path-shared.js', importOriginal)`
     wraps `setStartTheta` and `setEndTheta`. When `merge` is true, after
     calling the original, the wrapper records `P.start.theta`, or
     `P.end.theta - Math.PI`. Assert that the recorded list, in call order,
     equals native's `conc_slope` returns from
     [../harness/planning-smoke.md](../harness/planning-smoke.md):
     `[-2.2915247133493564, -1.0774406980986058, -1.0774406980986058,
     -1.0774406980986058]` for each input. Use `toBe` per element, and say in
     a comment that they come from lldb on the carried build. Re-run
     `../harness/probe/conc-slope-trace.lldb` first. If native differs, that
     is stop 3.
   Confirm the slope assertions fail on T1's head (3 values; the first,
   `Ho0er0est`, is missing).
2. **Green.** In `endSeg`, change `splineMerge(portEdge.head)` to
   `splineMerge(chainEdge.head)` (AD-2). Change nothing else in routing.
3. **Comments (AD-4).** Rewrite `endSeg`'s comment (`:180-185`). The merge is
   tested on the walk's edge head (`chainEdge`, C's `e`), and `endPath` runs
   on `portEdge` (C's `hackflag ? &fwdedgeb.out : e`). At 16.1.2 a hackflag
   end at a merge vnode hands `concSlope` the real head, which may have no out
   edges (`2764`). Cite `dotsplines.c:1797, 1851-1852`. In `beginSeg`'s
   comment (`:158-161`), drop "Symmetric to endSeg" and say that
   `portEdge.tail` is C's `tn = agtail(e)` for the edge `beginpath` gets.
   Check the docblocks of `endSeg`, `finishChain` and `closeDeadEnd` for the
   same claim. `edge-route-chain.ts` is 482 lines at base: do not grow it past
   500 (the complexity hook).
4. **Planning's open question.** The end slope on `2764`/`2764_1` becomes
   constrained, but the drawing does not move on native or the port. Find out
   why: trace the routed points of that segment with the slope constrained
   and unconstrained, using a scratch copy that is never committed. Write the
   answer as a journal row. It does not block the commit.
5. Gates 1-2, then commit `fix(T2): …`.

## Write-set

`src/layout/dot/edge-route-chain.ts`, `src/layout/dot/conc-slope-2764.test.ts`
(new).

## Read-set

`~/git/graphviz-16.1.2/lib/dotgen/dotsplines.c:1706-1875`;
`~/git/graphviz-16.1.2/lib/common/splines.c:540-570` (`endpath`'s merge
branch); `src/layout/dot/edge-route-chain.ts:140-300`;
`src/layout/dot/edge-route-chain-views.ts:90-125` (`chainEnds`, hackflag
views); `src/common/splines-path-end.ts:200-232`;
`src/layout/dot/flat-self-loop-2870.test.ts` (pattern);
`src/layout/dot/flat-adj-aux-syms.test.ts:35-60` (`vi.mock` with
`importOriginal`); [../harness/planning-smoke.md](../harness/planning-smoke.md).

## Acceptance criteria

- Given `tests/2764_1.dot`, when it is laid out, then the merge slopes recorded
  at `setStartTheta`/`setEndTheta` equal native's four `conc_slope` returns, in
  order.
- Given `tests/2764.dot`, when it is laid out, then the same holds.
- Given either input, when rendered on svg, xdot, `-Tdot`, plain, json and
  cmapx, then none throws and `-Tplain` equals native 16.1.2 carried.
- Given T1's head without step 2, when the new test runs, then the slope
  assertions fail.
- Given the full suite, when `npm test` runs, then it passes.

**Observability:** N/A — no new observable operations.
**Rollback:** Reversible (revert the commit).

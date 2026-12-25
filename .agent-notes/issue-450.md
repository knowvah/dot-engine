# issue-450: end points that rounding puts outside (graphviz!5265)

## Observation: Apple's `pow` can be injected into a bundle without a native trace
- **Context**: deciding if sfdp `42`'s diffs after the port are only its accepted `pow` drift. Its
  count at 0.01 pt rises, because more edges have native's number of points.
- **Finding**: replace `armPow` in a built bundle by a table lookup that logs its misses, compute the
  misses with the host `pow` in a small C program, and render again. The misses end after 3 or 4
  rounds (42: 92362 pairs). The head is then byte-equal to native on 42, 241_0 and 241_1.
  `plans/issue-450-pathplan-rounding/harness/t5/pow-inject.py` does it in seconds.
- **Impact**: tells sfdp `pow` drift from a real defect with no instrumented graphviz build. Works on
  the macOS arm64 oracle host only.
- **Confidence**: High

## Observation: one call of `Pshortestpath` can be made to fail on both sides
- **Context**: since the MR no known neato input reaches genroute's failure sites.
- **Finding**: `harness/t3/pshortestpath-fail-inject.patch` fails the call whose number is in
  `M450_FAIL_PSHORTESTPATH`; `test/helpers/fault-injection.ts` does the same to the port's mock. On a
  group of parallel edges call 1 is the corridor and calls 2, 3, ... are its members. `makeSpline`
  calls no `Pshortestpath`, so the edges are still drawn; a member routed before the failure gets a
  second path.
- **Impact**: a number, not a switch, is what separates site 1 from site 3.
- **Confidence**: High

## Observation: a side-port edge that native still loses
- **Finding**: `a -> b:f0; a -> b:f1`, both `sametail=t`, with `a [height=1.416667]` and a record `b`,
  fails with `triangulation failed` first, through `make_regular_edge`'s side-port boxes.
- **Impact**: covers the lost side-port branch now that `structs.gv` routes.
- **Confidence**: High

# Issue 403: int wraps and saturation

## Observation: which overflow does what in the arm64 oracle
- **Context**: Porting the `int` sites of `position.c`, `class2.c`, `routespl.c` and `utils.c`.
- **Finding**: A double assigned to an `int` saturates (`fcvtzs`): use `d2i`. An `int` sum or
  product wraps: use `| 0` or `Math.imul`. In `make_edge_pairs` the compiler adds the 1 to a
  saturated `m0` in 32 bits and converts as unsigned (`ucvtf`), so the lengths in the error are
  2147483648 and 2147483649, not a negative number.
- **Impact**: Read the disassembly before choosing. Both forms are undefined in C.
- **Confidence**: High

## Observation: `ED_count` and `ED_xpenalty` are `short`
- **Context**: `merge_chain` and `basic_merge` add them.
- **Finding**: An edge between two nodes of one `group` has xpenalty 1000 (`CL_CROSS`), so 33
  parallel ones wrap the sum to -32536 and change the crossing counts. No huge attribute is needed.
- **Impact**: A `short` field in `types.h` is reachable with ordinary input. `toShort` in
  `src/util/math.ts` does the wrap.
- **Confidence**: High

## Observation: the local carried build can be ahead of the repo's patch set
- **Context**: A fuzz against `~/git/sseely/graphviz-carried-1613` on 2026-12-24 reported
  `digraph{a->b e->b {rank=same e b}}` as a port bug.
- **Finding**: That build (`carried-build.json`, 21 December) holds patches 0020 to 0024, which main
  does not carry, among them the revert of the `flat_reorder` bail-out, and it lacks main's 0025
  and 0026. Pristine 16.1.3 draws that graph as the port does.
- **Impact**: Compare `carried-build.json` with `test/corpus/oracle-patches/` before trusting a
  difference.
- **Confidence**: High

## Observation: ranks wrap, cut values must not
- **Context**: Porting the `int` arithmetic of `lib/common/ns.c`.
- **Finding**: Wrapping ranks and slacks (`| 0`) gives native's layout when x passes INT_MAX.
  Wrapping cut values in `treeupdate` makes the simplex loop forever, as native does: of 283
  graphs with such a wrap, native looped on 81, failed on 169 (mostly SIGSEGV) and drew 33, each
  as the exact sum draws it.
- **Impact**: `treeupdate` and `nsUpdate` keep the exact sum on purpose. Do not add `| 0` there.
- **Confidence**: High

## Observation: a field C leaves zeroed can fail a `=== NORMAL` test
- **Context**: Two wide `newrank` graphs were shifted by 54 pt after the rank fix.
- **Finding**: The fill node's `node_type` was `undefined`, so `dot_compute_bb` skipped it. About
  0.4% of random ordinary `newrank` graphs with clusters were drawn wrong for the same reason.
- **Impact**: Set such fields where the node is made; `NORMAL` is 0.
- **Confidence**: High

## Observation: long edges differ slightly without any wrap
- **Context**: Fuzzing layouts just under INT_MAX points wide.
- **Finding**: In 1.7% of them a few control points of an edge differ from native. Every node is
  equal. The cause is not traced.
- **Impact**: Compare node lines first when a very wide layout differs.
- **Confidence**: Medium

## Observation: macOS `printf("%.5g")` keeps a zero on an exact tie
- **Context**: Comparing `-Tplain` output.
- **Finding**: `1441050` prints as `1.4410e+06`; `1441049` prints as `1.441e+06`.
- **Impact**: Not a port difference.
- **Confidence**: High

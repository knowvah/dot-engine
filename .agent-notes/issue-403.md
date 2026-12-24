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

## Observation: positions past INT_MAX still differ
- **Context**: `digraph{nodesep=20000000 a;b;c}` under dot.
- **Finding**: Each separation fits an `int`, but their sum does not. The port's x ranks go past
  INT_MAX; native's do not. Not traced; the network simplex keeps `ND_rank` in an `int` (`ns.c`).
- **Impact**: Listed on #403.
- **Confidence**: Medium

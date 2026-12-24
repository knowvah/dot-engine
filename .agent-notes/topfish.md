<!-- SPDX-License-Identifier: EPL-2.0 -->
# Topological fisheye (`src/topfish`): observations (2026-12-23)

## Observation: Delaunator drops points that are almost on one line
- **Context**: `src/topfish/triangulation.ts`, points `(0.1 i, 0.1 i * 0.7)`.
- **Finding**: Delaunator 5.1.0 leaves out most points of a set that is straight but for
  rounding: its first triangle has no area, and later points count as duplicates. It gives no
  error. It also takes points closer than 2^-52 (absolute) for one, so tiny coordinates need
  scaling first.
- **Impact**: resolved by #430: `src/layout/neato/triangulation.ts` inserts the points that the
  sweep leaves out, and tests duplicates by exact equality. Do not go back to the package.
- **Confidence**: High

## Observation: C's neighbour lists differ from run to run
- **Context**: `test/topfish/regenerate.mjs`.
- **Finding**: `gts_surface_foreach_edge` follows memory addresses, and `UG_graph` and `maxmatch`
  depend on the order of the lists. So a new `expected.json` can differ in every number and be
  as right as the old one. The tests replay the lists that belong to each answer.
- **Impact**: a large diff of `expected.json` after a regeneration is not a regression.
- **Confidence**: High

## Observation: GTS is not slow
- **Context**: the C program on all of `4elt.gv`, 15,606 points.
- **Finding**: compiling, one hierarchy and five views, with six triangulations, took 2.1 s
  together. The quadratic cost of `delaunayTri` is the port's own, not C's.
- **Impact**: do not quote the port's times as a reason to replace GTS in Graphviz.
- **Confidence**: High

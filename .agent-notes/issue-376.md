<!-- SPDX-License-Identifier: EPL-2.0 -->
# Issue #376: rank sets collapse before clusters

## Observation: which inputs no longer stop a layout
- **Context**: porting graphviz!5195 (`rank.c:collapse_sets`, two passes).
- **Finding**: corpus 1581, 2761, 2761_1 (`install_in_rank`) and 2825
  (`rebuild_vlists: lead is null`) lay out without an error, in the carried
  oracle and in the port. No known input makes `dot_mincross` or
  `dot_concentrate` fail any more, and none prints "already in a rankset".
- **Impact**: a test that needs a stopped layout uses `nodesep=100000000`:
  `create_aux_edges` reports `Edge length ... larger than maximum`,
  `dot_position` returns before `set_aspect`, `GD_bb` stays `0,0,0,0`
  (`plans/issue-376-rankset-before-clusters/harness/abort/`). The two other
  failures are set by hand in `src/layout/dot/pipeline-abort.test.ts`.
- **Confidence**: High

## Observation: native references for a stopped layout need 16.1.1
- **Context**: new references for `node-in-box-pad.test.ts`.
- **Finding**: `dot` 16.1.2 and later write nothing after a layout error (the
  render skip, #299). 16.1.1 is the last version whose command still renders.
- **Impact**: `harness/abort/regen.sh` runs `~/git/graphviz-16.1.1`.
- **Confidence**: High

## Observation: one set on both the first and last rank makes the port hang
- **Superseded**: fixed in #377 (`.agent-notes/issue-377.md`).
- **Context**: random graphs with clusters and rank sets, port against native.
- **Finding**: when a `min`/`source` set and a `max`/`sink` set share a node,
  `minmaxEdges2` makes a cycle and the render may not end. Native keeps the set
  on the first rank (graphviz!5211, #377, not ported yet). The base hangs on
  some of these graphs too, but the port of #376 makes two more hang where the
  base ended with a wrong layout:
  `plans/issue-376-rankset-before-clusters/harness/hang/head-only-1.gv` and
  `head-only-2.gv`; `both-1.gv` and `both-2.gv` hang on the base and the head.
  Checked again at the review: `-Kdot -Tplain`, stopped at 40 s; native exits 0
  on all four and warns that one node is on both the first and last rank.
  With #377's check added in a scratch copy, the four graphs end and equal
  native's `-Tplain`.
- **Use**: the four files are probes for #377.
- **Impact**: do not release #376 without #377. Lifted: #377 has landed.
- **Confidence**: High

## Observation: collapse_rankset does not update the merged set's kind
- **Superseded**: fixed in #377 (`.agent-notes/issue-377.md`).
- **Context**: the same random graphs.
- **Finding**: C ends `collapse_rankset` with
  `ND_ranktype(GD_minset(g)) = SOURCERANK` (or `GD_maxset`, `SINKRANK`), after
  the union with an earlier `min` (`max`) set. `rank.ts:collapseRankset` sets
  the kind on the subgraph's nodes only, so `{rank=min; a; e} {rank=source; b; a}`
  ranks as `min`. Adding the C lines in a scratch copy fixed 11 of the 24
  differing graphs that are not #377's.
- **Impact**: not part of #376; on the rank.c audit, #333.
- **Confidence**: High

## Observation: 13 random graphs still differ, not diagnosed
- **Context**: `harness/port-fuzz.mjs`, 900 graphs: the base differs from native
  on 95, the head on 70, and no graph that equalled native on the base is among
  them. 64 of the 70 give the same output on both, 6 differ from native in
  another way than on the base. 46 are #377's, 11 the one above. None of the
  900 hangs; the four graphs above came from other generated sets.
- **Finding**: the other 13 differ on the base too. Symptoms: an edge without a
  spline, a bb of `0 0`, a throw (`reading 'info'`), small spline differences.
  Many reuse one cluster name at two levels.
- **Impact**: probes for the dot audits (#333, #334).
- **Confidence**: Medium (symptoms seen, mechanisms not traced)

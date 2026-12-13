<!-- SPDX-License-Identifier: EPL-2.0 -->
# Issue #377: one set on both the first and the last rank

## Observation: the union order decides the name in the warning
- **Context**: porting graphviz!5211 (`rank.c:minmax_edges`).
- **Finding**: the warning prints `agnameof(GD_minset(g))`, the leader of the
  joined set. `ufUnion` keeps its first argument's leader (`ND_id` is always 0
  under dot, `.agent-notes/decomp-ufunion-id-faithfulness.md`), so the order of
  the unions in `collapse_rankset` decides the name: the set's own nodes first,
  then the join to `GD_minset` or `GD_maxset`. The port had them the other way
  round. With the check alone, one generated graph that equalled native on the
  base stopped doing so
  (`plans/issue-377-min-max-one-set/harness/probes/leader-clusterrank-global.gv`).
- **Impact**: a change to `rank.ts:collapseRankset` has to keep the C's order,
  although most layouts do not show a difference.
- **Confidence**: High

## Observation: the slack edges of minmaxEdges2 have an original edge, C's have none
- **Context**: moving `minmaxEdges2` to `rank-minmax.ts`.
- **Finding**: C calls `virtual_edge(n, GD_maxset(g), NULL)`; the port passes the
  node's first in- or out-edge, so the new edge copies that edge's count, ports
  and `seq` and sets its `to_virt`. A bundle that passes `null` gives the same
  `-Tplain` on all 900 graphs of `port-fuzz.mjs`.
- **Impact**: no known output effect; left as it is, named on #333.
- **Confidence**: Medium (fuzz only)

## Observation: a graph that prints the right warning and then loses an edge
- **Context**: the 14 graphs of `port-fuzz.mjs` that still differ from native.
- **Finding**: the only one of the 14 with a set on both ranks prints native's
  warning, then `Error: lost a c edge`, which native does not print. The base
  loses the same edge. The graph, rendered with `-Kdot -Tplain`:
  ```
  digraph G{{rank=sink;f;d}subgraph s3{{rank=max;a;e}{rank=same;d;e}c->a;}b;subgraph s3{c;e;}{rank=min;b;d}subgraph cluster_2{c->c;d;subgraph s3{subgraph cluster_4{f->e;a->c;a;}c->f;}}}
  ```
- **Impact**: a probe for #333; not diagnosed.
- **Confidence**: High (symptom), mechanism not traced

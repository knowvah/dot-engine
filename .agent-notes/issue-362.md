<!-- SPDX-License-Identifier: EPL-2.0 -->

# Notes: issue #362 (fdp derived-graph order by `ND_id`, graphviz 16.1.3)

## Observation: the port's derived `Node.id` stands in for C's `ND_id`
- **Context**: checking 16.1.3 `eb0eda57c`, which orders fdp's derived edges,
  port edges and `genPorts` fans by `ND_id` instead of node address.
- **Finding**: `deriveGraph` sets `ND_id(dn) = id++` in creation order
  (clusters, real nodes, ports; `lib/fdpgen/layout.c:402, 428, 488`). The
  port's `mkDeriveNode` (`src/layout/fdp/derive.ts`) sets
  `.id = dg.nodes.size`, which is the same counter only while derived names are
  distinct. C's `agnode(dg, name, 1)` reuses a node on a repeated name (keeping
  `ND_clust`) and reassigns its `ND_id`; the port builds a new node (#224).
- **Impact**: any change to `mkDeriveNode` must keep `.id` equal to the
  creation count; the repeated-name case is #224's, not a free fix.
- **Confidence**: High

## Observation: two sibling `cluster_a` subgraphs segfault native fdp
- **Context**: probing name collisions in `deriveGraph` for #362.
- **Finding**: `graph G { subgraph s1 { subgraph cluster_a { a; b; a -- b; } }
  subgraph s2 { subgraph cluster_a { c; d; c -- d; } } e -- a; e -- c; f -- d; }`
  makes the carried 16.1.3 `dot -Kfdp` exit 139 (`layout` → `agedge` →
  `installedge`) after `Two clusters named cluster_a - the second will be
  ignored`. The port throws `InternalError` `fdp getEdgeList: 1 edges vs deg 2`.
  Probe: `plans/issue-362-fdp-nd-id-order/harness/evidence/dupclust.gv`; on
  #332's checklist.
- **Impact**: exclude such inputs from oracle runs, or expect exit 139.
- **Confidence**: High

## Observation: `Node.id` and fdp's `info.id` differ after `processClusterEdges`
- **Context**: making the portName test tell C's `ND_id` (`info.id`) from the
  parse-time `Node.id` (review of #362).
- **Finding**: an edge whose endpoint names a cluster (`q -- cluster_b`) makes
  `processClusterEdges` delete the parsed `cluster_b` node (C
  `lib/common/utils.c:899`) before `fdpInitNodeEdge` numbers the nodes
  (`fdpinit.c:101`, `init.ts`). Later nodes keep their `Node.id` but get an
  `info.id` one lower (`zz` 2 vs 1). Without such an edge the two are equal.
- **Impact**: a test that must show which id a function reads needs this
  construct; reading `Node.id` where C reads `ND_id` passes every simple input.
- **Confidence**: High

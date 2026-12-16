// SPDX-License-Identifier: EPL-2.0

/**
 * The cluster-edge half of the json writers. C's attach_attrs ends by undoing
 * fdp's cluster edges, and both json formats run it before they write, so the
 * proxy nodes `__<i>:<cluster>` never print. The port's writers otherwise read
 * the proxies as they print and undo at the next layout (`layout-reset.ts`);
 * json prints from the graph itself, so it takes the undo at C's point, through
 * the same helper. json0 attaches before it writes on every graph: it prints
 * what the write-back stored (`bb`, an edge's `pos`) and has nothing else to
 * take them from. json, on a graph with no cluster edges, defers its held
 * write-back until after the write: its xdot draw lookup overlays the same
 * values, so nothing there can differ.
 *
 * Also the json cluster map: write_graph's top pass numbers the subgraphs and
 * maps each cluster's name to its gid (label_subgs, insert), which is where a
 * cluster node's gid comes from (lookup) and where a repeated cluster name is
 * warned about.
 *
 * @see plugin/core/gvrender_core_json.c:json_begin_graph
 * @see plugin/core/gvrender_core_json.c:write_graph
 * @see lib/common/output.c:403 (if (HAS_CLUST_EDGE(g)) undoClusterEdges(g))
 */

import { agNameOf } from '../model/cgraph-ops.js';
import { agwarningf } from '../common/agerr.js';
import { undoRenderedClusterEdges } from '../gvc/layout-reset.js';
import { nodesInSeq } from '../layout/dot/decomp.js';
import { isACluster } from '../layout/dot/rank.js';
import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';

/**
 * With cluster edges on `g`: runs `attach` (attach_attrs' write-back) and the
 * undo now, and returns a no-op. Otherwise returns `attach` uncalled: json runs
 * it after the write (its draw lookup overlays the values), and json0 runs it
 * at once, before the write.
 * @see lib/common/output.c:416 attach_attrs
 */
export function attachBeforeWriteWithClusterEdges(g: Graph, attach: () => void): () => void {
  if (!g.info?.n_cluster_edges) return attach;
  attach();
  undoRenderedClusterEdges(g);
  return () => undefined;
}

/**
 * json's agfstnode/agnxtnode walks (write_graph's ND_gid and ED_gid numbering,
 * write_nodes) go in AGSEQ order; json.ts takes the walk from here with its
 * other node helpers.
 * @see plugin/core/gvrender_core_json.c:write_graph
 */
export { nodesInSeq };

/**
 * The nodes json writes, in agfstnode/agnxtnode (AGSEQ) order: a subgraph's
 * node map is in the order the subgraph first named its nodes, not sequence
 * order. C's write_nodes skips every IS_CLUST_NODE, the stand-in node `mapN`
 * makes for a cluster an edge points at.
 * @see plugin/core/gvrender_core_json.c:write_nodes
 * @see plugin/core/gvrender_core_json.c:571 (if (IS_CLUST_NODE(n)) continue)
 */
export function jsonNodes(g: Graph): Node[] {
  return nodesInSeq(g).filter((n) => !n.info.clustnode);
}

/**
 * The gid mapped to cluster `name`, or -1 when there is none.
 * @see plugin/core/gvrender_core_json.c:lookup
 */
export function lookupCluster(map: ReadonlyMap<string, number>, name: string): number {
  return map.get(name) ?? -1;
}

/**
 * Maps cluster `name` to gid `v`. The first entry of a name is kept; a later
 * one with another value is warned about and dropped.
 * @see plugin/core/gvrender_core_json.c:insert
 */
export function insertCluster(map: Map<string, number>, name: string, v: number): void {
  const ip = map.get(name);
  if (ip !== undefined) {
    if (ip !== v) agwarningf(`Duplicate cluster name "${name}"`);
    return;
  }
  map.set(name, v);
}

/**
 * Numbers `g`'s subgraphs in DFS preorder from `lbl` (C's `GD_gid(g) = lbl++`;
 * here a subgraph's gid is its index in `out`) and maps each cluster's name to
 * its gid. Returns the next label: the subgraph count when called on the root
 * with 0.
 * @see plugin/core/gvrender_core_json.c:label_subgs
 */
export function labelSubgs(g: Graph, lbl: number, map: Map<string, number>, out: Graph[]): number {
  if (g !== g.root) {
    const gid = lbl++;
    out.push(g);
    if (isACluster(g)) insertCluster(map, agNameOf(g), gid);
  }
  for (const [, sg] of g.subgraphs) lbl = labelSubgs(sg, lbl, map, out);
  return lbl;
}

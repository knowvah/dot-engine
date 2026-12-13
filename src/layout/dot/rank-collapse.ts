// SPDX-License-Identifier: EPL-2.0
/**
 * Collapse rank sets and clusters, in two passes. A file of its own because
 * `rank.ts`, which has the functions it calls, is over the file size limit.
 * @see lib/dotgen/rank.c:collapse_sets
 */
import type { Graph } from '../../model/graph.js';
// Code review: rank.ts imports this file back. The cycle is safe because both
// sides use the imports at call time only. Revisit if either file reads one
// while it loads.
import { CLUSTER, LOCAL, clType, collapseCluster, collapseRankset, rankSetClass } from './rank.js';

/**
 * Execute union commands for "same rank" subgraphs (`clusters` false) or
 * clusters (`clusters` true).
 * @see lib/dotgen/rank.c:collapse_sets_
 */
function collapseSetsPass(rg: Graph, g: Graph, clusters: boolean): void {
  for (const subg of g.subgraphs.values()) {
    const c = rankSetClass(subg);
    if (c !== 0) {
      const isLocalCluster = c === CLUSTER && clType === LOCAL;
      if (isLocalCluster && clusters) collapseCluster(rg, subg);
      else if (!isLocalCluster && !clusters) collapseRankset(rg, subg, c);
    } else {
      collapseSetsPass(rg, subg, clusters);
    }
  }
}

/**
 * Execute union commands for "same rank" subgraphs and clusters.
 *
 * The rank sets go first, so that `nodeInduce` drops a node in both a rank set
 * and a cluster from the cluster before the cluster is ranked, whatever order
 * the input declares them in. Collapsing such a node into its cluster first,
 * and then into the rank set, would union the cluster with the rank set before
 * the node is dropped from the cluster.
 * @see lib/dotgen/rank.c:collapse_sets
 */
export function collapseSets(rg: Graph, g: Graph): void {
  collapseSetsPass(rg, g, false);
  collapseSetsPass(rg, g, true);
}

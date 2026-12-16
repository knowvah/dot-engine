// SPDX-License-Identifier: EPL-2.0

/**
 * The flat cluster-name map dot's compound edges and fdp's cluster edges look
 * cluster endpoints up in. cgraph keeps subgraph names per parent, so two
 * clusters in the tree can share a name; C keeps the first and warns.
 *
 * @see lib/common/utils.c:fillMap, mkClustMap (1498-1525)
 * @see lib/common/utils.c:is_a_cluster (645-648)
 * @see lib/cgraph/id.c:agnameof
 */

import type { Graph } from '../model/graph.js';
import { hasStaticName, agNameOf } from '../model/cgraph-ops.js';
import { agwarningf } from './agerr.js';
import { mapbool } from './map-bool.js';

/**
 * fillMap's state across the recursion. `anonKeyed` stands for C's key alias:
 * agnameof returns one static buffer for every anonymous graph, and fillMap
 * stores that pointer as the key, so once an anonymous cluster is in the map,
 * every later anonymous cluster's dtmatch finds it. A parsed `"%x"` is anonymous
 * too, since endgraph dropped its name; the `"%x"` of a built graph keeps it.
 * @see lib/cgraph/id.c:agnameof (static buf)
 */
interface ClustMapState { map: Map<string, Graph>; anonKeyed: boolean }

/**
 * Map every cluster's name to its subgraph, preorder over the cluster tree
 * (info.clust, 0-based here for C's GD_clust[1..n]). A second cluster with a
 * name already in the map is ignored, with a warning.
 * @see lib/common/utils.c:fillMap
 */
function fillMap(g: Graph, st: ClustMapState): void {
  const n = g.info.n_cluster ?? 0;
  for (let c = 0; c < n; c++) {
    const cl = g.info.clust![c]!;
    const s = agNameOf(cl);
    const anon = hasStaticName(cl);
    if (st.map.has(s) || (anon && st.anonKeyed)) {
      agwarningf(`Two clusters named ${s} - the second will be ignored`);
    } else {
      st.map.set(s, cl);
      if (anon) st.anonKeyed = true;
    }
    fillMap(cl, st);
  }
}

/**
 * Build the name-to-cluster map for g's cluster tree. Assumes g's cluster
 * tree (info.n_cluster, info.clust) is already built.
 * @see lib/common/utils.c:mkClustMap
 */
export function mkClustMap(g: Graph): Map<string, Graph> {
  const st: ClustMapState = { map: new Map<string, Graph>(), anonKeyed: false };
  fillMap(g, st);
  return st.map;
}

/**
 * Whether g is drawn as a cluster: the root, a name starting with `cluster`
 * in any case (strncasecmp, 7 chars), or a true `cluster` attribute.
 * @see lib/common/utils.c:is_a_cluster
 */
export function isACluster(g: Graph): boolean {
  if (g === g.root) return true;
  if (agNameOf(g).toLowerCase().startsWith('cluster')) return true;
  return mapbool(g.attrs.get('cluster'));
}

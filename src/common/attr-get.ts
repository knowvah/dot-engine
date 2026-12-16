// SPDX-License-Identifier: EPL-2.0

/**
 * Attribute reads with cgraph's `agxget` semantics: an object's own value,
 * else the declared default it was created under. A leaf module (model types
 * only) so label and shape code can share it without an import cycle.
 *
 * @see lib/cgraph/attr.c:agxget
 */

import type { Node } from '../model/node.js';
import type { Graph } from '../model/graph.js';
import { textOf } from './html-string.js';

/**
 * Read a node attribute: the node's own value, else the node-attribute defaults
 * (`node [...]`) captured from the node's declaring scope up to root *at the
 * time the node was created*. The snapshot makes a `node [...]` declared after
 * the node — at any scope — correctly not apply, and lets a cluster-scoped
 * default reach nodes declared in that cluster, as the oracle does.
 *
 * Programmatically created nodes have no snapshot; they fall back to the live
 * defaults of the passed graph `g` and root.
 * @see lib/cgraph/attr.c:agxget; src/parser/builder.ts:effectiveNodeDefaults
 */
export function nodeAttr(n: Node, g: Graph, key: string): string | undefined {
  const v = nodeAttrRaw(n, g, key);
  return v === undefined ? undefined : textOf(v);
}

/**
 * Read a graph attribute with subgraph→root inheritance, mirroring C's
 * agxget (late_nnstring(sg, agfindgraphattr(sg, key), ...) in do_graph_label):
 * a cluster inherits `fontname`/`fontsize`/`fontcolor` set on an ancestor
 * (e.g. root `graph[fontname=Arial]`) when it sets none of its own.
 * @see lib/common/input.c:do_graph_label
 */
export function graphAttrInherited(sg: Graph, key: string): string | undefined {
  const v = graphAttrInheritedRaw(sg, key);
  return v === undefined ? undefined : textOf(v);
}

/**
 * {@link nodeAttr} with the html mark kept: the string C asks `aghtmlstr` of
 * (common_init_node's label and xlabel, write_plain's label). The one lookup
 * chain: `nodeAttr` is its text.
 * @see lib/cgraph/refstr.c:aghtmlstr ; lib/common/utils.c:common_init_node
 */
export function nodeAttrRaw(n: Node, g: Graph, key: string): string | undefined {
  const own = n.attrs.getRaw(key);
  if (own !== undefined) return own;
  if (n.nodeDefaultsSnapshot !== undefined) return n.nodeDefaultsSnapshot.getRaw(key);
  return g.nodeDefaults.getRaw(key)
    ?? (g !== g.root ? g.root.nodeDefaults.getRaw(key) : undefined);
}

/**
 * {@link graphAttrInherited} with the html mark kept: do_graph_label's label.
 * The one lookup chain: `graphAttrInherited` is its text.
 * @see lib/common/input.c:do_graph_label (aghtmlstr)
 */
export function graphAttrInheritedRaw(sg: Graph, key: string): string | undefined {
  // Own value wins, and holds the values agmakeattrs copied (seeded into
  // `attrs` by the parser after a subgraph's body, by agsubg at once);
  // otherwise the ancestor defaults the parser SNAPSHOTTED when this subgraph
  // opened (not a live parent walk) — so an ancestor attribute set later in
  // statement order does not retroactively apply (2184).
  // @see lib/cgraph/subg.c:agsubg
  // @see lib/cgraph/attr.c:agmakeattrs
  return sg.attrs.getRaw(key) ?? sg.graphDefaultsSnapshot?.getRaw(key);
}

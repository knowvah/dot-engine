// SPDX-License-Identifier: EPL-2.0

/**
 * Pairs each subgraph of a graph with the one read back from its own xdot text.
 *
 * C's json writer has no second graph: it reads the attributes the inner xdot
 * render stored on the graph itself. The port re-parses that render's text, so
 * it has to find each subgraph again.
 *
 * @see plugin/core/gvrender_core_json.c:json_begin_graph
 */

import type { Graph } from '../model/graph.js';
import { isAnonymous } from '../model/cgraph-ops.js';

/**
 * Call `visit` with every subgraph below `g` that the text of `g` holds, and
 * its counterpart below `xg`.
 *
 * The walk is parallel, because two clusters may share a name at different
 * depths. A nameless block has no name in the text: the parser numbers it by
 * its place there, so blocks pair up in order. One that agwrite left out
 * (`omitted`) has no counterpart, and its subgraphs stand in its parent's body.
 * @see lib/cgraph/write.c:write_subgs, irrelevant_subgraph
 */
export function pairWrittenSubgraphs(
  g: Graph, xg: Graph, omitted: ReadonlySet<Graph>, visit: (sub: Graph, written: Graph) => void,
): void {
  const blocks = [...xg.subgraphs.values()].filter(isAnonymous).values();
  const counterpart = (name: string, sub: Graph): Graph | undefined => {
    if (omitted.has(sub)) return undefined;
    // Code review: an exhausted block iterator reads as "omitted" and leftover blocks are not checked,
    // so a wrong omitted set would pair blocks silently. Revisit if irrelevantSubgraph or the parser's
    // numbering of nameless blocks changes.
    return isAnonymous(sub) ? blocks.next().value : xg.subgraphs.get(name);
  };
  const walk = (parent: Graph): void => {
    for (const [name, sub] of parent.subgraphs) {
      const written = counterpart(name, sub);
      if (written === undefined) {
        walk(sub);
        continue;
      }
      visit(sub, written);
      pairWrittenSubgraphs(sub, written, omitted, visit);
    }
  };
  walk(g);
}

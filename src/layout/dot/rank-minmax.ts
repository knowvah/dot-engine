// SPDX-License-Identifier: EPL-2.0
/**
 * Keep the `min`/`source` set on the first rank and the `max`/`sink` set on the
 * last. A file of its own because `rank.ts`, which calls it, has no room for it
 * under the file size limit.
 * @see lib/dotgen/rank.c:minmax_edges
 * @see lib/dotgen/rank.c:minmax_edges2
 */
import { agNameOf } from '../../model/cgraph-ops.js';
import type { Node } from '../../model/node.js';
import type { Edge } from '../../model/edge.js';
import type { Graph } from '../../model/graph.js';
import { agwarningf } from '../../common/agerr.js';
import { nodesInSeq, ufFind } from './decomp.js';
import { reverseEdge, virtualEdge } from './fastgr.js';
import { SINKRANK, SOURCERANK } from './rank-kinds.js';

/**
 * Reverse the out-edges (`isOut`) or the in-edges of set leader `n`. Returns
 * the length the set asks for: 1 for a sink (`isOut`) or a source set, else 0.
 * @see lib/dotgen/rank.c:minmax_edges
 */
export function minmaxEdgesReverse(n: Node, isOut: boolean): number {
  const rt = n.info.ranktype ?? 0;
  const flag = isOut ? rt === SINKRANK : rt === SOURCERANK;
  const list = isOut ? n.info.out : n.info.in;
  if (list) {
    while (list.size > 0) reverseEdge(list.list[0]);
  }
  return flag ? 1 : 0;
}

/**
 * To ensure that min and max rank nodes always have the intended rank
 * assignment, reverse any incompatible edges. Returns [slenX, slenY].
 * @see lib/dotgen/rank.c:minmax_edges
 */
export function minmaxEdges(g: Graph): [number, number] {
  if (!g.info.maxset && !g.info.minset) return [0, 0];
  if (g.info.minset) g.info.minset = ufFind(g.info.minset);
  if (g.info.maxset) g.info.maxset = ufFind(g.info.maxset);
  // If the sets share a node or are joined by a `rank=same`, they have been
  // merged into one, which cannot be on both the first and last rank. Keep it
  // on the first. Otherwise `minmaxEdges2` would add edges both from and to it,
  // creating a cycle.
  if (g.info.minset && g.info.minset === g.info.maxset) {
    agwarningf(
      `${agNameOf(g.info.minset)} is constrained to both the first and last rank, using the first`,
    );
    g.info.maxset = undefined;
  }
  const slenY = g.info.maxset ? minmaxEdgesReverse(g.info.maxset, true) : 0;
  const slenX = g.info.minset ? minmaxEdgesReverse(g.info.minset, false) : 0;
  return [slenX, slenY];
}

// Deviation from C: the two branches of minmaxEdges2 pass one of `n`'s edges to
// virtualEdge as the original, where C passes NULL (no known effect on output;
// on the rank.c audit, #333). A node without edges has none, and gets C's edge.
// Helpers for minmaxEdges2: each extracts one ?. or ?? from the hot path.
// @see lib/dotgen/rank.c:minmax_edges2
export function nOutEdge0(n: Node): Edge | undefined { return n.info.out?.list[0]; }
export function nInEdge0(n: Node): Edge | undefined { return n.info.in?.list[0]; }

/** The `GD_maxset` branch. @see lib/dotgen/rank.c:minmax_edges2 */
export function mmEdges2CheckMax(g: Graph, n: Node, slen1: number): boolean {
  const out = n.info.out;
  if ((!out || out.size === 0) && g.info.maxset && n !== g.info.maxset) {
    const ref = nOutEdge0(n) ?? nInEdge0(n)!;
    const e = virtualEdge(n, g.info.maxset, ref);
    e.info.minlen = slen1; e.info.weight = 0; return true;
  }
  return false;
}

/** The `GD_minset` branch. @see lib/dotgen/rank.c:minmax_edges2 */
export function mmEdges2CheckMin(g: Graph, n: Node, slen0: number): boolean {
  const inp = n.info.in;
  if ((!inp || inp.size === 0) && g.info.minset && n !== g.info.minset) {
    const ref = nInEdge0(n) ?? nOutEdge0(n)!;
    const e = virtualEdge(g.info.minset, n, ref);
    e.info.minlen = slen0; e.info.weight = 0; return true;
  }
  return false;
}

/** @see lib/dotgen/rank.c:minmax_edges2 */
export function minmaxEdges2(g: Graph, slen: [number, number]): boolean {
  if (!g.info.maxset && !g.info.minset) return false;
  let added = false;
  for (const n of nodesInSeq(g)) {
    if (n !== ufFind(n)) continue;
    if (mmEdges2CheckMax(g, n, slen[1])) added = true;
    if (mmEdges2CheckMin(g, n, slen[0])) added = true;
  }
  return added;
}

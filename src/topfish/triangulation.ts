// SPDX-License-Identifier: EPL-2.0

/**
 * The Delaunay triangulation as neighbour lists, each sorted by index: the order of C's
 * follows memory addresses.
 * @see lib/neatogen/delaunay.c:delaunay_triangulation
 */

import { NONE, triNext } from '../layout/neato/triangles.js';
import { triangulate } from '../layout/neato/triangulation.js';
import { append, emptyLists, type Lists } from './lists.js';

/** Turns `n` points into the neighbour lists of a triangulation. */
export type Triangulate = (x: Float64Array, y: Float64Array) => Lists;

/**
 * Joins the points of a line from end to end, also those at one place. C's
 * `delaunay_tri` does this too, but `UG_graph` does not and gets no edges.
 * @see lib/neatogen/delaunay.c:delaunay_tri
 */
function chain(x: Float64Array, y: Float64Array): number[] {
  const order = Array.from(x.keys()).sort((a, b) => x[a]! - x[b]! || y[a]! - y[b]! || a - b);
  return order.slice(1).flatMap((point, i) => [order[i]!, point]);
}

/** Pairs of ends of the triangulation's edges; none if the points are on one line. */
function triangulationEdges(x: Float64Array, y: Float64Array): number[] {
  const t = triangulate({ x, y });
  const pairs: number[] = [];
  for (let e = 0; e < t.count; e++) {
    const twin = t.twins[e]!;
    if (twin !== NONE && twin < e) continue; // the other triangle's side gives this edge
    pairs.push(t.corners[e]!, t.corners[triNext(e)]!);
  }
  return pairs;
}

/** Lists of the edges in `pairs`, each sorted by index. */
function sortedLists(n: number, pairs: readonly number[]): Lists {
  const degree = new Int32Array(n);
  for (const end of pairs) degree[end]!++;
  const unsorted = emptyLists(degree);
  for (let e = 0; e < pairs.length; e += 2) {
    append(unsorted, pairs[e]!, pairs[e + 1]!);
    append(unsorted, pairs[e + 1]!, pairs[e]!);
  }
  const sorted = emptyLists(degree);
  for (let i = 0; i < n; i++) {
    const end = unsorted.start[i]! + unsorted.nedges[i]!;
    for (let at = unsorted.start[i]! + 1; at < end; at++) append(sorted, unsorted.edges[at]!, i);
  }
  return sorted;
}

/** The triangulation alone: no edges if all points are on one line, as `UG_graph` gets them. */
export const triangulatedLists: Triangulate = (x, y) => sortedLists(x.length, triangulationEdges(x, y));

/**
 * Of points at one place only the first gets edges, as in C, unless all points are on
 * one line. @see lib/neatogen/delaunay.c:tri
 */
export const delaunayTriangulation: Triangulate = (x, y) => {
  const pairs = triangulationEdges(x, y);
  return sortedLists(x.length, pairs.length > 0 ? pairs : chain(x, y));
};

// SPDX-License-Identifier: EPL-2.0

/**
 * The Delaunay triangulation as neighbour lists.
 * @see lib/neatogen/delaunay.c:delaunay_triangulation
 */

import { delaunayTri } from '../layout/neato/delaunay.js';
import { append, emptyLists, type Lists } from './lists.js';

/** Turns `n` points into the neighbour lists of a triangulation. */
export type Triangulate = (x: Float64Array, y: Float64Array) => Lists;

/**
 * A graph of the edges of the Delaunay triangulation of at least two points. Points on
 * one line are joined in a chain. Each edge of `delaunayTri`, in its order, puts either
 * end in the other's list.
 * @see lib/neatogen/delaunay.c:delaunay_triangulation
 */
export const delaunayTriangulation: Triangulate = (x, y) => {
  const n = x.length;
  const ends = delaunayTri(x, y, n);
  const degree = new Int32Array(n);
  for (const end of ends) degree[end]!++;
  const graph = emptyLists(degree);
  for (let e = 0; e < ends.length; e += 2) {
    append(graph, ends[e]!, ends[e + 1]!);
    append(graph, ends[e + 1]!, ends[e]!);
  }
  return graph;
};

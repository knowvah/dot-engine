// SPDX-License-Identifier: EPL-2.0

import { fma } from '../common/fma.js';
import { append, emptyLists, type Lists } from './lists.js';
import type { Triangulate } from './triangulation.js';

/** Squared distance; clang fuses the first square into the sum. */
function squaredDistance(x: Float64Array, y: Float64Array, a: number, b: number): number {
  const dx = x[a]! - x[b]!;
  const dy = y[a]! - y[b]!;
  return fma(dx, dx, dy * dy);
}

/** Puts the last neighbour in the place of `at`. */
function removeAt({ start, nedges, edges }: Lists, node: number, at: number): void {
  edges[at] = edges[start[node]! + --nedges[node]!]!;
}

/** @see lib/neatogen/delaunay.c:remove_edge */
function removeEdge(graph: Lists, source: number, dest: number): void {
  const first = graph.start[source]!;
  for (let at = first + 1; at < first + graph.nedges[source]!; at++) {
    if (graph.edges[at] === dest) {
      removeAt(graph, source, at);
      break;
    }
  }
}

/** Whether a neighbour of `i` is closer to both `i` and `j` than they are to each other. */
function isBlocked(graph: Lists, x: Float64Array, y: Float64Array, i: number, j: number): boolean {
  const distance = squaredDistance(x, y, j, i);
  const first = graph.start[i]!;
  for (let at = first + 1; at < first + graph.nedges[i]!; at++) {
    const k = graph.edges[at]!;
    if (squaredDistance(x, y, k, i) < distance && squaredDistance(x, y, k, j) < distance) return true;
  }
  return false;
}

/**
 * The mutual neighbourhood graph: the triangulation without every edge that has a
 * node closer to both its ends. Edges go while the lists are walked, so the order of
 * the neighbours matters.
 * @see lib/neatogen/delaunay.c:UG_graph
 */
export function ugGraph(x: Float64Array, y: Float64Array, triangulate: Triangulate): Lists {
  const n = x.length;
  if (n <= 2) {
    const small = emptyLists(new Int32Array(n).fill(n - 1));
    if (n === 2) {
      append(small, 0, 1);
      append(small, 1, 0);
    }
    return small;
  }
  const graph = triangulate(x, y);
  for (let i = 0; i < n; i++) {
    const first = graph.start[i]!;
    for (let at = first + 1; at < first + graph.nedges[i]!;) {
      const j = graph.edges[at]!;
      if (isBlocked(graph, x, y, i, j)) {
        removeAt(graph, i, at);
        removeEdge(graph, j, i);
      } else {
        at++;
      }
    }
  }
  return graph;
}

// SPDX-License-Identifier: EPL-2.0

/**
 * Neighbour lists of all nodes in shared arrays, laid out as C lays out an array of
 * `v_data`: node `i` has `nedges[i]` entries from `start[i]`, the first of them `i`
 * itself. `nedges` can shrink, so the next list need not start where one ends.
 * @see lib/neatogen/sparsegraph.h:v_data
 */
export interface Lists {
  readonly n: number;
  readonly start: Int32Array;
  readonly nedges: Int32Array;
  readonly edges: Int32Array;
}

/** @see lib/neatogen/sparsegraph.h:v_data (with `ewgts`) */
export interface WeightedLists extends Lists {
  readonly ewgts: Float32Array;
}

/** @see lib/topfish/hierarchy.h:ex_vtx_data */
export interface GeomLists extends Lists {
  /** Original nodes contained in each node. */
  readonly size: Int32Array;
  readonly x: Float32Array;
  readonly y: Float32Array;
}

/** Lists with room for `degree[i]` neighbours of each node, holding only the node itself. */
export function emptyLists(degree: ArrayLike<number>): Lists {
  const n = degree.length;
  const start = new Int32Array(n);
  let total = 0;
  for (let i = 0; i < n; i++) {
    start[i] = total;
    total += 1 + degree[i]!;
  }
  const edges = new Int32Array(total);
  for (let i = 0; i < n; i++) edges[start[i]!] = i;
  return { n, start, nedges: new Int32Array(n).fill(1), edges };
}

/** Puts `to` at the end of `from`'s list, and returns the place it got. */
export function append(lists: Lists, from: number, to: number): number {
  const at = lists.start[from]! + lists.nedges[from]!++;
  lists.edges[at] = to;
  return at;
}

/**
 * The graph as Smyrna reads it: a node's edges out, then its edges in, each in the
 * order of `edges`, all of weight 1. A repeated edge is there each time.
 * `edges` holds tail and head indexes in turn, without self-loops.
 * @see cmd/smyrna/topfisheyeview.c:makeGraph
 */
export function makeGraph(n: number, edges: Uint32Array): WeightedLists {
  const degree = new Int32Array(n);
  for (const end of edges) degree[end]!++;
  const lists = emptyLists(degree);
  for (let e = 0; e < edges.length; e += 2) append(lists, edges[e]!, edges[e + 1]!);
  for (let e = 0; e < edges.length; e += 2) append(lists, edges[e + 1]!, edges[e]!);
  const ewgts = new Float32Array(lists.edges.length).fill(1);
  for (let i = 0; i < n; i++) ewgts[lists.start[i]!] = 1 - lists.nedges[i]!;
  return { ...lists, ewgts };
}

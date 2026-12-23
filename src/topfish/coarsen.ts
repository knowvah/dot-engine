// SPDX-License-Identifier: EPL-2.0

/** Makes one level of the hierarchy from the level below it. */

import { fma } from '../common/fma.js';
import type { GeomLists, Lists, WeightedLists } from './lists.js';
import { maxmatch } from './maxmatch.js';
import type { Random } from './random.js';

const { fround } = Math;

/** One level: the graph, and the wider graph that also joins nodes close in the layout. */
export interface Level {
  graph: WeightedLists;
  geom: GeomLists;
}

/** How a level's nodes and those of the level above it belong together. */
export interface Mapping {
  /** For each node its node on the level above. */
  v2cv: Int32Array;
  /** For each node above, its one or two nodes here; -1 for no second one. */
  cv2v: Int32Array;
}

/** @see lib/topfish/hierarchy.c:makev2cv */
function makev2cv(mflag: Int32Array, nmerged: number): Mapping {
  const n = mflag.length;
  const v2cv = new Int32Array(n);
  const cv2v = new Int32Array(2 * (n - nmerged));
  let j = 0;
  for (let i = 0; i < n; i++) {
    const partner = mflag[i]!;
    if (partner >= 0 && partner < i) continue; // came with its partner
    v2cv[i] = j;
    if (partner >= 0) v2cv[partner] = j;
    cv2v[2 * j] = i;
    cv2v[2 * j + 1] = partner;
    j++;
  }
  return { v2cv, cv2v };
}

/**
 * Collects the lists of a coarser graph, node by node. Edges that end at one node become
 * one, in the place of the first of them.
 */
class CoarseLists {
  readonly start: Int32Array;
  readonly nedges: Int32Array;
  readonly edges: Int32Array;
  /** Place of each neighbour in the current list, 0 if it is not there. */
  private readonly index: Int32Array;
  private used = 0;

  constructor(readonly n: number, private readonly fine: Lists, private readonly v2cv: Int32Array) {
    this.start = new Int32Array(n);
    this.nedges = new Int32Array(n);
    this.edges = new Int32Array(fine.edges.length);
    this.index = new Int32Array(n);
  }

  begin(cv: number): void {
    this.start[cv] = this.used;
    this.edges[this.used++] = cv;
    this.nedges[cv] = 1;
  }

  /** Adds the edges of `v`; `seen` gets the place of each edge here, or -1 inside `cv`, and there. */
  addFrom(cv: number, v: number, seen?: (at: number, fineAt: number, isNew: boolean) => void): void {
    const { start, nedges, edges } = this.fine;
    for (let fineAt = start[v]! + 1, end = start[v]! + nedges[v]!; fineAt < end; fineAt++) {
      const neighbor = this.v2cv[edges[fineAt]!]!;
      if (neighbor === cv) {
        seen?.(-1, fineAt, false);
        continue;
      }
      const isNew = this.index[neighbor] === 0;
      if (isNew) {
        this.index[neighbor] = this.nedges[cv]!++;
        this.edges[this.used++] = neighbor;
      }
      seen?.(this.start[cv]! + this.index[neighbor]!, fineAt, isNew);
    }
  }

  end(cv: number): void {
    for (let at = this.start[cv]! + 1; at < this.used; at++) this.index[this.edges[at]!] = 0;
  }

  finish(): Lists {
    return { n: this.n, start: this.start, nedges: this.nedges, edges: this.edges.slice(0, this.used) };
  }
}

/**
 * C has a second half for a graph without weights, which `makeGraph` never makes.
 * @see lib/topfish/hierarchy.c:make_coarse_graph
 */
function makeCoarseGraph(graph: WeightedLists, { v2cv, cv2v }: Mapping): WeightedLists {
  const n = cv2v.length / 2;
  const lists = new CoarseLists(n, graph, v2cv);
  const ewgts = new Float32Array(graph.edges.length);
  let intraWeight = 0;
  const add = (at: number, fineAt: number, isNew: boolean): void => {
    const weight = graph.ewgts[fineAt]!;
    if (at !== -1) ewgts[at] = isNew ? weight : ewgts[at]! + weight;
  };
  const addFirst = (at: number, fineAt: number, isNew: boolean): void => {
    if (at === -1) intraWeight = fround(2 * graph.ewgts[fineAt]!); // both directions; not a sum in C either
    add(at, fineAt, isNew);
  };
  for (let cv = 0; cv < n; cv++) {
    intraWeight = 0;
    lists.begin(cv);
    const [v, u] = [cv2v[2 * cv]!, cv2v[2 * cv + 1]!];
    lists.addFrom(cv, v, addFirst);
    const self = lists.start[cv]!;
    ewgts[self] = graph.ewgts[graph.start[v]!]!;
    if (u !== -1) {
      lists.addFrom(cv, u, add);
      ewgts[self] = ewgts[self]! + fround(graph.ewgts[graph.start[u]!]! + intraWeight);
    }
    lists.end(cv);
  }
  const coarse = lists.finish();
  return { ...coarse, ewgts: ewgts.slice(0, coarse.edges.length) };
}

/** Average of `a` and `b` by size, in C's `float`s; clang fuses the first product. */
function weightedAverage(sizeA: number, a: number, sizeB: number, b: number): number {
  return fround(fround(fma(fround(sizeA), a, fround(fround(sizeB) * b))) / fround(sizeA + sizeB));
}

/** @see lib/topfish/hierarchy.c:make_coarse_ex_graph */
function makeCoarseExGraph(geom: GeomLists, { v2cv, cv2v }: Mapping): GeomLists {
  const n = cv2v.length / 2;
  const lists = new CoarseLists(n, geom, v2cv);
  const size = new Int32Array(n);
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  for (let cv = 0; cv < n; cv++) {
    lists.begin(cv);
    const [v, u] = [cv2v[2 * cv]!, cv2v[2 * cv + 1]!];
    lists.addFrom(cv, v);
    [size[cv], x[cv], y[cv]] = [geom.size[v]!, geom.x[v]!, geom.y[v]!];
    if (u !== -1) {
      lists.addFrom(cv, u);
      x[cv] = weightedAverage(size[cv]!, x[cv]!, geom.size[u]!, geom.x[u]!);
      y[cv] = weightedAverage(size[cv]!, y[cv]!, geom.size[u]!, geom.y[u]!);
      size[cv]! += geom.size[u]!;
    }
    lists.end(cv);
  }
  return { ...lists.finish(), size, x, y };
}

/**
 * Merges pairs of nodes, which about halves the graph, or returns null if no two nodes
 * may be merged.
 * @see lib/topfish/hierarchy.c:coarsen_match
 */
export function coarsenMatch({ graph, geom }: Level, dist2Limit: boolean, random: Random): (Level & Mapping) | null {
  const { mflag, nmerged } = maxmatch(graph, geom, dist2Limit, random);
  if (nmerged === 0) return null;
  const mapping = makev2cv(mflag, nmerged);
  return { graph: makeCoarseGraph(graph, mapping), geom: makeCoarseExGraph(geom, mapping), ...mapping };
}

/**
 * The union of the edges of `near` and `graph`, with the nodes' coordinates.
 * @see lib/topfish/hierarchy.c:init_ex_graph
 */
export function initExGraph(near: Lists, graph: Lists, x: Float64Array, y: Float64Array): GeomLists {
  const { n } = graph;
  const start = new Int32Array(n);
  const nedges = new Int32Array(n);
  const edges = new Int32Array(near.edges.length + graph.edges.length);
  let used = 0;
  for (let i = 0; i < n; i++) {
    const first = used;
    start[i] = first;
    for (let at = near.start[i]!, end = at + near.nedges[i]!; at < end; at++) edges[used++] = near.edges[at]!;
    const known = edges.subarray(first + 1, used);
    for (let at = graph.start[i]! + 1, end = graph.start[i]! + graph.nedges[i]!; at < end; at++) {
      if (!known.includes(graph.edges[at]!)) edges[used++] = graph.edges[at]!;
    }
    nedges[i] = used - first;
  }
  return {
    n, start, nedges, edges: edges.slice(0, used),
    size: new Int32Array(n).fill(1), x: Float32Array.from(x), y: Float32Array.from(y),
  };
}

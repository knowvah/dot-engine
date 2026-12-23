// SPDX-License-Identifier: EPL-2.0

/** Chooses the pairs of nodes that one level of the hierarchy merges. */

import { libmHypot } from '../common/libm-hypot.js';
import type { GeomLists, Lists, WeightedLists } from './lists.js';
import type { Random } from './random.js';
import { sortPlace } from './sort-place.js';

/** Weight of the distance; C's other three weights are 1. @see lib/topfish/hierarchy.c:C */
const DISTANCE_WEIGHT = 3;
/** Longer than any edge. */
const NO_EDGE = 1e99;
/** Lists longer than this are searched, not walked, when the other list is far shorter. */
const HUB = 64;

/** Euclidean distance between two nodes. @see lib/topfish/hierarchy.c:ddist */
export function ddist({ x, y }: Pick<GeomLists, 'x' | 'y'>, v: number, u: number): number {
  return libmHypot(x[v]! - x[u]!, y[v]! - y[u]!);
}

/** How many entries of the sorted `list` are below `value`. */
function countBelow(list: Int32Array, value: number): number {
  let [low, high] = [0, list.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (list[middle]! < value) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** The neighbours of one node at a time, for quick questions about them. */
class Neighbourhood {
  private readonly near: Uint8Array;
  private readonly weight: Float32Array;
  private readonly sortedHubs = new Map<number, Int32Array>();

  constructor(private readonly graph: WeightedLists) {
    this.near = new Uint8Array(graph.n);
    this.weight = new Float32Array(graph.n);
  }

  /** @see lib/topfish/hierarchy.c:fill_neighbors_vec, fill_neighbors_vec_unweighted */
  fill(vtx: number): void {
    const { start, nedges, edges, ewgts } = this.graph;
    for (let at = start[vtx]!, end = at + nedges[vtx]!; at < end; at++) {
      this.weight[edges[at]!] = Math.abs(ewgts[at]!); // for the entry of the node itself
      this.near[edges[at]!] = 1;
    }
  }

  /** @see lib/topfish/hierarchy.c:empty_neighbors_vec */
  empty(vtx: number): void {
    const { start, nedges, edges } = this.graph;
    for (let at = start[vtx]!, end = at + nedges[vtx]!; at < end; at++) {
      this.weight[edges[at]!] = 0;
      this.near[edges[at]!] = 0;
    }
  }

  weightOf(neighbor: number): number {
    return this.weight[neighbor]!;
  }

  /**
   * |N(v) & N(u)| / |N(v) or N(u)|, where `v` is the node that was filled in.
   * @see lib/topfish/hierarchy.c:unweighted_common_fraction
   */
  commonFraction(v: number, u: number): number {
    const { nedges } = this.graph;
    const isHub = nedges[u]! > HUB && nedges[v]! * HUB < nedges[u]!;
    const shared = isHub ? this.sharedWithHub(v, u) : this.shared(u);
    return shared / (nedges[v]! + nedges[u]! - shared);
  }

  private shared(u: number): number {
    const { start, nedges, edges } = this.graph;
    let shared = 0;
    for (let at = start[u]!, end = at + nedges[u]!; at < end; at++) shared += this.near[edges[at]!]!;
    return shared;
  }

  /**
   * The same number as {@link shared}, without walking the hub's list: otherwise a star
   * takes quadratic time, because each leaf asks about the hub.
   */
  private sharedWithHub(v: number, hub: number): number {
    const { start, nedges, edges } = this.graph;
    let list = this.sortedHubs.get(hub);
    if (list === undefined) {
      list = edges.slice(start[hub]!, start[hub]! + nedges[hub]!).sort();
      this.sortedHubs.set(hub, list);
    }
    const [first, end] = [start[v]!, start[v]! + nedges[v]!];
    let shared = 0;
    for (let at = first; at < end; at++) {
      const node = edges[at]!;
      if (this.near[node] === 0) continue; // a repeated edge, counted already
      this.near[node] = 0;
      shared += countBelow(list, node + 1) - countBelow(list, node);
    }
    for (let at = first; at < end; at++) this.near[edges[at]!] = 1;
    return shared;
  }
}

/**
 * Whether the nodes are at most three edges apart.
 * @see lib/topfish/hierarchy.c:dist3
 */
function dist3(graph: Lists, node1: number, node2: number, depth = 3): boolean {
  const { start, nedges, edges } = graph;
  for (let at = start[node1]! + 1, end = start[node1]! + nedges[node1]!; at < end; at++) {
    if (edges[at] === node2) return true;
    if (depth > 1 && dist3(graph, edges[at]!, node2, depth - 1)) return true;
  }
  return false;
}

interface Statistics {
  avgEdgeLen: number;
  avgDeg2: number;
}

/** Averages that make the values below comparable. NaN lengths if there are no edges. */
function statistics(graph: Lists, geom: GeomLists): Statistics {
  let [avgEdgeLen, avgDeg2, nedges] = [0, 0, 0];
  for (let i = 0; i < graph.n; i++) {
    avgDeg2 += graph.nedges[i]!;
    for (let at = graph.start[i]! + 1, end = graph.start[i]! + graph.nedges[i]!; at < end; at++) {
      avgEdgeLen += ddist(geom, i, graph.edges[at]!);
      nedges++;
    }
  }
  avgDeg2 /= graph.n;
  return { avgEdgeLen: avgEdgeLen / nedges, avgDeg2: avgDeg2 * avgDeg2 };
}

/** The largest weight(v,u) / sqrt(size(v) * size(u)), as a C `float`. */
function maxNormEdgeWeight(graph: WeightedLists, { size }: GeomLists): number {
  let max = -1;
  for (let i = 0; i < graph.n; i++) {
    const invSize = Math.sqrt(1 / size[i]!);
    for (let at = graph.start[i]! + 1, end = graph.start[i]! + graph.nedges[i]!; at < end; at++) {
      const weight = (graph.ewgts[at]! * invSize) / Math.sqrt(size[graph.edges[at]!]!);
      if (weight > max) max = Math.fround(weight);
    }
  }
  return max;
}

/** The nodes in the order they choose a partner: small ones of low degree first. */
function matchingOrder(graph: Lists, geom: GeomLists, avgEdgeLen: number, random: Random): number[] {
  const matchability = new Float64Array(graph.n);
  for (let vtx = 0; vtx < graph.n; vtx++) {
    let minEdgeLen = NO_EDGE;
    for (let at = graph.start[vtx]! + 1, end = graph.start[vtx]! + graph.nedges[vtx]!; at < end; at++) {
      const length = ddist(geom, vtx, graph.edges[at]!) / avgEdgeLen;
      minEdgeLen = minEdgeLen < length ? minEdgeLen : length; // C's MIN, which matters for NaN
    }
    matchability[vtx] = graph.nedges[vtx]! + geom.size[vtx]! + minEdgeLen + random();
  }
  return sortPlace(matchability);
}

/** The nodes' partners, or -1 for those that stay alone. */
export interface Matching {
  mflag: Int32Array;
  nmerged: number;
}

/**
 * Pairs nodes that are close in the graph and in the layout. A partner is always a
 * neighbour in `geom`, which has the edges of `graph` and more.
 * @see lib/topfish/hierarchy.c:maxmatch
 */
export function maxmatch(graph: WeightedLists, geom: GeomLists, dist2Limit: boolean, random: Random): Matching {
  const { avgEdgeLen, avgDeg2 } = statistics(graph, geom);
  const maxWeight = maxNormEdgeWeight(graph, geom);
  const order = matchingOrder(graph, geom, avgEdgeLen, random);
  const mflag = new Int32Array(graph.n).fill(-1);
  const near = new Neighbourhood(graph);
  let nmerged = 0;

  /** How well `neighbor` suits `vtx`, or null if they are too far apart in the graph. */
  const value = (vtx: number, neighbor: number, invSize: number): number | null => {
    let val = near.commonFraction(vtx, neighbor);
    if (val === 0 && (dist2Limit || !dist3(graph, vtx, neighbor))) return null;
    val += avgDeg2 / (graph.nedges[vtx]! * graph.nedges[neighbor]!);
    val += (DISTANCE_WEIGHT * avgEdgeLen) / ddist(geom, vtx, neighbor);
    val += (near.weightOf(neighbor) * invSize) / Math.sqrt(geom.size[neighbor]!) / maxWeight;
    return val;
  };

  const closest = (vtx: number): number => {
    const invSize = Math.sqrt(1 / geom.size[vtx]!);
    let [closestNeighbor, closestVal] = [-1, -1];
    for (let at = geom.start[vtx]! + 1, end = geom.start[vtx]! + geom.nedges[vtx]!; at < end; at++) {
      const neighbor = geom.edges[at]!;
      if (mflag[neighbor]! >= 0) continue;
      const val = value(vtx, neighbor, invSize);
      if (val !== null && (val > closestVal || closestNeighbor === -1)) {
        [closestNeighbor, closestVal] = [neighbor, val];
      }
    }
    return closestNeighbor;
  };

  for (const vtx of order) {
    if (mflag[vtx]! >= 0) continue;
    near.fill(vtx);
    const neighbor = closest(vtx);
    if (neighbor !== -1) {
      mflag[vtx] = neighbor;
      mflag[neighbor] = vtx;
      nmerged++;
    }
    near.empty(vtx);
  }
  return { mflag, nmerged };
}

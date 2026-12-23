// SPDX-License-Identifier: EPL-2.0

/**
 * The Delaunay triangulation as neighbour lists. GTS makes it in C; here Delaunator
 * does, because `layout/neato/delaunay.ts` takes quadratic time (ADR-0009). The lists
 * are sorted by index: the order of C's follows memory addresses.
 * @see lib/neatogen/delaunay.c:delaunay_triangulation
 */

/*! Includes Delaunator, (c) Mapbox, ISC License: see THIRD-PARTY-NOTICES.md */
import Delaunator from 'delaunator';
import { orient2d } from '../layout/neato/delaunay.js';
import { append, emptyLists, type Lists } from './lists.js';

/** Turns `n` points into the neighbour lists of a triangulation. */
export type Triangulate = (x: Float64Array, y: Float64Array) => Lists;

/** Delaunator takes points closer than 2^-52 for one, so spread them to about 2^20. */
const EXTENT_EXPONENT = 20;
/** Keeps the factor itself, and any scaled coordinate, in the range of a double. */
const MAX_EXPONENT = 1000;

/** The first index of every distinct point, in order. */
function distinctPoints(x: Float64Array, y: Float64Array): Int32Array {
  const bits = 32 - Math.clz32(x.length * 2);
  const table = new Int32Array(2 ** bits).fill(-1);
  const first = new Int32Array(x.length);
  const value = new Float64Array(2);
  const words = new Uint32Array(value.buffer);
  let count = 0;
  for (let i = 0; i < x.length; i++) {
    value[0] = x[i]! + 0; // -0 + 0 is 0
    value[1] = y[i]! + 0;
    let hash = 0;
    for (const word of words) hash = Math.imul(hash ^ word ^ (hash >>> 15), 0x9e3779b1);
    let slot = hash >>> (32 - bits);
    while (table[slot] !== -1 && !(x[table[slot]!] === x[i] && y[table[slot]!] === y[i])) {
      slot = (slot + 1) % table.length;
    }
    if (table[slot] !== -1) continue;
    table[slot] = i;
    first[count++] = i;
  }
  return first.slice(0, count);
}

function extent(values: Float64Array): number {
  let [low, high] = [Infinity, -Infinity];
  for (const value of values) {
    low = Math.min(low, value);
    high = Math.max(high, value);
  }
  return high - low;
}

/** Whether all of `points` lie on one line, exactly. */
function onOneLine(x: Float64Array, y: Float64Array, points: Int32Array): boolean {
  if (points.length < 3) return true;
  const [px, py] = [x as unknown as number[], y as unknown as number[]];
  return points.every((point) => orient2d(px, py, points[0]!, points[1]!, point) === 0);
}

/** The points by x, then y. On a line that is their order along it. */
function inOrder(x: Float64Array, y: Float64Array, points: Iterable<number>): number[] {
  return Array.from(points).sort((a, b) => x[a]! - x[b]! || y[a]! - y[b]! || a - b);
}

/**
 * Joins the points of a line from end to end, also those at one place. C's
 * `delaunay_tri` does this too, but `UG_graph` does not and gets no edges.
 * @see lib/neatogen/delaunay.c:delaunay_tri
 */
function chain(x: Float64Array, y: Float64Array): number[] {
  const order = inOrder(x, y, x.keys());
  return order.slice(1).flatMap((point, i) => [order[i]!, point]);
}

/**
 * Delaunator drops points when all lie on one line but for rounding. Joins each point that
 * `pairs` lacks to the ones before and after it.
 */
function joinDropped(x: Float64Array, y: Float64Array, points: Int32Array, pairs: number[]): void {
  const joined = new Uint8Array(x.length);
  for (const end of pairs) joined[end] = 1;
  if (points.every((point) => joined[point] === 1)) return;
  const order = inOrder(x, y, points);
  for (let i = 1; i < order.length; i++) {
    const [before, point] = [order[i - 1]!, order[i]!];
    if (joined[before] === 0 || joined[point] === 0) pairs.push(before, point);
  }
}

/** Pairs of ends of the triangulation's edges. */
function triangulationEdges(x: Float64Array, y: Float64Array, points: Int32Array): number[] {
  const spread = Math.max(extent(x), extent(y));
  const scale = 2 ** Math.min(EXTENT_EXPONENT - Math.floor(Math.log2(spread)), MAX_EXPONENT);
  const coords = new Float64Array(2 * points.length);
  points.forEach((point, i) => {
    coords[2 * i] = x[point]! * scale;
    coords[2 * i + 1] = y[point]! * scale;
  });
  const { triangles, halfedges } = new Delaunator(coords);
  const pairs: number[] = [];
  for (let e = 0; e < triangles.length; e++) {
    if (e < halfedges[e]!) continue; // the other triangle's side gives this edge
    const next = e % 3 === 2 ? e - 2 : e + 1;
    pairs.push(points[triangles[e]!]!, points[triangles[next]!]!);
  }
  joinDropped(x, y, points, pairs);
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

/**
 * Of points at one place only the first gets edges, as in C, unless all points are on
 * one line. @see lib/neatogen/delaunay.c:tri
 */
export const delaunayTriangulation: Triangulate = (x, y) => {
  const points = distinctPoints(x, y);
  return sortedLists(x.length, onOneLine(x, y, points) ? chain(x, y) : triangulationEdges(x, y, points));
};

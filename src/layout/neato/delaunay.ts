// SPDX-License-Identifier: EPL-2.0

/**
 * `delaunay_tri`: the edges of a Delaunay triangulation, for prism overlap removal.
 *
 * In the reference binary GTS makes it, and the order of its edges follows memory
 * addresses. This follows the C draft that replaces GTS there: the triangulation is exact
 * and canonical (see `triangulation.ts`), and the edges are sorted. Two differences from
 * GTS remain visible. Of the two diagonals of four points on a circle, the one from the
 * lowest-numbered point is used. And every edge of the convex hull is there, of which GTS
 * drops a few.
 *
 * Degenerate inputs follow the C behaviour:
 *  - Of points at one place, only the first gets edges, as with gts_vertex_replace.
 *  - Nor does a point at NaN or infinity.
 *  - Points that are all on one line have no triangles. They are chained by x, or by y for
 *    a vertical line, duplicates included.
 *
 * @see lib/neatogen/delaunay.c:delaunay_tri
 */

import { gvQsort } from '../../util/bsd-qsort.js';
import { NONE, triNext, type Triangles } from './triangles.js';
import { triangulate } from './triangulation.js';

/** Orders NaN after every other value. @see lib/neatogen/delaunay.c:vcmp */
function compareValues(a: number, b: number): number {
  if (Number.isNaN(a) !== Number.isNaN(b)) return Number.isNaN(a) ? 1 : -1;
  if (a < b) return -1;
  return a > b ? 1 : 0;
}

/**
 * Connects points that are all on one line, each to the next. Points at one place come in
 * the order that C's `qsort` leaves them in.
 */
function chain(xv: readonly number[], yv: readonly number[], n: number): number[] {
  const vs = Array.from({ length: n }, (_, i) => i);
  const keys = xv[0] === xv[1] ? yv : xv; // vertical line?
  gvQsort(vs, (a, b) => compareValues(keys[a]!, keys[b]!));
  const edges: number[] = [];
  for (let i = 1; i < n; i++) edges.push(vs[i - 1]!, vs[i]!);
  return edges;
}

/** Each edge once, the lower point number first, in order of the numbers. */
function sortedEdges(t: Triangles, n: number): number[] {
  const keys: number[] = [];
  for (let e = 0; e < t.count; e++) {
    const twin = t.twins[e]!;
    if (twin !== NONE && twin < e) continue;
    const from = t.corners[e]!;
    const to = t.corners[triNext(e)]!;
    keys.push(Math.min(from, to) * n + Math.max(from, to));
  }
  const edges: number[] = [];
  for (const key of Float64Array.from(keys).sort()) edges.push(Math.floor(key / n), key % n);
  return edges;
}

/**
 * The edges of the Delaunay triangulation of `n` points, as pairs of point numbers.
 * @see lib/neatogen/delaunay.c:delaunay_tri
 */
export function delaunayTri(xv: number[], yv: number[], n: number): number[] {
  const points = { x: xv.slice(0, n), y: yv.slice(0, n) };
  const t = triangulate(points);
  return t.count > 0 ? sortedEdges(t, n) : chain(xv, yv, n);
}

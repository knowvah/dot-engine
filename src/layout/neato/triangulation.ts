// SPDX-License-Identifier: EPL-2.0

/**
 * Exact, canonical Delaunay triangulation of points in the plane.
 *
 * No point lies strictly inside the circle through the corners of any triangle. Where
 * four or more points lie on one empty circle, several triangulations are Delaunay; this
 * returns the one with every such group as a fan from its lowest-numbered point. So the
 * result depends only on the points and their numbering, not on how it is computed.
 *
 * `triangulate` works in three steps. A sweep (`delaunator`) handles nearly all inputs
 * completely. On input that is close to degenerate it can leave points out, which are
 * then inserted into the triangle or edge they are on. Last, edges are flipped until the
 * result is Delaunay and every tie is settled.
 * @see lib/neatogen/triangulation.c
 */

import { delaunator } from './delaunator.js';
import { incircle, orient2d, type Points } from './predicates.js';
import { NONE, Triangles, triNext, triPrev } from './triangles.js';

/** Where a point is, relative to a triangle: outside, inside, or the half-edge it is on. */
const OUTSIDE = -1;
const INSIDE = -2;

/** @see lib/neatogen/triangulation.c:locate */
function locate(t: Triangles, points: Points, first: number, p: number): number {
  let where = INSIDE;
  for (let e = first; e < first + 3; e++) {
    const side = orient2d(points, t.corners[e]!, t.corners[triNext(e)]!, p);
    if (side > 0) return OUTSIDE;
    if (side === 0) where = e;
  }
  return where;
}

/**
 * Replaces a triangle by three that share point `p`, which is inside it.
 * @see lib/neatogen/triangulation.c:split_triangle
 */
function splitTriangle(t: Triangles, first: number, p: number): void {
  const second = first + 1;
  const third = first + 2;
  const corner0 = t.corners[first]!;
  const corner1 = t.corners[second]!;
  const corner2 = t.corners[third]!;
  const secondTwin = t.twins[second]!;
  const thirdTwin = t.twins[third]!;
  // the triangle keeps its first edge and gets `p` as its third corner
  t.corners[third] = p;
  const added = t.add([corner1, corner2, p], [secondTwin, NONE, second]);
  t.add([corner2, corner0, p], [thirdTwin, third, added + 1]);
}

/**
 * Makes half-edge `a` end at point `p`, which is on it, and adds a triangle for the rest
 * of its edge, next to `twin`.
 */
function splitSide(t: Triangles, a: number, p: number, twin: number): void {
  const next = triNext(a);
  const end = t.corners[next]!;
  const apex = t.corners[triPrev(a)]!;
  const nextTwin = t.twins[next]!;
  t.corners[next] = p;
  t.add([p, end, apex], [twin, nextTwin, next]);
}

/**
 * Splits the triangles on both sides of the edge at half-edge `a`, which may be on the
 * hull, at point `p`. @see lib/neatogen/triangulation.c:split_edge
 */
function splitEdge(t: Triangles, a: number, p: number): void {
  const b = t.twins[a]!;
  splitSide(t, a, p, b);
  if (b !== NONE) splitSide(t, b, p, a);
}

/**
 * Inserts a point that is inside the triangulation or on its boundary. This looks at
 * every triangle; it is only used for the few points the sweep leaves out.
 * @see lib/neatogen/triangulation.c:insert_inside
 */
function insertInside(t: Triangles, points: Points, p: number): void {
  let first = 0;
  let where = locate(t, points, first, p);
  while (where === OUTSIDE) {
    first += 3;
    where = locate(t, points, first, p);
  }
  if (where === INSIDE) splitTriangle(t, first, p);
  else splitEdge(t, where, p);
}

/**
 * Should the edge at half-edge `a` be replaced by the other diagonal? It should if a
 * corner of one of its triangles is inside the circle of the other. If all four are on one
 * circle, the diagonal that ends at the lowest-numbered corner is the one to keep.
 * @see lib/neatogen/triangulation.c:wants_flip
 */
function wantsFlip(t: Triangles, points: Points, a: number): boolean {
  if (t.twins[a] === NONE) return false;
  const quad = t.quad(a);
  const inside = incircle(points, quad);
  if (inside !== 0) return inside < 0;
  const [apex, from, to, opposite] = quad;
  return Math.min(apex, opposite) < Math.min(from, to);
}

/**
 * Flips edges until none wants to be flipped. This ends: each flip of the first kind
 * lowers the surface the triangles form when every point is lifted to x² + y², and each of
 * the second kind keeps that surface and gives one more edge to the lowest of four points.
 * @see lib/neatogen/triangulation.c:make_canonical
 */
function makeCanonical(t: Triangles, points: Points): void {
  let flipped: boolean;
  do {
    flipped = false;
    for (let a = 0; a < t.count; a++) {
      if (!wantsFlip(t, points, a)) continue;
      t.flip(a);
      flipped = true;
    }
  } while (flipped);
}

/** {@link triangulate} for points whose coordinates are all finite. @see lib/neatogen/triangulation.c:triangulate_finite */
function triangulateFinite(points: Points): Triangles {
  const t = new Triangles(points.x.length);
  const leftover = delaunator(t, points);
  if (leftover === null) return t;
  for (const p of leftover) insertInside(t, points, p);
  makeCanonical(t, points);
  return t;
}

/**
 * Triangulates points. One with the same coordinates as a lower-numbered point is left
 * out, and so is one at NaN or infinity: it has no place in the plane, and no comparison
 * with it means anything. There are no triangles if the points are all on one line.
 * @see lib/neatogen/triangulation.c:triangulate
 */
export function triangulate(points: Points): Triangles {
  const n = points.x.length;
  const numbers: number[] = [];
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(points.x[i]) && Number.isFinite(points.y[i])) numbers.push(i);
  }
  if (numbers.length === n) return triangulateFinite(points);
  const t = triangulateFinite({ x: numbers.map((i) => points.x[i]!), y: numbers.map((i) => points.y[i]!) });
  for (let e = 0; e < t.count; e++) t.corners[e] = numbers[t.corners[e]!]!;
  return t;
}

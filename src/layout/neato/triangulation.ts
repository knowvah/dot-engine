// SPDX-License-Identifier: EPL-2.0

/**
 * Exact, canonical Delaunay triangulation of points in the plane.
 *
 * No point lies strictly inside the circle through the corners of any triangle. Where
 * four or more points lie on one empty circle, several triangulations are Delaunay; this
 * returns the one with every such group as a fan from its lowest-numbered point. So which
 * triangles there are depends only on the points and their numbering.
 *
 * `triangulate` works in three steps. A sweep (`delaunator`) triangulates most inputs
 * completely. Then edges are flipped until the triangulation is Delaunay and every tie is
 * settled. Last, each point the sweep left out is inserted into the triangle or edge it is
 * on, and edges are flipped again.
 * @see lib/neatogen/triangulation.c
 */

import { InternalError } from '../../errors.js';
import { fcmp } from '../../util/math.js';
import { delaunator } from './delaunator.js';
import { orient2d, type Points } from './predicates.js';
import { NONE, Triangles, triFirst, triIncircle, triNext, triPrev } from './triangles.js';

/**
 * Magnitudes of a coordinate that the predicates can take, 0 apart.
 * @see lib/neatogen/triangulation.c:COORDINATE_MIN
 */
const COORDINATE_MIN = 2 ** -142;
const COORDINATE_MAX = 2 ** 201;

/** Points whose coordinates are held in typed arrays. */
interface Coordinates { readonly x: Float64Array; readonly y: Float64Array }

/**
 * The triangle that point `p` is in, by its first half-edge, and the half-edge `p` is on,
 * or `NONE`. This walks from the triangle of half-edge `start`, each time across an edge
 * that has the point on its far side. @see lib/neatogen/triangulation.c:find_triangle
 */
function findTriangle(t: Triangles, points: Points, start: number, p: number): [first: number, on: number] {
  let first = triFirst(start);
  for (;;) {
    let farSide = NONE;
    let on = NONE;
    for (let e = first; e < first + 3 && farSide === NONE; e++) {
      const side = orient2d(points, t.corners[e]!, t.corners[triNext(e)]!, p);
      if (side > 0) farSide = e;
      else if (side === 0) on = e;
    }
    if (farSide === NONE) return [first, on];
    if (t.twins[farSide] === NONE) throw new InternalError('triangulation: a leftover point is outside the hull');
    first = triFirst(t.twins[farSide]!);
  }
}

/**
 * Replaces a triangle by three that share point `p`, which is inside it. `todo` gets the
 * sides of the triangle. @see lib/neatogen/triangulation.c:split_triangle
 */
function splitTriangle(t: Triangles, first: number, p: number, todo: number[]): void {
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
  const last = t.add([corner2, corner0, p], [thirdTwin, third, added + 1]);
  todo.push(first, added, last);
}

/**
 * Makes half-edge `a` end at point `p`, which is on it, and adds a triangle for the rest
 * of its edge, linked to `twin`. `todo` gets the two other sides of the triangle.
 * @see lib/neatogen/triangulation.c:split_side
 */
function splitSide(t: Triangles, a: number, p: number, twin: number, todo: number[]): void {
  const next = triNext(a);
  const end = t.corners[next]!;
  const apex = t.corners[triPrev(a)]!;
  const nextTwin = t.twins[next]!;
  t.corners[next] = p;
  const added = t.add([p, end, apex], [twin, nextTwin, next]);
  todo.push(triPrev(a), added + 1);
}

/**
 * Splits the triangles on both sides of the edge at half-edge `a`, which may be on the
 * hull, at point `p`. @see lib/neatogen/triangulation.c:split_edge
 */
function splitEdge(t: Triangles, a: number, p: number, todo: number[]): void {
  const b = t.twins[a]!;
  splitSide(t, a, p, b, todo);
  if (b !== NONE) splitSide(t, b, p, a, todo);
}

/**
 * Should the edge at half-edge `a` be replaced by the other diagonal? It should if a
 * corner of one of its triangles is inside the circle of the other. If all four are on one
 * circle, the diagonal that ends at the lowest-numbered corner is the one to keep.
 * @see lib/neatogen/triangulation.c:wants_flip
 */
function wantsFlip(t: Triangles, points: Points, a: number): boolean {
  const b = t.twins[a]!;
  if (b === NONE) return false;
  const inside = triIncircle(t, points, a);
  if (inside !== 0) return inside > 0;
  const apex = t.corners[triPrev(a)]!;
  const opposite = t.corners[triPrev(b)]!;
  return Math.min(apex, opposite) < Math.min(t.corners[a]!, t.corners[b]!);
}

/**
 * Flips edges until none of those in `todo`, or changed by a flip, wants to be flipped.
 * This ends: each flip of the first kind lowers the surface the triangles form when every
 * point is lifted to x² + y², and each of the second kind keeps that surface and gives one
 * more edge to the lowest of four points. @see lib/neatogen/triangulation.c:settle
 */
function settle(t: Triangles, points: Points, todo: number[]): void {
  for (let a = todo.pop(); a !== undefined; a = todo.pop()) {
    if (!wantsFlip(t, points, a)) continue;
    const b = t.twins[a]!;
    t.flip(a);
    // `a` and `b` are now sides of the quadrilateral, as are those after them
    todo.push(a, triNext(a), b, triNext(b));
  }
}

/**
 * Inserts the points that the sweep left over. The search for each starts where the one
 * before it went. Exported for its test, which in C includes this file.
 * @see lib/neatogen/triangulation.c:insert_leftover
 */
export function insertLeftover(t: Triangles, points: Points, leftover: readonly number[], todo: number[]): void {
  let hint = 0;
  for (const p of leftover) {
    const [first, on] = findTriangle(t, points, hint, p);
    hint = first;
    if (on === NONE) splitTriangle(t, hint, p, todo);
    else splitEdge(t, on, p, todo);
    settle(t, points, todo);
  }
}

/**
 * {@link triangulate} for points whose coordinates the predicates can take.
 * @see lib/neatogen/triangulation.c:triangulate_in_range
 */
function triangulateInRange(points: Points): Triangles {
  const t = new Triangles(points.x.length);
  const leftover = delaunator(t, points);
  if (leftover === null) return t;
  const todo: number[] = [];
  for (let e = 0; e < t.count; e++) {
    const twin = t.twins[e]!;
    if (twin !== NONE && e < twin) todo.push(e); // once for each inner edge
  }
  settle(t, points, todo);
  insertLeftover(t, points, leftover, todo);
  return t;
}

/** Can the predicates take this coordinate as it is? @see lib/neatogen/triangulation.c:in_range */
function inRange(v: number): boolean {
  const size = Math.abs(v);
  return size <= COORDINATE_MAX && !(size > 0 && size < COORDINATE_MIN);
}

/** @see lib/neatogen/triangulation.c:is_finite */
function hasPlace({ x, y }: Points, i: number): boolean {
  return Number.isFinite(x[i]) && Number.isFinite(y[i]);
}

/** C's `frexp` exponent: the `e` with `v` = m × 2^e and m from 0.5 up to 1, for `v` > 0. */
function binaryExponent(v: number): number {
  let e = Math.max(Math.floor(Math.log2(v)) + 1, -1073);
  while (v >= 2 ** e) e++;
  while (v < 2 ** (e - 1)) e--;
  return e;
}

/**
 * Divides a coordinate by a power of two, giving 0 if the result is too small for the
 * predicates. @see lib/neatogen/triangulation.c:rescale
 */
function rescale(v: number, exponent: number): number {
  // `ldexp(v, -exponent)` in two steps, as 2^1073 is not a double. A step that rounds
  // gives less than 2^-1022, which counts as 0 here.
  const half = Math.trunc(-exponent / 2);
  const scaled = v * 2 ** half * 2 ** (-exponent - half);
  return Math.abs(scaled) < COORDINATE_MIN ? 0 : scaled;
}

/**
 * {@link triangulate} for points that are not all finite: the finite ones are
 * triangulated, and then get their numbers back.
 * @see lib/neatogen/triangulation.c:triangulate_finite
 */
function triangulateFinite(points: Coordinates): Triangles {
  const numbers: number[] = [];
  for (let i = 0; i < points.x.length; i++) {
    if (hasPlace(points, i)) numbers.push(i);
  }
  const finite = { x: numbers.map((i) => points.x[i]!), y: numbers.map((i) => points.y[i]!) };
  const t = triangulateInRange(finite);
  for (let e = 0; e < t.count; e++) t.corners[e] = numbers[t.corners[e]!]!;
  return t;
}

/**
 * The coordinates that {@link triangulate} works with. They are the given ones, unless a
 * finite one is outside the range of the exact tests. Then all finite ones are divided by
 * the power of two that brings the largest magnitude below 1, and those then below 2^-142
 * become 0. @see lib/neatogen/triangulation.c:triangulation_points
 */
export function triangulationPoints(points: Points): Coordinates {
  const n = points.x.length;
  const result = { x: Float64Array.from(points.x), y: Float64Array.from(points.y) };
  let allInRange = true; // of the finite points
  let largest = 0;
  for (let i = 0; i < n; i++) {
    if (!hasPlace(points, i)) continue;
    allInRange = allInRange && inRange(result.x[i]!) && inRange(result.y[i]!);
    largest = Math.max(largest, Math.abs(result.x[i]!), Math.abs(result.y[i]!));
  }
  if (allInRange) return result;
  const exponent = binaryExponent(largest); // largest < 2^exponent
  for (let i = 0; i < n; i++) {
    if (!hasPlace(points, i)) continue;
    result.x[i] = rescale(result.x[i]!, exponent);
    result.y[i] = rescale(result.y[i]!, exponent);
  }
  return result;
}

/**
 * Triangulates points. One with the same coordinates as a lower-numbered point is left
 * out, and so is one at NaN or infinity. There are no triangles if the points are all on
 * one line or fewer than three. @see lib/neatogen/triangulation.c:triangulate
 */
export function triangulate(points: Points): Triangles {
  const usable = triangulationPoints(points);
  const n = usable.x.length;
  let nFinite = 0;
  for (let i = 0; i < n; i++) nFinite += hasPlace(usable, i) ? 1 : 0;
  return nFinite === n ? triangulateInRange(usable) : triangulateFinite(usable);
}

/**
 * Orders point numbers by x, then y, then number, with any point that has a coordinate
 * that is not finite after all others. @see lib/neatogen/triangulation.c:chain_cmp
 */
function chainCmp(points: Points, i: number, j: number): number {
  const finite = hasPlace(points, i);
  if (finite !== hasPlace(points, j)) return finite ? -1 : 1;
  const c = finite ? fcmp(points.x[i]!, points.x[j]!) || fcmp(points.y[i]!, points.y[j]!) : 0;
  return c || i - j;
}

/**
 * Connects each point to the next in the order of {@link chainCmp}, which for points on
 * one line is their order along it. @see lib/neatogen/triangulation.c:chain
 */
function chain(points: Points, n: number): number[] {
  const order = Int32Array.from({ length: n }, (_, i) => i).sort((i, j) => chainCmp(points, i, j));
  const edges: number[] = [];
  for (let i = 0; i + 1 < n; i++) edges.push(order[i]!, order[i + 1]!);
  return edges;
}

/**
 * Each edge of a triangulation once, the lower point number first, in order of the
 * numbers. @see lib/neatogen/triangulation.c:sorted_edges
 */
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
 * The edges of the Delaunay triangulation of `n` points, as pairs of point numbers. If
 * {@link triangulate} gives triangles, these are their edges, sorted. Otherwise the result
 * is a chain of all the points; there are no edges for fewer than two.
 * @see lib/neatogen/triangulation.c:delaunay_edges
 */
export function delaunayEdges(points: Points, n: number): number[] {
  if (n < 2) return [];
  const t = triangulate(points);
  return t.count > 0 ? sortedEdges(t, n) : chain(points, n);
}

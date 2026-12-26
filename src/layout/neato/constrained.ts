// SPDX-License-Identifier: EPL-2.0

/**
 * Constrained Delaunay triangulation of points in the plane.
 *
 * This starts from the Delaunay triangulation and puts the segments in one at a time. A
 * segment that is not an edge yet crosses some triangles. Those are taken out, which
 * leaves a polygon on each side of the segment, and the two polygons are triangulated
 * again. See Marc Vigo Anglada, "An improved incremental algorithm for constructing
 * restricted Delaunay triangulations", Computers & Graphics 21(2), 1997.
 * @see lib/neatogen/constrained.c
 */

import { InternalError } from '../../errors.js';
import { fcmp } from '../../util/math.js';
import { incircle, orient2d, type Points } from './predicates.js';
import { NONE, triFirst, triNext, triPrev, type Triangles } from './triangles.js';
import { triangulate, triangulationPoints } from './triangulation.js';

/** An edge with a direction. @see lib/neatogen/constrained.c:arc_t */
interface Arc {
  readonly from: number;
  readonly to: number;
  /** The half-edge that this is, where that is needed. */
  readonly halfedge: number;
}

/** @see lib/neatogen/constrained.c:state_t */
interface State {
  readonly t: Triangles;
  readonly points: Points;
  /** For each point, a half-edge that starts at it, or `NONE` if it is in no triangle. */
  readonly leaving: Int32Array;
  /** For each triangle, whether it is in `crossed`; all 0 outside `addBorder`. */
  readonly isCrossed: Uint8Array;
  /** First half-edges of the triangles to replace. */
  crossed: number[];
  /** Points on the left of the segment, from start to end. */
  left: number[];
  /** Points on the right of the segment, from end to start. */
  right: number[];
  /** Half-edges to pair up. */
  arcs: Arc[];
}

/**
 * The next half-edge that starts at the same point as `e`, or `NONE` if there are no more.
 * `start` is the one the caller began with. @see lib/neatogen/constrained.c:next_leaving
 */
function nextLeaving(t: Triangles, e: number, start: number): number {
  const twin = t.twins[triPrev(e)]!;
  return twin === start ? NONE : twin;
}

/**
 * A half-edge that starts at point `p` and from which `nextLeaving` gets to all others.
 * @see lib/neatogen/constrained.c:first_leaving
 */
function firstLeaving(s: State, p: number): number {
  // if `p` is on the hull, go back to where the half-edges at it begin
  const start = s.leaving[p]!;
  let e = start;
  while (s.t.twins[e] !== NONE) {
    e = triNext(s.t.twins[e]!);
    if (e === start) break;
  }
  return e;
}

/**
 * Is point `p`, which is on the line from `a` to `b`, on the same side of `a` as `b` is?
 * @see lib/neatogen/constrained.c:is_ahead
 */
function isAhead({ x, y }: Points, a: number, b: number, p: number): boolean {
  if (x[a]! < x[b]!) return x[p]! > x[a]!;
  if (x[a]! > x[b]!) return x[p]! < x[a]!;
  return y[a]! < y[b]! ? y[p]! > y[a]! : y[p]! < y[a]!;
}

/**
 * Where a segment leaves its start: the half-edge it crosses first, or the first point on
 * it if it runs along an edge. @see lib/neatogen/constrained.c:leave
 */
function leave(s: State, from: number, to: number): { crosses: number; reached: number } {
  const { t, points } = s;
  const start = firstLeaving(s, from);
  for (let e = start; e !== NONE; e = nextLeaving(t, e, start)) {
    // the triangle is clockwise, so `u` comes before `v`, seen from `from`
    const u = t.corners[triNext(e)]!;
    const v = t.corners[triPrev(e)]!;
    const uSide = orient2d(points, from, to, u);
    const vSide = orient2d(points, from, to, v);
    if (uSide === 0 && isAhead(points, from, to, u)) return { crosses: NONE, reached: u };
    if (vSide === 0 && isAhead(points, from, to, v)) return { crosses: NONE, reached: v };
    if (uSide > 0 && vSide < 0) return { crosses: triNext(e), reached: NONE };
  }
  throw new InternalError('constrained: a segment leaves its start through no triangle');
}

/**
 * Collects the triangles that a segment crosses, up to the first point on it, which is
 * returned. This fills `crossed`, `left` and `right`. `e` is the half-edge the segment
 * crosses first. @see lib/neatogen/constrained.c:collect_crossed
 */
function collectCrossed(s: State, from: number, to: number, e: number): number {
  const { t, points } = s;
  s.crossed.push(triFirst(e));
  s.left.push(from, t.corners[e]!);
  s.right.push(from, t.corners[triNext(e)]!);
  for (;;) {
    const twin = t.twins[e]!;
    if (twin === NONE) throw new InternalError('constrained: a segment leaves the triangulation');
    s.crossed.push(triFirst(twin));
    const apex = t.corners[triPrev(twin)]!;
    const side = orient2d(points, from, to, apex);
    if (side >= 0) s.left.push(apex);
    if (side <= 0) s.right.push(apex);
    if (side === 0) {
      s.right.reverse();
      return apex;
    }
    e = side > 0 ? triPrev(twin) : triNext(twin);
  }
}

/**
 * The third corner of the triangle on the line between the ends of part of a chain, as
 * an index into the chain. @see lib/neatogen/constrained.c:choose_corner
 */
function chooseCorner(points: Points, chain: readonly number[], first: number, last: number): number {
  const a = chain[first]!;
  const b = chain[last]!;
  let best = NONE;
  for (let i = first + 1; i < last; i++) {
    const p = chain[i]!;
    if (orient2d(points, a, b, p) <= 0) continue;
    if (best !== NONE) {
      const q = chain[best]!;
      const inside = incircle(points, [a, b, q, p]);
      if (inside < 0 || (inside === 0 && p >= q)) continue;
    }
    best = i;
  }
  if (best === NONE) throw new InternalError('constrained: a chain of points is all on one line');
  return best;
}

/**
 * Triangulates the polygon between a chain of points and the line that joins its ends.
 * All points but the first and last are to the left of that line. `slot` is the index
 * into `crossed` of the next triangle to overwrite; the one after the last used is
 * returned. @see lib/neatogen/constrained.c:fill
 */
function fill(s: State, chain: readonly number[], slot: number): number {
  const { corners } = s.t;
  const todo: [first: number, last: number][] = [[0, chain.length - 1]];
  for (let span = todo.pop(); span !== undefined; span = todo.pop()) {
    const [first, last] = span;
    if (last - first < 2) continue;
    const i = chooseCorner(s.points, chain, first, last);
    const e = s.crossed[slot++]!;
    corners[e] = chain[last]!;
    corners[e + 1] = chain[first]!;
    corners[e + 2] = chain[i]!;
    todo.push([first, i], [i, last]);
  }
  return slot;
}

/** Orders arcs by their two points, whichever way they run. @see lib/neatogen/constrained.c:arc_cmp */
function arcCmp(a: Arc, b: Arc): number {
  return Math.min(a.from, a.to) - Math.min(b.from, b.to) || Math.max(a.from, a.to) - Math.max(b.from, b.to);
}

/** Adds half-edge `e` to those to pair up. @see lib/neatogen/constrained.c:add_arc */
function addArc(s: State, e: number): void {
  s.arcs.push({ from: s.t.corners[e]!, to: s.t.corners[triNext(e)]!, halfedge: e });
}

/**
 * Adds the half-edges outside the triangles in `crossed` that border on them to those to
 * pair up. @see lib/neatogen/constrained.c:add_border
 */
function addBorder(s: State): void {
  for (const first of s.crossed) s.isCrossed[first / 3] = 1;
  for (const first of s.crossed) {
    for (let e = first; e < first + 3; e++) {
      const twin = s.t.twins[e]!;
      if (twin !== NONE && !s.isCrossed[Math.floor(twin / 3)]) addArc(s, twin);
    }
  }
  for (const first of s.crossed) s.isCrossed[first / 3] = 0;
}

/**
 * Links the triangles in `crossed` to each other and to those around them.
 * @see lib/neatogen/constrained.c:link_crossed
 */
function linkCrossed(s: State): void {
  const { corners, twins } = s.t;
  for (const first of s.crossed) {
    for (let e = first; e < first + 3; e++) {
      twins[e] = NONE;
      s.leaving[corners[e]!] = e;
      addArc(s, e);
    }
  }
  // the two half-edges of an edge are now next to each other
  s.arcs.sort(arcCmp);
  for (let i = 1; i < s.arcs.length; i++) {
    const a = s.arcs[i - 1]!;
    const b = s.arcs[i]!;
    if (a.from === b.to && a.to === b.from) {
      twins[a.halfedge] = b.halfedge;
      twins[b.halfedge] = a.halfedge;
    }
  }
}

/**
 * Makes the segment between two points an edge, up to the first point on it, which is
 * returned. @see lib/neatogen/constrained.c:make_edge
 */
function makeEdge(s: State, from: number, to: number): number {
  const { crosses, reached } = leave(s, from, to);
  if (crosses === NONE) return reached;

  s.crossed = [];
  s.left = [];
  s.right = [];
  s.arcs = [];
  const end = collectCrossed(s, from, to, crosses);
  addBorder(s);
  const slot = fill(s, s.right, fill(s, s.left, 0));
  if (slot !== s.crossed.length) {
    throw new InternalError('constrained: the polygons do not take as many triangles as were removed');
  }
  linkCrossed(s);
  return end;
}

/**
 * For each point, the lowest-numbered point with the same coordinates, or `NONE` if it is
 * not finite. @see lib/neatogen/constrained.c:find_originals
 */
function findOriginals({ x, y }: Points): Int32Array {
  const n = x.length;
  const original = new Int32Array(n).fill(NONE);
  const finite: number[] = [];
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(x[i]) && Number.isFinite(y[i])) finite.push(i);
  }
  // by the coordinates, then by number @see lib/neatogen/constrained.c:place_cmp
  const order = finite.sort((a, b) => fcmp(x[a]!, x[b]!) || fcmp(y[a]!, y[b]!) || a - b);
  order.forEach((p, i) => {
    const q = i === 0 ? p : original[order[i - 1]!]!;
    const same = fcmp(x[p]!, x[q]!) === 0 && fcmp(y[p]!, y[q]!) === 0;
    original[p] = same ? q : p;
  });
  return original;
}

/**
 * The half-edge from one point to another, or `NONE` if there is none.
 * @see lib/neatogen/constrained.c:find_halfedge
 */
function findHalfedge(s: State, from: number, to: number): number {
  const start = firstLeaving(s, from);
  for (let e = start; e !== NONE; e = nextLeaving(s.t, e, start)) {
    if (s.t.corners[triNext(e)] === to) return e;
  }
  return NONE;
}

/**
 * The state, with the Delaunay triangulation of `points`, which are as
 * `triangulationPoints` returns them. @see lib/neatogen/constrained.c:state_new
 */
function stateNew(points: Points): State {
  const t = triangulate(points);
  const leaving = new Int32Array(points.x.length).fill(NONE);
  for (let e = 0; e < t.count; e++) leaving[t.corners[e]!] = e;
  return { t, points, leaving, isCrossed: new Uint8Array(t.count / 3), crossed: [], left: [], right: [], arcs: [] };
}

/** For each half-edge, is it one of the given arcs? @see lib/neatogen/constrained.c:mark */
function mark(s: State, arcs: readonly Arc[]): Uint8Array {
  const marks = new Uint8Array(s.t.count);
  for (const arc of arcs) {
    const e = findHalfedge(s, arc.from, arc.to);
    if (e !== NONE) marks[e] = 1;
  }
  return marks;
}

/**
 * Triangulates points so that the given segments are edges.
 *
 * If no two segments cross, the triangulation is as close to a Delaunay one as it can be.
 * Where a segment passes through a point, it becomes several edges. Where two segments
 * cross, the later one wins, and the earlier one is lost in part or in full. A segment is
 * left out if one of its ends is not finite. One that ends at a repeated point ends at
 * the first of them. If the points are all on one line, there are no triangles.
 *
 * `onSegment` says for each half-edge whether it is part of a segment and runs from the
 * segment's first end to its second.
 * @see lib/neatogen/constrained.c:triangulate_constrained
 */
export function triangulateConstrained(
  points: Points, segments: readonly number[], nSegments: number,
): { t: Triangles; onSegment: Uint8Array } {
  const usable = triangulationPoints(points);
  const original = findOriginals(usable);
  const s = stateNew(usable);

  const made: Arc[] = [];
  for (let i = 0; i < nSegments; i++) {
    let from = original[segments[2 * i]!]!;
    const to = original[segments[2 * i + 1]!]!;
    if (from === NONE || to === NONE || s.leaving[from] === NONE) continue;
    while (from !== to) {
      const reached = makeEdge(s, from, to);
      made.push({ from, to: reached, halfedge: NONE });
      from = reached;
    }
  }
  return { t: s.t, onSegment: mark(s, made) };
}

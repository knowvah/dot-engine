// SPDX-License-Identifier: EPL-2.0

/*! Includes a port of Delaunator, (c) Mapbox, ISC License: see THIRD-PARTY-NOTICES.md */

/**
 * Triangulation by sweeping outwards from a seed triangle: Delaunator 5.1.0, by way of
 * the C draft for Graphviz. It differs from Delaunator in these ways:
 *  - The orientation test and the in-circle test are both exact.
 *  - Points at one distance from the centre are inserted by x, then y, then number.
 *  - Only a point with exactly the coordinates of an earlier one is a duplicate.
 *  - The third seed point is never on the line through the first two.
 *  - The stack of edges to check has no size limit.
 *  - A point that sees no edge of the hull is returned instead of dropped.
 * @see lib/neatogen/delaunator.c
 */

import { incircle, orient2d, type Points } from './predicates.js';
import { NONE, triNext, triPrev, type Triangles } from './triangles.js';

type Seed = readonly [number, number, number];
interface Position { readonly x: number; readonly y: number }

/** @see lib/neatogen/delaunator.c:distance2 */
function distance2({ x, y }: Points, i: number, target: Position): number {
  const dx = x[i]! - target.x;
  const dy = y[i]! - target.y;
  return dx * dx + dy * dy;
}

function positionOf({ x, y }: Points, i: number): Position {
  return { x: x[i]!, y: y[i]! };
}

/**
 * The centre of the circle through three points, relative to the first.
 * @see lib/neatogen/delaunator.c:circumcenter_offset
 */
function circumcenterOffset({ x, y }: Points, a: number, b: number, c: number): Position {
  const dx = x[b]! - x[a]!;
  const dy = y[b]! - y[a]!;
  const ex = x[c]! - x[a]!;
  const ey = y[c]! - y[a]!;
  const dLength2 = dx * dx + dy * dy;
  const eLength2 = ex * ex + ey * ey;
  const scale = 0.5 / (dx * ey - dy * ex);
  return { x: (ey * dLength2 - dy * eLength2) * scale, y: (dx * eLength2 - ex * dLength2) * scale };
}

/**
 * The first of the points closest to `target`, among those further than `beyond` from it.
 * @see lib/neatogen/delaunator.c:nearest
 */
function nearest(points: Points, target: Position, beyond: number): number {
  let best = NONE;
  let bestDistance = Infinity;
  for (let i = 0; i < points.x.length; i++) {
    const d = distance2(points, i, target);
    if (d > beyond && (best === NONE || d < bestDistance)) {
      best = i;
      bestDistance = d;
    }
  }
  return best;
}

/**
 * The first point that makes the smallest circle with points `i0` and `i1`, among those
 * not on the line through them. @see lib/neatogen/delaunator.c:smallest_circle
 */
function smallestCircle(points: Points, i0: number, i1: number): number {
  let best = NONE;
  let bestRadius2 = Infinity;
  for (let i = 0; i < points.x.length; i++) {
    if (orient2d(points, i0, i1, i) === 0) continue;
    const c = circumcenterOffset(points, i0, i1, i);
    const radius2 = c.x * c.x + c.y * c.y;
    // a sliver has a radius too large to compute, which is not less than any
    if (best === NONE || radius2 < bestRadius2) {
      best = i;
      bestRadius2 = radius2;
    }
  }
  return best;
}

/** The middle of the bounding box. */
function middle({ x, y }: Points): Position {
  let [minX, minY, maxX, maxY] = [x[0]!, y[0]!, x[0]!, y[0]!];
  for (let i = 1; i < x.length; i++) {
    minX = Math.min(minX, x[i]!);
    minY = Math.min(minY, y[i]!);
    maxX = Math.max(maxX, x[i]!);
    maxY = Math.max(maxY, y[i]!);
  }
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
}

/**
 * The triangle the sweep starts from, clockwise, or null if all points are on one line:
 * a point near the middle, the one nearest to it, and the one that makes the smallest
 * circle with those two. @see lib/neatogen/delaunator.c:find_seed
 */
function findSeed(points: Points): Seed | null {
  const i0 = nearest(points, middle(points), -1);
  const i1 = nearest(points, positionOf(points, i0), 0);
  if (i1 === NONE) return null;
  const i2 = smallestCircle(points, i0, i1);
  if (i2 === NONE) return null;
  return orient2d(points, i0, i1, i2) < 0 ? [i0, i1, i2] : [i0, i2, i1];
}

/** @see lib/neatogen/delaunator.c:sweep_t */
class Sweep {
  /** For a point on the hull, the hull points before and after it; off it, itself is next. */
  private readonly hullPrev: Int32Array;
  private readonly hullNext: Int32Array;
  /** For a point on the hull, the half-edge that ends at the hull point after it. */
  private readonly hullTri: Int32Array;
  /** A hull point in each direction from the centre. */
  private readonly hullHash: Int32Array;
  private hullStart: number;
  private readonly center: Position;
  /** Half-edges that `legalize` has yet to check. */
  private readonly pending: number[] = [];

  /** @see lib/neatogen/delaunator.c:sweep_new */
  constructor(private readonly t: Triangles, private readonly points: Points, seed: Seed) {
    const n = points.x.length;
    this.hullPrev = new Int32Array(n);
    this.hullNext = new Int32Array(n);
    this.hullTri = new Int32Array(n);
    this.hullHash = new Int32Array(Math.ceil(Math.sqrt(n))).fill(NONE);

    const first = positionOf(points, seed[0]);
    const offset = circumcenterOffset(points, ...seed);
    const center = { x: first.x + offset.x, y: first.y + offset.y };
    // the seed can be a sliver; any other centre gives a slower but valid sweep
    this.center = Number.isFinite(center.x) && Number.isFinite(center.y) ? center : first;

    this.hullStart = seed[0];
    for (let i = 0; i < 3; i++) {
      const next = seed[(i + 1) % 3]!;
      this.hullNext[seed[i]!] = next;
      this.hullPrev[next] = seed[i]!;
      this.hullTri[seed[i]!] = i;
      this.hullHash[this.hashKey(seed[i]!)] = seed[i]!;
    }
    t.add(seed, [NONE, NONE, NONE]);
  }

  /** Index into `hullHash` for the direction of point `i`. @see lib/neatogen/delaunator.c:hash_key */
  private hashKey(i: number): number {
    const size = this.hullHash.length;
    const dx = this.points.x[i]! - this.center.x;
    const dy = this.points.y[i]! - this.center.y;
    const span = Math.abs(dx) + Math.abs(dy);
    const ratio = span > 0 && Number.isFinite(span) ? dx / span : 0;
    // a number that grows with the angle, from 0 to 1 for a full turn
    const angle = (dy > 0 ? 3 - ratio : 1 + ratio) / 4;
    return Math.floor(angle * size) % size;
  }

  /** Can point `i` see the outer side of this hull edge? @see lib/neatogen/delaunator.c:is_visible */
  private isVisible(i: number, from: number, to: number): boolean {
    return orient2d(this.points, i, from, to) > 0;
  }

  /** The points in the order to insert them. @see lib/neatogen/delaunator.c:insertion_order */
  insertionOrder(): Uint32Array {
    const { x, y } = this.points;
    const distances = Float64Array.from({ length: x.length }, (_, i) => distance2(this.points, i, this.center));
    return Uint32Array.from(distances.keys()).sort(
      (i, j) => distances[i]! - distances[j]! || x[i]! - x[j]! || y[i]! - y[j]! || i - j,
    );
  }

  /** The hull half-edge `from` is about to become `to`. @see lib/neatogen/delaunator.c:move_hull_tri */
  private moveHullTri(from: number, to: number): void {
    let e = this.hullStart;
    do {
      if (this.hullTri[e] === from) {
        this.hullTri[e] = to;
        return;
      }
      e = this.hullPrev[e]!;
    } while (e !== this.hullStart);
  }

  /**
   * Flips edges, starting at half-edge `a`, until those reached from it satisfy the
   * Delaunay condition. Returns the half-edge before the last one checked.
   * @see lib/neatogen/delaunator.c:legalize
   */
  private legalize(a: number): number {
    const { t, pending } = this;
    for (;;) {
      const b = t.twins[a]!;
      if (b !== NONE && incircle(this.points, t.quad(a)) < 0) {
        const bPrev = triPrev(b);
        // the flip moves a hull edge to the other triangle
        if (t.twins[bPrev] === NONE) this.moveHullTri(bPrev, a);
        t.flip(a);
        pending.push(triNext(b));
        continue;
      }
      const next = pending.pop();
      if (next === undefined) return triPrev(a);
      a = next;
    }
  }

  /** The hull point to start looking for a visible edge at. @see lib/neatogen/delaunator.c:search_start */
  private searchStart(i: number): number {
    const { hullHash, hullNext, hullPrev } = this;
    const key = this.hashKey(i);
    for (let j = 0; j < hullHash.length; j++) {
      const candidate = hullHash[(key + j) % hullHash.length]!;
      if (candidate !== NONE && hullNext[candidate] !== candidate) return hullPrev[candidate]!;
    }
    return hullPrev[this.hullStart]!;
  }

  /**
   * Adds triangles from point `i` to the visible hull edges after hull point `from`.
   * Returns the last hull point it is now connected to.
   * @see lib/neatogen/delaunator.c:fan_forward
   */
  private fanForward(i: number, from: number): number {
    const { hullNext, hullTri, t } = this;
    let to = hullNext[from]!;
    while (this.isVisible(i, from, to)) {
      const added = t.add([from, i, to], [hullTri[i]!, NONE, hullTri[from]!]);
      hullTri[i] = this.legalize(added + 2);
      hullNext[from] = from;
      from = to;
      to = hullNext[from]!;
    }
    return from;
  }

  /**
   * The same for the visible hull edges before hull point `to`. Returns the first hull
   * point `i` is now connected to. @see lib/neatogen/delaunator.c:fan_backward
   */
  private fanBackward(i: number, to: number): number {
    const { hullNext, hullPrev, hullTri, t } = this;
    let from = hullPrev[to]!;
    while (this.isVisible(i, from, to)) {
      const added = t.add([from, i, to], [NONE, hullTri[to]!, hullTri[from]!]);
      this.legalize(added + 2);
      hullTri[from] = added;
      hullNext[to] = to;
      to = from;
      from = hullPrev[to]!;
    }
    return to;
  }

  /**
   * Connects point `i` to every hull edge it can see. Returns false, and changes nothing,
   * if it can see none. @see lib/neatogen/delaunator.c:insert_point
   */
  insertPoint(i: number): boolean {
    const { hullHash, hullNext, hullPrev, hullTri } = this;
    const start = this.searchStart(i);
    let first = start;
    while (!this.isVisible(i, first, hullNext[first]!)) {
      first = hullNext[first]!;
      if (first === start) return false;
    }
    // edges before `start` have not been looked at
    const lookBack = first === start;

    const second = hullNext[first]!;
    const added = this.t.add([first, i, second], [NONE, NONE, hullTri[first]!]);
    hullTri[i] = this.legalize(added + 2);
    hullTri[first] = added;
    const last = this.fanForward(i, second);
    if (lookBack) first = this.fanBackward(i, first);

    this.hullStart = first;
    hullPrev[i] = first;
    hullNext[first] = i;
    hullPrev[last] = i;
    hullNext[i] = last;
    hullHash[this.hashKey(i)] = i;
    hullHash[this.hashKey(first)] = first;
    return true;
  }
}

/**
 * Triangulates `points` into the empty `t`. Returns null, with `t` unchanged, if they are
 * all on one line. Otherwise returns the points that were not inserted though no
 * lower-numbered point has their coordinates: each is inside the convex hull of the
 * others, or on its boundary. The result is Delaunay if there are none.
 * @see lib/neatogen/delaunator.c:delaunator
 */
export function delaunator(t: Triangles, points: Points): number[] | null {
  const { x, y } = points;
  const seed = x.length < 3 ? null : findSeed(points);
  if (seed === null) return null;
  const sweep = new Sweep(t, points, seed);
  const leftover: number[] = [];
  let previous = NONE;
  for (const i of sweep.insertionOrder()) {
    if (previous !== NONE && x[i] === x[previous] && y[i] === y[previous]) continue;
    previous = i;
    if (!seed.includes(i) && !sweep.insertPoint(i)) leftover.push(i);
  }
  return leftover;
}

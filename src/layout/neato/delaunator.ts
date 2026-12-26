// SPDX-License-Identifier: EPL-2.0

/*! Includes a port of Delaunator, (c) Mapbox, ISC License: see THIRD-PARTY-NOTICES.md */

/**
 * Triangulation by sweeping outwards from a seed triangle: Delaunator 5.1.0, by way of
 * the C port in Graphviz (graphviz!5266). That port differs from Delaunator in these ways:
 *  - The orientation test and the in-circle test are both exact.
 *  - Points at one distance from the centre are inserted by x, then y, then number.
 *  - Only a point with exactly the coordinates of another is a duplicate. Such points are
 *    found before the sweep, from the coordinates alone.
 *  - The third seed point is never on the line through the first two.
 *  - The stack of edges to check has no size limit.
 *  - A point that sees no edge of the hull is returned instead of dropped.
 *  - The sweep moves away from the first seed point if the centre of the seed's circle is
 *    outside the bounding box of the points.
 *  - The search for a hull edge that a new point can see goes both ways round the hull,
 *    and the edges before the one found are always looked at.
 *  - A hull edge that a flip moves is found from its first point.
 *
 * The order of the triangles depends on how the distances and the centre round. The
 * reference binary (clang, arm64) fuses a product into each sum of two products here, so
 * those are `fma`; `hash_key` has none.
 * @see lib/neatogen/delaunator.c
 */

import { fma } from '../../common/fma.js';
import { fmax, fmin } from '../../common/libm-fminmax.js';
import { InternalError } from '../../errors.js';
import { fcmp } from '../../util/math.js';
import { orient2d, type Points } from './predicates.js';
import { NONE, triIncircle, triNext, triPrev, type Triangles } from './triangles.js';

type Seed = readonly [number, number, number];
interface Position { readonly x: number; readonly y: number }
/** @see lib/common/geom.h:boxf */
interface Bounds { readonly ll: Position; readonly ur: Position }

function positionOf({ x, y }: Points, i: number): Position {
  return { x: x[i]!, y: y[i]! };
}

/** @see lib/neatogen/delaunator.c:distance2 */
function distance2({ x, y }: Points, i: number, target: Position): number {
  const dx = x[i]! - target.x;
  const dy = y[i]! - target.y;
  return fma(dx, dx, dy * dy);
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
  const dLength2 = fma(dx, dx, dy * dy);
  const eLength2 = fma(ex, ex, ey * ey);
  const scale = 0.5 / fma(dx, ey, -(dy * ex));
  return {
    x: fma(ey, dLength2, -(dy * eLength2)) * scale,
    y: fma(dx, eLength2, -(ex * dLength2)) * scale,
  };
}

/** Orders point numbers by x, then y, then number. @see lib/neatogen/delaunator.c:by_place */
function byPlace({ x, y }: Points, i: number, j: number): number {
  return fcmp(x[i]!, x[j]!) || fcmp(y[i]!, y[j]!) || i - j;
}

/**
 * For each point, whether it has the coordinates of a lower-numbered point. This goes by
 * the coordinates alone. @see lib/neatogen/delaunator.c:find_repeats
 */
function findRepeats(points: Points): Uint8Array {
  const { x, y } = points;
  const n = x.length;
  const order = Uint32Array.from({ length: n }, (_, i) => i).sort((i, j) => byPlace(points, i, j));
  const repeat = new Uint8Array(n);
  for (let k = 1; k < n; k++) {
    const [i, j] = [order[k]!, order[k - 1]!];
    repeat[i] = fcmp(x[i]!, x[j]!) === 0 && fcmp(y[i]!, y[j]!) === 0 ? 1 : 0;
  }
  return repeat;
}

/**
 * The first of the points closest to `target`, among those further than `beyond` from it.
 * @see lib/neatogen/delaunator.c:nearest
 */
function nearest(points: Points, repeat: Uint8Array, target: Position, beyond: number): number {
  let best = NONE;
  let bestDistance = Infinity;
  for (let i = 0; i < points.x.length; i++) {
    if (repeat[i]) continue;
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
function smallestCircle(points: Points, repeat: Uint8Array, i0: number, i1: number): number {
  let best = NONE;
  let bestRadius2 = Infinity;
  for (let i = 0; i < points.x.length; i++) {
    if (repeat[i] || orient2d(points, i0, i1, i) === 0) continue;
    const c = circumcenterOffset(points, i0, i1, i);
    let radius2 = fma(c.x, c.x, c.y * c.y);
    // a sliver, with a radius too large to compute
    if (!Number.isFinite(radius2)) radius2 = Infinity;
    if (best === NONE || radius2 < bestRadius2) {
      best = i;
      bestRadius2 = radius2;
    }
  }
  return best;
}

/** The bounding box of the points, of which there is at least one. */
function boundsOf({ x, y }: Points): Bounds {
  let [minX, minY, maxX, maxY] = [x[0]!, y[0]!, x[0]!, y[0]!];
  for (let i = 1; i < x.length; i++) {
    minX = fmin(minX, x[i]!);
    minY = fmin(minY, y[i]!);
    maxX = fmax(maxX, x[i]!);
    maxY = fmax(maxY, y[i]!);
  }
  return { ll: { x: minX, y: minY }, ur: { x: maxX, y: maxY } };
}

/**
 * The triangle the sweep starts from, clockwise, or null if all points are on one line:
 * a point near the middle, the one nearest to it, and the one that makes the smallest
 * circle with those two. @see lib/neatogen/delaunator.c:find_seed
 */
function findSeed(points: Points, repeat: Uint8Array, { ll, ur }: Bounds): Seed | null {
  const middle = { x: (ll.x + ur.x) / 2, y: (ll.y + ur.y) / 2 };
  const i0 = nearest(points, repeat, middle, -1);
  const i1 = nearest(points, repeat, positionOf(points, i0), 0);
  if (i1 === NONE) return null;
  const i2 = smallestCircle(points, repeat, i0, i1);
  if (i2 === NONE) return null;
  return orient2d(points, i0, i1, i2) < 0 ? [i0, i1, i2] : [i0, i2, i1];
}

/** @see lib/common/geom.h:INSIDE */
function isInside(p: Position, { ll, ur }: Bounds): boolean {
  return ll.x <= p.x && p.x <= ur.x && ll.y <= p.y && p.y <= ur.y;
}

/** @see lib/neatogen/delaunator.c:sweep_t */
class Sweep {
  /** For a point on the hull, the hull points before and after it; off it, itself is next. */
  private readonly hullPrev: Int32Array;
  private readonly hullNext: Int32Array;
  /** For a point on the hull, the hull half-edge from it to the hull point after it. */
  private readonly hullTri: Int32Array;
  /** A point that was on the hull in each direction from the centre. */
  private readonly hullHash: Int32Array;
  /** The point the sweep moves away from. */
  private readonly center: Position;
  /** Half-edges that `legalize` has yet to check. */
  private readonly pending: number[] = [];

  /** @see lib/neatogen/delaunator.c:sweep_new */
  constructor(
    private readonly t: Triangles, private readonly points: Points, seed: Seed, bounds: Bounds,
  ) {
    const n = points.x.length;
    this.hullPrev = new Int32Array(n);
    this.hullNext = new Int32Array(n);
    this.hullTri = new Int32Array(n);
    this.hullHash = new Int32Array(Math.ceil(Math.sqrt(n))).fill(NONE);

    const first = positionOf(points, seed[0]);
    const offset = circumcenterOffset(points, ...seed);
    const center = { x: first.x + offset.x, y: first.y + offset.y };
    // Outside the box the seed is mostly a sliver, whose circle has its centre far away or
    // too far to compute. From there all points are at nearly one distance.
    this.center = isInside(center, bounds) ? center : first;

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
    const ratio = span > 0 ? dx / span : 0;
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
    const { points } = this;
    const n = points.x.length;
    const distances = Float64Array.from({ length: n }, (_, i) => distance2(points, i, this.center));
    return Uint32Array.from({ length: n }, (_, i) => i).sort(
      (i, j) => fcmp(distances[i]!, distances[j]!) || byPlace(points, i, j),
    );
  }

  /** The hull half-edge `from` is about to become `to`. @see lib/neatogen/delaunator.c:move_hull_tri */
  private moveHullTri(from: number, to: number): void {
    // the hull half-edge of a point starts at that point
    this.hullTri[this.t.corners[from]!] = to;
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
      if (b !== NONE && triIncircle(t, this.points, a) > 0) {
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
    // the last insertion left an entry for a point that is on the hull
    throw new InternalError('delaunator: no hull point in the hash');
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
   * The hull point at which an edge starts that point `i` can see, or `NONE`. This looks
   * at the edges after hull point `start` and at those before it in turn.
   * @see lib/neatogen/delaunator.c:find_visible
   */
  private findVisible(i: number, start: number): number {
    const { hullNext, hullPrev } = this;
    let ahead = start;
    let behind = start;
    while (!this.isVisible(i, ahead, hullNext[ahead]!)) {
      behind = hullPrev[behind]!;
      if (behind === ahead) return NONE;
      if (this.isVisible(i, behind, hullNext[behind]!)) return behind;
      ahead = hullNext[ahead]!;
      if (ahead === behind) return NONE;
    }
    return ahead;
  }

  /**
   * Connects point `i` to every hull edge it can see. Returns false, and changes nothing,
   * if it can see none. @see lib/neatogen/delaunator.c:insert_point
   */
  insertPoint(i: number): boolean {
    const { hullHash, hullNext, hullPrev, hullTri } = this;
    let first = this.findVisible(i, this.searchStart(i));
    if (first === NONE) return false;

    const second = hullNext[first]!;
    const added = this.t.add([first, i, second], [NONE, NONE, hullTri[first]!]);
    hullTri[i] = this.legalize(added + 2);
    hullTri[first] = added;

    const last = this.fanForward(i, second);
    first = this.fanBackward(i, first);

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
 * all on one line or fewer than three. Otherwise returns the points that were not
 * inserted though no lower-numbered point has their coordinates: each is inside the
 * convex hull of the others, or on its boundary.
 * @see lib/neatogen/delaunator.c:delaunator
 */
export function delaunator(t: Triangles, points: Points): number[] | null {
  if (points.x.length < 3) return null;
  const repeat = findRepeats(points);
  const bounds = boundsOf(points);
  const seed = findSeed(points, repeat, bounds);
  if (seed === null) return null;
  const sweep = new Sweep(t, points, seed, bounds);
  const leftover: number[] = [];
  for (const i of sweep.insertionOrder()) {
    if (repeat[i] || seed.includes(i)) continue;
    if (!sweep.insertPoint(i)) leftover.push(i);
  }
  return leftover;
}

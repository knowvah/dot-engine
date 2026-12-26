// SPDX-License-Identifier: EPL-2.0

/**
 * Triangles and the links between them, as in the C that replaces GTS in Graphviz
 * (graphviz!5266). The port must give the same triangles in the same order.
 * @see lib/neatogen/triangulation.h:triangulation_t
 */

import { incircle, type Points } from './predicates.js';

/** C's `SIZE_MAX`: no half-edge, or no point. */
export const NONE = -1;

/** The half-edge after `e` in its triangle. @see lib/neatogen/triangulation.h:tri_next */
export function triNext(e: number): number {
  return e % 3 === 2 ? e - 2 : e + 1;
}

/** The half-edge before `e` in its triangle. @see lib/neatogen/triangulation.h:tri_prev */
export function triPrev(e: number): number {
  return e % 3 === 0 ? e + 2 : e - 1;
}

/** The first half-edge of the triangle that half-edge `e` is in. @see lib/neatogen/triangulation.h:tri_first */
export function triFirst(e: number): number {
  return e - (e % 3);
}

type Triple = readonly [number, number, number];
/** Two triangles that share an edge: the corner opposite, its two ends, the other corner. */
export type Quad = readonly [apex: number, from: number, to: number, opposite: number];

/**
 * Triangle `k` has the half-edges `3k`, `3k + 1` and `3k + 2`. Half-edge `e` runs from
 * point `corners[e]` to point `corners[triNext(e)]`. With the y axis pointing up, the
 * corners of a triangle are in clockwise order.
 * @see lib/neatogen/triangulation.h:triangulation_t
 */
export class Triangles {
  /** The point each half-edge starts at. */
  readonly corners: Int32Array;
  /** The reverse half-edge in the next triangle, or {@link NONE} on the convex hull. */
  readonly twins: Int32Array;
  /** Half-edges in use: three for each triangle. */
  count = 0;

  /** @param n Number of points; not all on one line, they have at most `2n - 5` triangles. */
  constructor(n: number) {
    const capacity = 3 * Math.max(2 * n - 5, 0);
    this.corners = new Int32Array(capacity);
    this.twins = new Int32Array(capacity);
  }

  /** @see lib/neatogen/triangulation.c:tri_link */
  link(a: number, b: number): void {
    this.twins[a] = b;
    if (b !== NONE) this.twins[b] = a;
  }

  /** Appends a triangle; returns its first half-edge. @see lib/neatogen/triangulation.c:tri_add */
  add(points: Triple, twins: Triple): number {
    const first = this.count;
    this.count += 3;
    for (let i = 0; i < 3; i++) {
      this.corners[first + i] = points[i]!;
      this.link(first + i, twins[i]!);
    }
    return first;
  }

  /**
   * Replaces the edge at half-edge `a`, which is not on the hull, with the other diagonal
   * of its two triangles. @see lib/neatogen/triangulation.c:tri_flip
   */
  flip(a: number): void {
    const { corners, twins } = this;
    const b = twins[a]!;
    const aPrev = triPrev(a);
    const bPrev = triPrev(b);
    const aPrevTwin = twins[aPrev]!;
    const bPrevTwin = twins[bPrev]!;
    // each of the two half-edges now starts at the corner opposite the other
    const aApex = corners[aPrev]!;
    corners[a] = corners[bPrev]!;
    corners[b] = aApex;
    this.link(a, bPrevTwin);
    this.link(b, aPrevTwin);
    this.link(aPrev, bPrev);
  }

  /** The two triangles at half-edge `a`, which is not on the hull. */
  quad(a: number): Quad {
    const { corners, twins } = this;
    return [corners[triPrev(a)]!, corners[a]!, corners[triNext(a)]!, corners[triPrev(twins[a]!)]!];
  }
}

/**
 * Where the corner opposite half-edge `a`, in the triangle on its other side, is relative
 * to the circle of the triangle of `a`: 1 inside, -1 outside, 0 on it. `a` is not on the
 * hull. @see lib/neatogen/triangulation.c:tri_incircle
 */
export function triIncircle(t: Triangles, points: Points, a: number): number {
  // `incircle` takes a counterclockwise triangle, and this one is clockwise
  const side = incircle(points, t.quad(a));
  if (side === 0) return 0;
  return side < 0 ? 1 : -1;
}

// SPDX-License-Identifier: EPL-2.0
/** @see lib/pathplan/triang.c */

import type { Point, Poly } from './types.js';
import { fma } from '../common/fma.js';
import { fcmp } from '../util/math.js';
import { area2 } from './visibility.js';

/**
 * Twice the rounding slack of `P - D`: beyond it the plain difference has the sign
 * of the fused one.
 */
const AREA2_SLACK = 2.3e-16;

class TriangHelper {
  /**
   * C's `fcmp(area2(a, b, c), 0)`: -1, 0 or 1, and 0 for NaN. `area2` fuses its first
   * product, so its sign is not 0 for every point that lies on the line through a and b.
   * The plain difference decides where the two cannot differ.
   * @see lib/pathplan/visibility.c:area2
   * @see lib/util/gv_math.h:fcmp
   */
  static area2Sign(a: Point, b: Point, c: Point): -1 | 0 | 1 {
    const P = (a.y - b.y) * (c.x - b.x);
    const D = (c.y - b.y) * (a.x - b.x);
    let d = P - D;
    if (Math.abs(d) <= AREA2_SLACK * (Math.abs(P) + Math.abs(D))) d = area2(a, b, c);
    return fcmp(d, 0);
  }

  /**
   * Is pc on segment [pa, pb]?
   * @see lib/pathplan/triang.c:between
   */
  static between(pa: Point, pb: Point, pc: Point): boolean {
    const pba = { x: pb.x - pa.x, y: pb.y - pa.y };
    const pca = { x: pc.x - pa.x, y: pc.y - pa.y };
    if (TriangHelper.area2Sign(pa, pb, pc) !== 0) return false;
    return fma(pca.x, pba.x, pca.y * pba.y) >= 0 &&
      fma(pca.x, pca.x, pca.y * pca.y) <= fma(pba.x, pba.x, pba.y * pba.y);
  }

  /**
   * Line to line intersection.
   * @see lib/pathplan/triang.c:intersects
   */
  static intersects(pa: Point, pb: Point, pc: Point, pd: Point): boolean {
    const { area2Sign, between } = TriangHelper;
    const abc = area2Sign(pa, pb, pc);
    const abd = area2Sign(pa, pb, pd);
    const cda = area2Sign(pc, pd, pa);
    const cdb = area2Sign(pc, pd, pb);
    if (abc === 0 || abd === 0 || cda === 0 || cdb === 0) {
      return between(pa, pb, pc) || between(pa, pb, pd) ||
             between(pc, pd, pa) || between(pc, pd, pb);
    }
    return abc !== abd && cda !== cdb;
  }

  /** The neighborhood test of isdiagonal. @see lib/pathplan/triang.c:isdiagonal */
  static isdiagNeighborhood(i: number, ip2: number, get: (n: number) => Point, pointn: number): boolean {
    const ip1 = (i + 1) % pointn;
    const im1 = (i + pointn - 1) % pointn;
    const { area2Sign } = TriangHelper;
    // If P[i] is a convex vertex [ i+1 left of (i-1,i) ].
    if (area2Sign(get(im1), get(i), get(ip1)) < 0) {
      return area2Sign(get(i), get(ip2), get(im1)) < 0 &&
             area2Sign(get(ip2), get(i), get(ip1)) < 0;
    }
    // Assume (i - 1, i, i + 1) not collinear.
    return area2Sign(get(i), get(ip2), get(ip1)) > 0;
  }

  /** @see lib/pathplan/triang.c:isdiagonal */
  static isdiagonal(i: number, ip2: number, get: (n: number) => Point, pointn: number): boolean {
    if (!TriangHelper.isdiagNeighborhood(i, ip2, get, pointn)) return false;
    for (let j = 0; j < pointn; j++) {
      const jp1 = (j + 1) % pointn;
      if (j !== i && jp1 !== i && j !== ip2 && jp1 !== ip2) {
        if (TriangHelper.intersects(get(i), get(ip2), get(j), get(jp1)))
          return false;
      }
    }
    return true;
  }

  static triangulateInner(pts: Point[], fn: (t: [Point,Point,Point]) => void): boolean {
    // C Ptriangulate's helper is tail-recursive (recurses on the polygon with the
    // clipped ear removed). The recursion depth equals the vertex count, so a
    // large polygon overflows V8's stack (no TCO). Faithful loop form per the
    // AD-3 recursion->iteration pattern: same ear per pass, same emit order,
    // same return value. Mirrors shortest.ts:triInner.
    let cur = pts;
    while (cur.length > 3) {
      const n = cur.length;
      let cut = -1;
      for (let i = 0; i < n; i++) {
        const ip2 = (i + 2) % n;
        if (TriangHelper.isdiagonal(i, ip2, k => cur[k], n)) {
          fn([cur[i], cur[(i+1)%n], cur[ip2]]);
          cut = (i + 1) % n;
          break;
        }
      }
      if (cut === -1) return false;
      cur = cur.filter((_, idx) => idx !== cut);
    }
    fn([cur[0], cur[1], cur[2]]);
    return true;
  }
}

export { TriangHelper };

function signedArea(ps: Point[]): number {
  let sum = 0;
  for (let i = 0; i < ps.length; i++) {
    const j = (i + 1) % ps.length;
    sum += ps[i].x * ps[j].y - ps[j].x * ps[i].y;
  }
  return sum;
}

/** @see lib/pathplan/triang.c:Ptriangulate */
export function triangulate(poly: Poly, fn: (t: [Point,Point,Point]) => void): number {
  const ps = poly.ps.slice();
  if (signedArea(ps) > 0) ps.reverse();
  if (!TriangHelper.triangulateInner(ps, fn)) return 1;
  return 0;
}

/** The sign of `area2`, as C's `fcmp(area2(a, b, c), 0)`. @see lib/pathplan/visibility.c:area2 */
export function area2Sign(a: Point, b: Point, c: Point): -1 | 0 | 1 {
  return TriangHelper.area2Sign(a, b, c);
}

/** @see lib/pathplan/tri.h:isdiagonal */
export function isdiagonal(i: number, ip2: number, get: (n: number) => Point, pointn: number): boolean {
  return TriangHelper.isdiagonal(i, ip2, get, pointn);
}

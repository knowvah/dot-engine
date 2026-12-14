// SPDX-License-Identifier: EPL-2.0
/** @see lib/pathplan/route.c, lib/pathplan/util.c */

import type { Point, Poly, Edge } from './types.js';
import { solve3 } from './solvers.js';
import { fma, fms } from '../common/fma.js';
import { libmHypot } from '../common/libm-hypot.js';
import { dist2 } from '../common/spline-midpoint.js';

const EPSILON1 = 1e-3;
const EPSILON2 = 1e-6;

interface Tna { t: number; a: [Point, Point]; }
interface SplineEndpoints { p0: Point; v0: Point; p1: Point; v1: Point; }
interface LineCoeff { xc0: number; xc1: number; yc0: number; yc1: number; }
interface RootAccum { roots: number[]; n: number; }
interface RouteState { ops: Point[]; barriers: Edge[]; }

/** @internal — exported for route.branch.test.ts */
export class RouteHelper {
  static B0(t: number): number { const u = 1-t; return u*u*u; }
  static B1(t: number): number { const u = 1-t; return 3*t*u*u; }
  static B2(t: number): number { const u = 1-t; return 3*t*t*u; }
  static B3(t: number): number { return t*t*t; }
  /** @see lib/pathplan/route.c:B01 */
  static B01(t: number): number {
    const u = 1-t;
    // clang -ffp-contract=on: fmadd at route.c:488 (`tmp + 3*t`)
    return (u*u) * fma(3, t, u);
  }
  /** @see lib/pathplan/route.c:B23 */
  static B23(t: number): number {
    const u = 1-t;
    // clang -ffp-contract=on: fmadd at route.c:494 (`3*tmp + t`)
    return (t*t) * fma(3, u, t);
  }

  /** @see lib/pathplan/route.c:normv */
  static normv(v: Point): Point {
    // clang -ffp-contract=on: fmadd at route.c:413 (v.x*v.x fused, v.y*v.y rounded)
    const d = fma(v.x, v.x, v.y*v.y);
    if (d > 1e-6) { const s = Math.sqrt(d); return { x: v.x/s, y: v.y/s }; }
    return v;
  }
  static ptAdd(a: Point, b: Point): Point { return { x: a.x+b.x, y: a.y+b.y }; }
  static ptSub(a: Point, b: Point): Point { return { x: a.x-b.x, y: a.y-b.y }; }
  static ptScale(p: Point, c: number): Point { return { x: p.x*c, y: p.y*c }; }
  /** @see lib/pathplan/route.c:dot */
  static ptDot(a: Point, b: Point): number {
    // clang -ffp-contract=on: fmadd at route.c:459 (p1.x*p2.x fused, p1.y*p2.y rounded)
    return fma(a.x, b.x, a.y*b.y);
  }
  /** @see lib/pathplan/route.c:dist (libm hypot, no contraction) */
  static ptDist(a: Point, b: Point): number { return libmHypot(a.x-b.x, a.y-b.y); }
  static distN(pts: Point[]): number {
    let rv = 0;
    for (let i = 1; i < pts.length; i++) rv += RouteHelper.ptDist(pts[i], pts[i-1]);
    return rv;
  }

  /**
   * The cubic's coefficients come out of catastrophic cancellation when the
   * spline is tangent to a barrier (tests/2646.dot), so clang's contraction
   * here decides solve3's root count; mirror it exactly.
   * @see lib/pathplan/route.c:points2coeff
   */
  static points2coeff(v0: number, v1: number, v2: number, v3: number, c: number[]): void {
    // clang -ffp-contract=on: fmadd x2 at route.c:397 (`v3 + 3*v1`, `v0 + 3*v2`; outer sub rounded)
    c[3] = fma(3, v1, v3) - fma(3, v2, v0);
    // clang -ffp-contract=on: fmadd at route.c:398 (`3*v0` fused onto rounded `3*v2`, then `- 6*v1` fused)
    c[2] = fma(-6, v1, fma(3, v0, 3*v2));
    c[1] = 3*(v1 - v0);
    c[0] = v0;
  }

  /**
   * `a == b` within a tolerance (16.1.1 `d3ab9ba47`; the same 1e-7 as solve3).
   * @see lib/pathplan/route.c:eq
   */
  static eq(a: number, b: number): boolean {
    const EPS = 1e-7;
    return Math.abs(a - b) < EPS;
  }

  static addRoot(root: number, acc: RootAccum): void {
    if (root >= 0 && root <= 1) { acc.roots[acc.n] = root; acc.n++; }
  }

  static silBothZero(sps: Point[], lc: LineCoeff, acc: RootAccum): number {
    const sc = [0,0,0,0], xr = [0,0,0], yr = [0,0,0];
    RouteHelper.points2coeff(sps[0].x, sps[1].x, sps[2].x, sps[3].x, sc);
    sc[0] -= lc.xc0;
    const xn = solve3(sc, xr);
    RouteHelper.points2coeff(sps[0].y, sps[1].y, sps[2].y, sps[3].y, sc);
    sc[0] -= lc.yc0;
    const yn = solve3(sc, yr);
    if (xn === 4) {
      if (yn === 4) return 4;
      for (let j = 0; j < yn; j++) RouteHelper.addRoot(yr[j], acc);
    } else if (yn === 4) {
      for (let i = 0; i < xn; i++) RouteHelper.addRoot(xr[i], acc);
    } else {
      for (let i = 0; i < xn; i++)
        for (let j = 0; j < yn; j++)
          if (RouteHelper.eq(xr[i], yr[j])) RouteHelper.addRoot(xr[i], acc);
    }
    return acc.n;
  }

  static silXzeroYnonzero(sps: Point[], lc: LineCoeff, acc: RootAccum): number {
    const sc = [0,0,0,0], xr = [0,0,0];
    RouteHelper.points2coeff(sps[0].x, sps[1].x, sps[2].x, sps[3].x, sc);
    sc[0] -= lc.xc0;
    const xn = solve3(sc, xr);
    if (xn === 4) return 4;
    for (let i = 0; i < xn; i++) {
      const tv = xr[i];
      if (tv >= 0 && tv <= 1) {
        RouteHelper.points2coeff(sps[0].y, sps[1].y, sps[2].y, sps[3].y, sc);
        // clang -ffp-contract=on: fmadd x3 at route.c:360-361 (Horner `sv`; `(sv - ycoeff[0]) / ycoeff[1]` plain)
        const sv = (fma(tv, fma(tv, fma(tv, sc[3], sc[2]), sc[1]), sc[0]) - lc.yc0) / lc.yc1;
        if (sv >= 0 && sv <= 1) RouteHelper.addRoot(tv, acc);
      }
    }
    return acc.n;
  }

  static silGeneral(sps: Point[], lc: LineCoeff, acc: RootAccum): number {
    const sc = [0,0,0,0], xr = [0,0,0];
    const rat = lc.yc1 / lc.xc1;
    // clang -ffp-contract=on: fmsub x4 at route.c:371-372 (`sps[k].y - rat*sps[k].x`)
    RouteHelper.points2coeff(
      fms(rat, sps[0].x, sps[0].y), fms(rat, sps[1].x, sps[1].y),
      fms(rat, sps[2].x, sps[2].y), fms(rat, sps[3].x, sps[3].y), sc);
    // clang -ffp-contract=on: fnmsub at route.c:374 (`rat*xcoeff[0] - ycoeff[0]`; `+=` rounded)
    sc[0] += fma(rat, lc.xc0, -lc.yc0);
    const xn = solve3(sc, xr);
    if (xn === 4) return 4;
    for (let i = 0; i < xn; i++) {
      const tv = xr[i];
      if (tv >= 0 && tv <= 1) {
        RouteHelper.points2coeff(sps[0].x, sps[1].x, sps[2].x, sps[3].x, sc);
        // clang -ffp-contract=on: fmadd x3 at route.c:383-384 (Horner `sv`; `(sv - xcoeff[0]) / xcoeff[1]` plain)
        const sv = (fma(tv, fma(tv, fma(tv, sc[3], sc[2]), sc[1]), sc[0]) - lc.xc0) / lc.xc1;
        if (sv >= 0 && sv <= 1) RouteHelper.addRoot(tv, acc);
      }
    }
    return acc.n;
  }

  /** @see lib/pathplan/route.c:splineintersectsline */
  static splineIntersectsLine(sps: Point[], lps: Point[], roots: number[]): number {
    const lc: LineCoeff = {
      xc0: lps[0].x, xc1: lps[1].x - lps[0].x,
      yc0: lps[0].y, yc1: lps[1].y - lps[0].y,
    };
    const acc: RootAccum = { roots, n: 0 };
    if (RouteHelper.eq(lc.xc1, 0)) {
      if (RouteHelper.eq(lc.yc1, 0)) return RouteHelper.silBothZero(sps, lc, acc);
      return RouteHelper.silXzeroYnonzero(sps, lc, acc);
    }
    return RouteHelper.silGeneral(sps, lc, acc);
  }

  static splineIsInside(barriers: Edge[], sps: Point[]): boolean {
    const roots = [0,0,0,0];
    for (let ei = 0; ei < barriers.length; ei++) {
      const lps = [barriers[ei].a, barriers[ei].b];
      const rootn = RouteHelper.splineIntersectsLine(sps, lps, roots);
      if (rootn === 4) continue;
      for (let ri = 0; ri < rootn; ri++) {
        const t = roots[ri];
        if (t < EPSILON2 || t > 1 - EPSILON2) continue;
        const ta = (1-t)*(1-t)*(1-t), tb = 3*t*(1-t)*(1-t), tc = 3*t*t*(1-t), td = t*t*t;
        // clang -ffp-contract=on: fmadd x3 per coordinate (tb*sps[1] rounded first), one per DISTSQ
        const ip = {
          x: fma(td, sps[3].x, fma(tc, sps[2].x, fma(ta, sps[0].x, tb*sps[1].x))),
          y: fma(td, sps[3].y, fma(tc, sps[2].y, fma(ta, sps[0].y, tb*sps[1].y))),
        };
        if (dist2(ip, lps[0]) < EPSILON1 || dist2(ip, lps[1]) < EPSILON1) continue;
        return false;
      }
    }
    return true;
  }

  static appendSps(ops: Point[], sps: Point[]): void {
    for (let pi = 1; pi < 4; pi++) ops.push({ x: sps[pi].x, y: sps[pi].y });
  }

  static mkspline(inps: Point[], tnas: Tna[], ev0: Point, ev1: Point): SplineEndpoints {
    const n = inps.length;
    let scale0 = 0, scale3 = 0, c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    for (let i = 0; i < n; i++) {
      c00 += RouteHelper.ptDot(tnas[i].a[0], tnas[i].a[0]);
      c01 += RouteHelper.ptDot(tnas[i].a[0], tnas[i].a[1]);
      c11 += RouteHelper.ptDot(tnas[i].a[1], tnas[i].a[1]);
      const tmp = RouteHelper.ptSub(inps[i], RouteHelper.ptAdd(
        RouteHelper.ptScale(inps[0], RouteHelper.B01(tnas[i].t)),
        RouteHelper.ptScale(inps[n-1], RouteHelper.B23(tnas[i].t))));
      x0 += RouteHelper.ptDot(tnas[i].a[0], tmp);
      x1 += RouteHelper.ptDot(tnas[i].a[1], tmp);
    }
    // C's c[1][0] is a copy of c[0][1] (route.c:174), so c10 == c01 here.
    // clang -ffp-contract=on: fnmul+fmadd at route.c:181 (c00*c11 fused, c10*c01 rounded)
    const det01 = fma(c00, c11, -(c01*c01));
    // clang -ffp-contract=on: fnmul+fmadd at route.c:182 (c00*x1 fused, c01*x0 rounded)
    const det0X = fma(c00, x1, -(c01*x0));
    // clang -ffp-contract=on: fnmul+fmadd at route.c:183 (x0*c11 fused, x1*c01 rounded)
    const detX1 = fma(x0, c11, -(x1*c01));
    if (Math.abs(det01) >= 1e-6) { scale0 = detX1/det01; scale3 = det0X/det01; }
    if (Math.abs(det01) < 1e-6 || scale0 <= 0 || scale3 <= 0) {
      const d = RouteHelper.ptDist(inps[0], inps[n-1]) / 3;
      scale0 = d; scale3 = d;
    }
    return { p0: inps[0], v0: RouteHelper.ptScale(ev0, scale0), p1: inps[n-1], v1: RouteHelper.ptScale(ev1, scale3) };
  }

  static initTnas(inps: Point[], ev0: Point, ev1: Point): Tna[] {
    const n = inps.length;
    const tnas: Tna[] = Array.from({ length: n }, () => ({ t: 0, a: [{ x:0,y:0 }, { x:0,y:0 }] as [Point,Point] }));
    for (let i = 1; i < n; i++) tnas[i].t = tnas[i-1].t + RouteHelper.ptDist(inps[i], inps[i-1]);
    const total = tnas[n-1].t;
    for (let i = 1; i < n; i++) tnas[i].t /= total;
    for (let i = 0; i < n; i++) {
      tnas[i].a[0] = RouteHelper.ptScale(ev0, RouteHelper.B1(tnas[i].t));
      tnas[i].a[1] = RouteHelper.ptScale(ev1, RouteHelper.B2(tnas[i].t));
    }
    return tnas;
  }

  /**
   * The max-deviation split of `reallyroutespline` (route.c:130-143): the
   * interior polyline point farthest from the fitted bezier.
   *
   * Faithful contract. On a geometrically symmetric channel two interior
   * deviations tie to within an ulp, so the split point (and the whole
   * spline) is decided by C's exact arithmetic, which this mirrors bit for
   * bit against the native arm64 oracle:
   * - `dist` is libm `hypot` (route.c:448) -> `libmHypot` via `ptDist`;
   * - the test is C's strict `(d = dist(p, inps[i])) > maxd` (route.c:139),
   *   so an exact tie keeps the first index;
   * - clang's default `-ffp-contract=on` fuses the bezier eval at
   *   route.c:137-138 as `fma(B3,p2, fma(B2,cp2, fma(B0,p1, B1*cp1)))`; the
   *   B0..B3 weights and cp1/cp2 (route.c:130-131) are not fused. Fusing the
   *   other product first is NOT equivalent (flips pt-issue-23-w9 and 32).
   * C is therefore not translation-equivariant on such ties (the winner
   * depends on absolute-coordinate rounding), and neither is this port.
   * This supersedes the former tolerant tie-break (accepted divergence A3).
   * Contraction map: .agent-notes/pathplan-fma-contraction-map.md.
   * @see lib/pathplan/route.c:reallyroutespline
   */
  static findMaxDev(inps: Point[], tnas: Tna[], ends: SplineEndpoints): number {
    const { p0, v0, p1, v1 } = ends;
    const cp1 = RouteHelper.ptAdd(p0, RouteHelper.ptScale(v0, 1/3));
    const cp2 = RouteHelper.ptSub(p1, RouteHelper.ptScale(v1, 1/3));
    let maxi = -1, maxd = -1;
    for (let i = 1; i < inps.length - 1; i++) {
      const t = tnas[i].t;
      const b0 = RouteHelper.B0(t), b1 = RouteHelper.B1(t);
      const b2 = RouteHelper.B2(t), b3 = RouteHelper.B3(t);
      // clang -ffp-contract=on: fmadd at route.c:137 (x3; B1*cp1.x rounded first)
      const px = fma(b3, p1.x, fma(b2, cp2.x, fma(b0, p0.x, b1*cp1.x)));
      // clang -ffp-contract=on: fmadd at route.c:138 (x3; B1*cp1.y rounded first)
      const py = fma(b3, p1.y, fma(b2, cp2.y, fma(b0, p0.y, b1*cp1.y)));
      const d = RouteHelper.ptDist({ x: px, y: py }, inps[i]);
      if (d > maxd) { maxd = d; maxi = i; }
    }
    return maxi;
  }

  static splineFits(state: RouteState, ends: SplineEndpoints, inps: Point[]): number {
    const { p0, v0, p1, v1 } = ends;
    const forceflag = inps.length === 2;
    let a = 4, first = true;
    for (;;) {
      const sps: Point[] = [
        p0,
        { x: p0.x + a*v0.x/3, y: p0.y + a*v0.y/3 },
        { x: p1.x - a*v1.x/3, y: p1.y - a*v1.y/3 },
        p1,
      ];
      if (first && RouteHelper.distN(sps) < RouteHelper.distN(inps) - EPSILON1) return 0;
      first = false;
      if (RouteHelper.splineIsInside(state.barriers, sps)) {
        RouteHelper.appendSps(state.ops, sps); return 1;
      }
      if (a < 0.005) {
        if (forceflag) { RouteHelper.appendSps(state.ops, sps); return 1; }
        break;
      }
      a = a > 0.01 ? a / 2 : 0;
    }
    return 0;
  }

  /**
   * Fit `inps` with one bezier, or split it at the max-deviation point and
   * fit each half. Returns `false` where C returns -1 and `true` where C
   * returns 0.
   *
   * C's -1 returns, each with its verdict here:
   * - route.c:142 `if (maxi < 0)` (16.1.2 `fbd49b34f`, upstream #2746): the
   *   scan found no split point. Ported. It is the two-point leaf whose first
   *   `splinefits` pass returned 0: the scan's loop `1 .. inpn-2` is empty.
   * - route.c:149-155: a recursive call failed. Ported.
   * - route.c:101-104 `calloc` of `tnas`; route.c:114-117 `mkspline == -1`
   *   (16.1.2's `mkspline` only returns 0, route.c:196); route.c:123-126
   *   `fit < 0`, which `splinefits` produces only from a failed
   *   `LIST_TRY_APPEND` (route.c:245, :259). All three are allocation
   *   failures, which a garbage-collected runtime does not have: not ported.
   * @see lib/pathplan/route.c:reallyroutespline
   */
  static reallyRoute(state: RouteState, inps: Point[], ev0: Point, ev1: Point): boolean {
    const tnas = RouteHelper.initTnas(inps, ev0, ev1);
    const ends = RouteHelper.mkspline(inps, tnas, ev0, ev1);
    if (RouteHelper.splineFits(state, ends, inps)) return true;
    const maxi = RouteHelper.findMaxDev(inps, tnas, ends);
    // route.c:142 (16.1.2 fbd49b34f): no split point, so the fit has failed.
    if (maxi < 0) return false;
    const sv1 = RouteHelper.normv(RouteHelper.ptSub(inps[maxi], inps[maxi - 1]));
    const sv2 = RouteHelper.normv(RouteHelper.ptSub(inps[maxi + 1], inps[maxi]));
    const splitv = RouteHelper.normv(RouteHelper.ptAdd(sv1, sv2));
    if (!RouteHelper.reallyRoute(state, inps.slice(0, maxi + 1), ev0, splitv)) return false;
    if (!RouteHelper.reallyRoute(state, inps.slice(maxi), splitv, ev1)) return false;
    return true;
  }

  /**
   * A failed fit returns `[]`, never the points appended before the failure:
   * C returns -1 at route.c:85-87 without setting `output_route`. The
   * `LIST_TRY_APPEND` failure at route.c:82-84 is an allocation failure and
   * is not ported.
   * @see lib/pathplan/route.c:Proutespline
   */
  static run(barriers: Edge[], route: Point[], slopes: [Point, Point]): Point[] {
    const state: RouteState = { ops: [], barriers };
    const ev0 = RouteHelper.normv(slopes[0]);
    const ev1 = RouteHelper.normv(slopes[1]);
    state.ops.push(route[0]);
    if (!RouteHelper.reallyRoute(state, route, ev0, ev1)) return [];
    return state.ops;
  }
}

/**
 * Fits a piecewise bezier to `route` inside `barriers`. Returns `[]` exactly
 * where C's `Proutespline` returns -1 (allocation failures aside): when
 * `reallyroutespline` finds no split point for a part it could not fit.
 * Otherwise the result has `3k + 1` points, `k >= 1`.
 * @see lib/pathplan/route.c:Proutespline
 */
export function routeSpline(barriers: Edge[], route: Point[], slopes: [Point, Point]): Point[] {
  return RouteHelper.run(barriers, route, slopes);
}

/** @see lib/pathplan/util.c:Ppolybarriers */
export function polyBarriers(polys: Poly[]): Edge[] {
  const out: Edge[] = [];
  for (const poly of polys) {
    const n = poly.ps.length;
    for (let j = 0; j < n; j++) out.push({ a: poly.ps[j], b: poly.ps[(j + 1) % n] });
  }
  return out;
}

/** @see lib/pathplan/util.c:make_polyline */
export function makePolyline(pts: Point[]): Point[] {
  const out: Point[] = [];
  out.push(pts[0], pts[0]);
  for (let i = 1; i + 1 < pts.length; i++) out.push(pts[i], pts[i], pts[i]);
  out.push(pts[pts.length - 1], pts[pts.length - 1]);
  return out;
}

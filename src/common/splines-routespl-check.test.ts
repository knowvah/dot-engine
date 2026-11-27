// SPDX-License-Identifier: EPL-2.0
/**
 * checkpath's pair repair and end-point clamp on inputs where C's exact
 * statements matter: three errors on one box pair, a NaN box edge or point
 * coordinate, and zeros of opposite sign; and limitBoxes on a NaN sample.
 *
 * No native input is known to reach any of these. The expected values are
 * derived by hand from C's statements (routespl.c:633-669, :707-724,
 * :226-230), each case showing the derivation. For fmin/fmax the semantics
 * are those of the oracle binary: clang compiles both to arm64 `fminnm` /
 * `fmaxnm` in `routesplines_` (checkpath is inlined there; `objdump -d` of
 * the carried 16.1.2 build's libgvc), which return the other operand for a
 * NaN and order -0 below +0.
 *
 * @see lib/common/routespl.c:checkpath
 * @see lib/common/routespl.c:limitBoxes
 */

import { describe, it, expect } from 'vitest';
import { makePort } from '../model/edgeInfo.js';
import type { Box } from '../model/geom.js';
import type { Path } from './types.js';
import { checkPath } from './splines-routespl-check.js';
import { limitBoxes } from './splines-routespl.js';
import { fmax, fmin } from './libm-fminmax.js';

function box(llx: number, lly: number, urx: number, ury: number): Box {
  return { ll: { x: llx, y: lly }, ur: { x: urx, y: ury } };
}

function pathOver(boxes: Box[], s: [number, number], e: [number, number]): Path {
  const start = makePort();
  start.p = { x: s[0], y: s[1] };
  const end = makePort();
  end.p = { x: e[0], y: e[1] };
  return { start, end, nbox: boxes.length, boxes, data: null };
}

describe('fmin / fmax as the oracle computes them', () => {
  it('a NaN operand yields the other operand', () => {
    expect(fmax(Number.NaN, 2)).toBe(2);
    expect(fmax(2, Number.NaN)).toBe(2);
    expect(fmin(Number.NaN, 2)).toBe(2);
    expect(fmin(2, Number.NaN)).toBe(2);
    expect(fmax(Number.NaN, Number.NaN)).toBeNaN();
    expect(fmin(Number.NaN, Number.NaN)).toBeNaN();
  });

  it('orders -0 below +0, whichever operand comes first', () => {
    expect(Object.is(fmax(0, -0), 0)).toBe(true);
    expect(Object.is(fmax(-0, 0), 0)).toBe(true);
    expect(Object.is(fmin(0, -0), -0)).toBe(true);
    expect(Object.is(fmin(-0, 0), -0)).toBe(true);
  });

  it('otherwise returns the larger / smaller', () => {
    expect(fmax(1, 2)).toBe(2);
    expect(fmax(-1, -2)).toBe(-1);
    expect(fmin(1, 2)).toBe(1);
    expect(fmin(Number.NEGATIVE_INFINITY, 5)).toBe(Number.NEGATIVE_INFINITY);
  });
});

describe('checkPath repairs a pair with three errors as C does', () => {
  it('clears each handled flag, so the third error gets its own midpoint', () => {
    // Pair (0, 1): A = (0,0)-(10,10), B = (20,10.2)-(30,10.3).
    //   l = 1 (10 < 20), d = 1 (10 < 10.2); errs = 2.
    //   first error l: swap A.UR.x and B.LL.x -> A.UR.x = 20, B.LL.x = 10.
    //   j = 0, d: xy = (10 + 10.2) / 2 + 0.5; A.UR.y = B.LL.y = xy (~10.6).
    //   B is now (10, ~10.6)-(30, 10.3): its LL.y is above its UR.y, and
    //   nothing re-checks it (C tests only bb, before the repair).
    //   overlap: x 10, y 0 (A.UR.y <= B.LL.y): no trim.
    // Pair (1, 2): C = (40,10.4)-(50,10.5).
    //   l = 1 (30 < 40), d = 1 (10.3 < 10.4), u = 1 (~10.6 > 10.5); errs = 3.
    //   first error l: swap -> B.UR.x = 40, C.LL.x = 30.
    //   j = 0, d: xy = (10.3 + 10.4) / 2 + 0.5; B.UR.y = C.LL.y = xy; d = 0.
    //   j = 1, u: xy = (B.LL.y + 10.5) / 2 + 0.5; B.LL.y = C.UR.y = xy; u = 0.
    //   overlap: x 10, y 0 (B.UR.y <= C.LL.y): no trim.
    // Without `d = 0` the j = 1 pass would repeat d and never reach u.
    const yAB = (10 + 10.2) / 2 + 0.5;
    const dBC = (10.3 + 10.4) / 2 + 0.5;
    const uBC = (yAB + 10.5) / 2 + 0.5;
    const boxes = [box(0, 0, 10, 10), box(20, 10.2, 30, 10.3), box(40, 10.4, 50, 10.5)];
    const pp = pathOver(boxes, [5, 5], [45, 10.45]);
    expect(checkPath(pp.nbox, boxes, pp)).toBe(false);
    expect(boxes).toEqual([
      box(0, 0, 20, yAB),
      box(10, uBC, 40, dBC),
      box(30, dBC, 50, uBC),
    ]);
    // The end point (45, 10.45) lies below the repaired last box: clamped up.
    expect(pp.end.p).toEqual({ x: 45, y: dBC });
    expect(pp.start.p).toEqual({ x: 5, y: 5 });
  });
});

describe('checkPath measures overlap as C does when an edge is NaN', () => {
  it('falls through to `i1 - j0` once `i0 <= j1` fails', () => {
    // A = (0,0)-(10,10), B = (-5,5)-(NaN,20). No LL > UR test holds for a
    // NaN, and no pair error either (errs = 0).
    // x: overlap(0, 10, -5, NaN): neither early return, no subsumption;
    //   `j0 <= i0 && i0 <= j1` is false for the NaN, so C returns the last
    //   line, i1 - j0 = 15 (its assert is compiled out: the oracle is a
    //   Release build, -DNDEBUG).
    // y: overlap(0, 10, 5, 20) = i1 - j0 = 5.
    // Both positive and xoverlap >= yoverlap: the y branch. A (10 tall) is
    // not taller than B (15), so space comes from B; A.UR.y < B.UR.y, so
    // B.LL.y = A.UR.y = 10.
    const boxes = [box(0, 0, 10, 10), box(-5, 5, Number.NaN, 20)];
    const pp = pathOver(boxes, [5, 5], [-2, 15]);
    expect(checkPath(pp.nbox, boxes, pp)).toBe(false);
    expect(boxes[0]).toEqual(box(0, 0, 10, 10));
    expect(boxes[1].ll).toEqual({ x: -5, y: 10 });
    expect(boxes[1].ur.x).toBeNaN();
    expect(boxes[1].ur.y).toBe(20);
    expect(pp.end.p).toEqual({ x: -2, y: 15 });
  });
});

describe('checkPath clamps the end points with fmax then fmin', () => {
  it('a NaN coordinate takes the box edge once the other is outside', () => {
    // start (NaN, 100) against box 0 (2,0)-(8,10): `p.y > UR.y` holds, so
    //   p.x = fmin(fmax(NaN, 2), 8) = 2;  p.y = fmin(fmax(100, 0), 10) = 10.
    // end (5, NaN) against the last box (2,10)-(8,20): no comparison with a
    //   NaN holds and x is inside, so C leaves the point alone.
    const boxes = [box(2, 0, 8, 10), box(2, 10, 8, 20)];
    const pp = pathOver(boxes, [Number.NaN, 100], [5, Number.NaN]);
    expect(checkPath(pp.nbox, boxes, pp)).toBe(false);
    expect(pp.start.p).toEqual({ x: 2, y: 10 });
    expect(pp.end.p.x).toBe(5);
    expect(pp.end.p.y).toBeNaN();
  });

  it('keeps +0 against a -0 box edge, and lifts -0 to a +0 edge', () => {
    // start (+0, 100), box 0 LL.x = -0: fmax(+0, -0) = +0, fmin(+0, 8) = +0.
    // end (-0, 100), last box LL.x = +0:  fmax(-0, +0) = +0, fmin(+0, 8) = +0.
    const boxes = [box(-0, 0, 8, 10), box(0, 10, 8, 20)];
    const pp = pathOver(boxes, [0, 100], [-0, 100]);
    expect(checkPath(pp.nbox, boxes, pp)).toBe(false);
    expect(Object.is(pp.start.p.x, 0)).toBe(true);
    expect(pp.start.p.y).toBe(10);
    expect(Object.is(pp.end.p.x, 0)).toBe(true);
    expect(pp.end.p.y).toBe(20);
  });

  it('leaves a point inside its box untouched', () => {
    const boxes = [box(2, 0, 8, 10)];
    const pp = pathOver(boxes, [3, 4], [7, 9]);
    checkPath(pp.nbox, boxes, pp);
    expect(pp.start.p).toEqual({ x: 3, y: 4 });
    expect(pp.end.p).toEqual({ x: 7, y: 9 });
  });
});

describe('limitBoxes on a NaN sample', () => {
  it('leaves the extents alone, as C\'s fmin / fmax do', () => {
    // C: LL.x = fmin(LL.x, NaN) = LL.x; UR.x = fmax(UR.x, NaN) = UR.x. The
    // port's `<` / `>` updates agree: no comparison with a NaN holds. (They
    // would differ from fminnm / fmaxnm only for a box that sees samples of
    // both zero signs, which the port's fma cannot produce.)
    const nan = Number.NaN;
    const pps = [{ x: nan, y: 0 }, { x: nan, y: 1 }, { x: nan, y: 2 }, { x: nan, y: 3 }];
    const boxes = [box(Number.MAX_VALUE, -1, -Number.MAX_VALUE, 7)];
    limitBoxes(boxes, 1, pps, pps.length, 2);
    expect(boxes[0]).toEqual(box(Number.MAX_VALUE, -1, -Number.MAX_VALUE, 7));
  });
});

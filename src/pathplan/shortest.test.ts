// SPDX-License-Identifier: EPL-2.0
/**
 * prerror messages of Pshortestpath, and end points with rounding errors.
 * @see lib/pathplan/shortest.c:Pshortestpath
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { shortestPath } from './index.js';
import { ShortestHelper } from './shortest.js';
import type { Point, Poly } from './types.js';

const pt = (x: number, y: number): Point => ({ x, y });
const SQUARE: Poly = { ps: [pt(0, 0), pt(10, 0), pt(10, 10), pt(0, 10)] };

const MSG_SRC = 'source point not in any triangle';
const MSG_DST = 'destination point not in any triangle';
const MSG_PATH = 'cannot find triangle path';
const MSG_TRI = 'triangulation failed';

afterEach(() => vi.restoreAllMocks());

describe('shortestPath / prerror messages', () => {
  it('warns when the source is in no triangle and returns null', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath(SQUARE, [pt(-1, 5), pt(5, 5)])).toBeNull();
    expect(warn.mock.calls).toEqual([[MSG_SRC]]);
  });

  it('warns when the destination is in no triangle and returns null', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath(SQUARE, [pt(5, 5), pt(15, 5)])).toBeNull();
    expect(warn.mock.calls).toEqual([[MSG_DST]]);
  });

  it('warns once for the source when both points are outside', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath(SQUARE, [pt(-1, 5), pt(15, 5)])).toBeNull();
    expect(warn.mock.calls).toEqual([[MSG_SRC]]);
  });

  it('prints nothing on a successful path', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath(SQUARE, [pt(1, 1), pt(9, 9)])).toEqual([pt(1, 1), pt(9, 9)]);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('shortestPath / partial triangulation', () => {
  // Self-touching polygon: ear clipping dead-ends, leaving disconnected triangles.
  const BROKEN: Poly = {
    ps: [pt(0, 7), pt(1, 2), pt(1, 9), pt(2, 1), pt(9, 7), pt(4, 0), pt(1, 2)],
  };

  it('warns "cannot find triangle path" and returns the straight line', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath(BROKEN, [pt(5, 7), pt(1, 3)])).toEqual([pt(5, 7), pt(1, 3)]);
    expect(warn.mock.calls).toEqual([[MSG_TRI], [MSG_PATH]]);
  });
});

// Port of tests/shortestpath_rounding.c (graphviz!5265, upstream commit
// 0becf6e8b), which passes on the carried oracle.
describe('shortestPath / coordinates with rounding errors', () => {
  const MIDDLE = pt(50, 50);

  /** Check that the route from one point to another in a polygon has these points. */
  function check(ps: Point[], from: Point, to: Point, expected: Point[]): void {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath({ ps }, [from, to])).toEqual(expected);
    expect(warn).not.toHaveBeenCalled();
  }

  /** Check that the source point is taken to be outside of a polygon. */
  function checkOutside(ps: Point[], from: Point, to: Point): void {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(shortestPath({ ps }, [from, to])).toBeNull();
    expect(warn.mock.calls).toEqual([[MSG_SRC]]);
  }

  it('takes an end point that a rounding error puts left of the square', () => {
    const square = [pt(0, 0), pt(0, 100), pt(100, 100), pt(100, 0)];
    const left = pt(-1e-14, 50);
    check(square, left, MIDDLE, [left, MIDDLE]);
    check(square, MIDDLE, left, [MIDDLE, left]);
  });

  const BENT = [pt(0, 0), pt(-1e-14, 50), pt(0, 100), pt(100, 100), pt(100, 0)];

  it('routes in a polygon with a left side that a rounding error bends', () => {
    check(BENT, pt(10, 10), pt(90, 90), [pt(10, 10), pt(90, 90)]);
  });

  it('rejects a point in line with that side, but far away from it', () => {
    checkOutside(BENT, pt(0, 500), pt(90, 90));
  });

  it('takes an end point on the straight part of a bent side', () => {
    const bent = [pt(0, 0), pt(-1e-14, 50), pt(0, 100), pt(0, 200), pt(100, 200), pt(100, 0)];
    const left = pt(-1e-14, 150);
    const to = pt(90, 10);
    check(bent, left, to, [left, to]);
    check(bent, to, left, [to, left]);
  });

  const SMALL = [
    pt(0, 0), pt(0, 0.01), pt(0.005, 0.01), pt(0.005, 0.005), pt(0.01, 0.005), pt(0.01, 0),
  ];

  it('routes around the corner of a polygon that is small, but not by rounding', () => {
    const from = pt(0.0025, 0.0095);
    const to = pt(0.0095, 0.0025);
    check(SMALL, from, to, [from, SMALL[3], to]);
  });

  it('rejects a point outside of the small polygon', () => {
    checkOutside(SMALL, pt(0.02, 0.02), pt(0.0095, 0.0025));
  });
});

// Every value below was printed by lib/pathplan/shortest.c of the carried
// oracle's source, compiled into a harness with the oracle's flags.
describe('findtri (shortest.c)', () => {
  const [A, B, C, D] = SQUARE.ps.map((pp) => ({ pp, link: null }));
  const lower = () => ShortestHelper.buildTri(A, B, C);
  const upper = () => ShortestHelper.buildTri(C, D, A);

  it('takes a point just under 1e-6 away, and refuses one just over', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const inside = pt(5, 5);
    const near = [pt(-9e-7, 5), pt(10 + 9e-7, 5)];
    expect(shortestPath(SQUARE, [near[0], inside])).toEqual([near[0], inside]);
    expect(shortestPath(SQUARE, [inside, near[1]])).toEqual([inside, near[1]]);
    expect(warn).not.toHaveBeenCalled();
    expect(shortestPath(SQUARE, [pt(-1.1e-6, 5), inside])).toBeNull();
    expect(shortestPath(SQUARE, [inside, pt(10 + 1.1e-6, 5)])).toBeNull();
    expect(warn.mock.calls).toEqual([[MSG_SRC], [MSG_DST]]);
  });

  it('takes the triangle that has the point, else the nearest one', () => {
    expect(ShortestHelper.findTri([lower(), upper()], pt(8, 2))).toBe(0);
    expect(ShortestHelper.findTri([upper(), lower()], pt(8, 2))).toBe(1);
    expect(ShortestHelper.findTri([lower(), upper()], pt(-1e-9, 5))).toBe(1);
    expect(ShortestHelper.findTri([upper(), lower()], pt(-1e-9, 5))).toBe(0);
  });

  it('takes the nearest triangle, not the first one that is close enough', () => {
    const at = (x: number) => {
      const [a, b, c] = [pt(x, 0), pt(x, 10), pt(10, 5)].map((pp) => ({ pp, link: null }));
      return ShortestHelper.buildTri(a, b, c);
    };
    expect(ShortestHelper.findTri([at(5e-7), at(1e-9)], pt(0, 5))).toBe(1);
    expect(ShortestHelper.findTri([at(1e-9), at(5e-7)], pt(0, 5))).toBe(0);
  });

  it('routes from and to a point outside by rounding around a corner', () => {
    const bend = pt(5, 5);
    const ps = [pt(0, 0), pt(0, 10), pt(5, 10), bend, pt(10, 5), pt(10, 0)];
    const left = pt(-1e-9, 9);
    const to = pt(9, 4);
    expect(shortestPath({ ps }, [left, to])).toEqual([left, bend, to]);
    expect(shortestPath({ ps }, [to, left])).toEqual([to, bend, left]);
  });

  it('takes the first of two equally near triangles', () => {
    const corner = pt(-1e-9, -1e-9);
    expect(ShortestHelper.findTri([lower(), upper()], corner)).toBe(0);
    expect(ShortestHelper.findTri([upper(), lower()], corner)).toBe(0);
  });
});

describe('segdist2 (shortest.c)', () => {
  const { segDist2 } = ShortestHelper;

  it('measures to the point of a zero-length segment', () => {
    expect(segDist2(pt(3, 4), pt(3, 4), pt(0, 0))).toBe(25);
  });

  it('measures to the nearer end beyond either end, and to the line between', () => {
    expect(segDist2(pt(0, 0), pt(10, 0), pt(-3, 4))).toBe(25);
    expect(segDist2(pt(0, 0), pt(10, 0), pt(14, 3))).toBe(25);
    expect(segDist2(pt(0, 0), pt(10, 0), pt(5, 2))).toBe(4);
  });

  // Rounding every product gives 3.2311742677852644e-27 and 0.
  it('fuses the products that clang fuses', () => {
    expect(segDist2(pt(837.86, 162.14), pt(732.09, 12.94), pt(741.71506999999997, 26.517200000000003)))
      .toBe(1.8175355256292112e-27);
    expect(segDist2(pt(454.11, 399.96), pt(292.9, 586.83), pt(375.92314999999996, 490.59195)))
      .toBe(3.2311742677852644e-27);
  });
});

// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { incircle, orient2d } from './predicates.js';

type Point = readonly [number, number];

const orientation = (...p: [Point, Point, Point]): number =>
  Math.sign(orient2d({ x: p.map((q) => q[0]), y: p.map((q) => q[1]) }, 0, 1, 2)) + 0;
const inCircle = (...p: [Point, Point, Point, Point]): number =>
  Math.sign(incircle({ x: p.map((q) => q[0]), y: p.map((q) => q[1]) }, [0, 1, 2, 3])) + 0;

/** The double next to `v`: larger for `step` 1, smaller for -1. */
function nextAfter(v: number, step: 1 | -1): number {
  const value = new Float64Array([v]);
  const bits = new BigInt64Array(value.buffer);
  bits[0] = bits[0]! + BigInt(v > 0 ? step : -step);
  return value[0]!;
}

/** @see lib/neatogen/test_predicates.c */
describe('orient2d', () => {
  it('tells the three orientations apart', () => {
    expect(orientation([0, 0], [1, 0], [0, 1])).toBe(1);
    expect(orientation([0, 0], [1, 0], [0, -1])).toBe(-1);
    expect(orientation([0, 0], [1, 0], [2, 0])).toBe(0);
  });

  it('is exact for points one unit in the last place apart', () => {
    const ulp = 2 ** -53;
    for (let i = 0; i < 64; i++) {
      for (let j = 0; j < 64; j++) {
        // the determinant is 12 (a.y - a.x), so its sign is that of j - i
        expect(orientation([0.5 + i * ulp, 0.5 + j * ulp], [12, 12], [24, 24])).toBe(Math.sign(j - i));
      }
    }
  });
});

describe('incircle', () => {
  it('tells inside, outside and on the circle apart', () => {
    const corners = [[5, 0], [0, 5], [-5, 0]] as const;
    expect(inCircle(...corners, [0, 0])).toBe(1);
    expect(inCircle(...corners, [6, 0])).toBe(-1);
    expect(inCircle(...corners, [3, -4])).toBe(0);
    expect(inCircle(...corners, [-4, -3])).toBe(0);
  });

  it.each([
    [0.1, 0.3, 0.7, 1.9],
    [1e-3, 1e3, 2e5, 2e5 + 0.1],
    [-7.7, 123.456, -1e-9, 3.3],
  ])('is exact for the corners of the rectangle %d to %d by %d to %d', (x0, x1, y0, y1) => {
    const corners = [[x0, y0], [x1, y0], [x1, y1]] as const;
    expect(inCircle(...corners, [x0, y1])).toBe(0);
    expect(inCircle(...corners, [nextAfter(x0, 1), y1])).toBe(1);
    expect(inCircle(...corners, [nextAfter(x0, -1), y1])).toBe(-1);
    expect(inCircle(corners[0], corners[2], corners[1], [nextAfter(x0, 1), y1])).toBe(-1);
  });
});

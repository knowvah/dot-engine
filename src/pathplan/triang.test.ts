// SPDX-License-Identifier: EPL-2.0
/**
 * The sign of `area2`, and `intersects`. Every value was printed by
 * lib/pathplan/{shortest,triang}.c of the carried 16.1.3 oracle's source,
 * compiled into a harness and linked with its libpathplan.
 * @see lib/pathplan/triang.c
 */

import { describe, expect, it } from 'vitest';
import { area2Sign, TriangHelper } from './triang.js';
import type { Point } from './types.js';

const pt = (x: number, y: number): Point => ({ x, y });

describe('area2Sign: fcmp(area2(a, b, c), 0)', () => {
  it('is 0 on the line, 1 and -1 on its two sides', () => {
    expect(area2Sign(pt(0, 0), pt(5, 5), pt(10, 10))).toBe(0);
    expect(area2Sign(pt(0, 0), pt(10, 0), pt(5, 1))).toBe(1);
    expect(area2Sign(pt(0, 0), pt(10, 0), pt(5, -1))).toBe(-1);
  });

  // Both products are equal once rounded, so the plain difference is 0. The
  // fused one is the rounding error of the second product.
  it.each([
    [pt(837.86, 162.14), pt(732.09, 12.94), -1],
    [pt(732.09, 12.94), pt(837.86, 162.14), -1],
    [pt(454.11, 399.96), pt(292.9, 586.83), 1],
    [pt(292.9, 586.83), pt(454.11, 399.96), 1],
  ])('has the fused sign for an end of the segment itself (%o, %o)', (a, b, sign) => {
    expect(area2Sign(a, b, a)).toBe(sign);
  });

  it('is 0 for NaN', () => {
    expect(area2Sign(pt(NaN, 0), pt(10, 0), pt(5, 1))).toBe(0);
  });
});

describe('intersects', () => {
  it.each([
    ['a proper cross', pt(0, 0), pt(10, 10), pt(0, 10), pt(10, 0), true],
    ['both ends on one side', pt(0, 0), pt(10, 0), pt(2, 1), pt(8, 5), false],
    ['a cross beyond the end', pt(0, 0), pt(10, 0), pt(20, -5), pt(20, 5), false],
    ['an end on the other segment', pt(0, 0), pt(10, 0), pt(5, 0), pt(5, 5), true],
    ['an end on its line only', pt(0, 0), pt(10, 0), pt(15, 0), pt(15, 5), false],
    ['collinear, overlapping', pt(0, 0), pt(10, 0), pt(5, 0), pt(15, 0), true],
    ['collinear, apart', pt(0, 0), pt(10, 0), pt(11, 0), pt(15, 0), false],
    ['collinear, contained', pt(4, 0), pt(6, 0), pt(0, 0), pt(10, 0), true],
    ['a shared end', pt(0, 0), pt(10, 0), pt(10, 0), pt(15, 5), true],
  ])('%s', (_what, a, b, c, d, expected) => {
    expect(TriangHelper.intersects(a, b, c, d)).toBe(expected);
  });
});

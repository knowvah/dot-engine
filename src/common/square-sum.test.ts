// SPDX-License-Identifier: EPL-2.0
/**
 * `for (i < n) sum += v[i] * v[i]` compiled by the oracle's clang at -O3 (arm64) and
 * printed with %.17g. The inputs for 7 and 9 terms are ones where rounding every
 * product gives another sum; 8 and 16 terms are the same either way, because no
 * term of a full round is fused.
 */

import { describe, expect, it } from 'vitest';
import { ALL_FUSED, squareDistance, squareSum, unfusedTerms } from './square-sum.js';

const SEVEN = [68.67, 9.56, 33.03, 82.28, 45.9, 51.65, 69.12];
const EIGHT = [8.48, 74.83, 51.94, 12.09, 82.98, 65.78, 61.62, 60.45];
const NINE = [15.06, 6.26, 68.23, 85.66, 9.44, 24.61, 66.2, 46.55, 70.11];
const SIXTEEN = [
  33.02, 64.48, 76.6, 68.22, 3.71, 87.37, 37.24, 77.75, 12.3, 5.26, 66.28, 56.33, 59.42, 65.22, 76.29, 83.87,
];
const SUMS: [number, number[], number, number][] = [
  // terms, values, native's sum, the sum with every product rounded
  [0, [5], 0, 0],
  [1, [83.65], 6997.3225000000011, 6997.3225000000011],
  [7, SEVEN, 22220.048699999999, 22220.048700000003],
  [8, EIGHT, 27179.286699999997, 27179.286699999997],
  [9, NINE, 24418.48, 24418.479999999996],
  [16, SIXTEEN, 59232.470999999998, 59232.470999999998],
];

describe('a sum of squares as the oracle runs it', () => {
  it.each(SUMS)('squareSum of %d terms', (n, v, want, rounded) => {
    expect(squareSum(v, n)).toBe(want);
    expect(v.slice(0, n).reduce((s, x) => s + x * x, 0)).toBe(rounded);
  });

  it.each(SUMS)('squareDistance from the origin of %d terms', (n, v, want) => {
    const origin = new Array<number>(n + 2).fill(0);
    expect(squareDistance([9, 9, ...v], 2, origin, 1, n)).toBe(want);
  });

  it('unfusedTerms is the part in full rounds, none for a scalar loop', () => {
    expect([0, 3, 4, 11].map((n) => unfusedTerms(n, 4))).toEqual([0, 0, 4, 8]);
    expect(unfusedTerms(11, ALL_FUSED)).toBe(0);
  });
});

// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import { checkZivPrecision, libmAtan2, MAX_ZIV_W, shiftRoundHalfEven } from './libm-atan2.js';
import { InternalError } from '../errors.js';
import { ATAN2_SPECIAL_VECTORS, ATAN2_VECTORS } from '../../test/helpers/atan2-vectors.js';
import { parseHexFloat } from '../../test/helpers/hexfloat.js';

/** The smallest normal double, 2^-1022. */
const MIN_NORMAL = 2 ** -1022;
/** The smallest subnormal double, 2^-1074. */
const MIN_SUBNORMAL = 2 ** -1074;

describe('libmAtan2 (correctly rounded atan2)', () => {
  it.each(ATAN2_VECTORS)('atan2(%s, %s) = %s', (y, x, r) => {
    expect(libmAtan2(parseHexFloat(y), parseHexFloat(x))).toBe(parseHexFloat(r));
  });

  // libmAtan2 delegates these operands to Math.atan2, so the first assertion
  // holds by construction; the second pins that the delegation is valid.
  it.each(ATAN2_SPECIAL_VECTORS)('special atan2(%s, %s) = %s (Annex F, native)', (y, x, r) => {
    const [yv, xv, rv] = [parseHexFloat(y), parseHexFloat(x), parseHexFloat(r)];
    expect(libmAtan2(yv, xv)).toBe(rv);
    expect(Math.atan2(yv, xv)).toBe(rv);
  });

  it('returns the libm value where V8 misses it (conc_slope input of #301)', () => {
    // macOS libm and python3 math.atan2 give -1.6256969681524167; V8 is one ulp off.
    expect(libmAtan2(-72, -3.956822370393837)).toBe(-1.6256969681524167);
    expect(Math.atan2(-72, -3.956822370393837)).toBe(-1.625696968152417);
  });

  it('rounds a subnormal result once, on the subnormal grid', () => {
    const r = libmAtan2(MIN_NORMAL, 3);
    expect(r).toBe(parseHexFloat('0x0.5555555555555p-1022'));
    expect(r < MIN_NORMAL).toBe(true);
    // atan(1.5 * 2^-1074) lies just below the grid midpoint 1.5 * 2^-1074.
    // Rounding to 53 bits first lands on the midpoint and then ties to even
    // (2^-1073, which macOS libm and V8 return); rounding once gives 2^-1074.
    expect(libmAtan2(3 * MIN_SUBNORMAL, 2)).toBe(MIN_SUBNORMAL);
    expect(Math.atan2(3 * MIN_SUBNORMAL, 2)).toBe(2 * MIN_SUBNORMAL);
    expect(libmAtan2(MIN_SUBNORMAL, 2)).toBe(0);
    expect(libmAtan2(-MIN_SUBNORMAL, 2)).toBe(-0);
  });

  it('is odd in y on the |y| = |x| diagonals of all four quadrants', () => {
    expect(libmAtan2(1, 1)).toBe(Math.PI / 4);
    expect(libmAtan2(-1, 1)).toBe(-Math.PI / 4);
    expect(libmAtan2(1, -1)).toBe(2.356194490192345);
    expect(libmAtan2(-1, -1)).toBe(-2.356194490192345);
  });

  it('returns Math.atan2 on the axes (zero operands are delegated)', () => {
    expect(libmAtan2(5, 0)).toBe(Math.PI / 2);
    expect(libmAtan2(0, -5)).toBe(Math.PI);
  });
});

describe('shiftRoundHalfEven (m / 2^shift, nearest, ties to even)', () => {
  it.each([
    [0b1011n, 2, 0b11n], // 2.75: above the midpoint, up
    [0b1001n, 2, 0b10n], // 2.25: below the midpoint, down
    [0b1010n, 2, 0b10n], // 2.5: tie, kept is even, stays
    [0b1110n, 2, 0b100n], // 3.5: tie, kept is odd, up to even
    [0b1100n, 2, 0b11n], // 3: exact
  ])('%s / 2^%s = %s', (m, shift, r) => {
    expect(shiftRoundHalfEven(m, shift)).toBe(r);
  });
});

describe('checkZivPrecision (the Ziv loop cap)', () => {
  it('accepts w up to MAX_ZIV_W', () => {
    expect(checkZivPrecision(MAX_ZIV_W, 1, 3)).toBeUndefined();
  });

  it('throws InternalError naming the operands past MAX_ZIV_W', () => {
    expect(() => checkZivPrecision(MAX_ZIV_W + 64, 1, 3)).toThrow(InternalError);
    expect(() => checkZivPrecision(MAX_ZIV_W + 64, 1, 3)).toThrow(
      `libmAtan2: rounding test unresolved at ${MAX_ZIV_W + 64} bits for atan(1/3)`,
    );
  });
});

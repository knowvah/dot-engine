// SPDX-License-Identifier: EPL-2.0

/**
 * C fmin / fmax as arm64 `fminnm` / `fmaxnm` compute them. The expected values
 * are the hardware's (plans/issue-336-fma-contraction/harness/fma-ref.c).
 */

import { describe, expect, it } from 'vitest';
import { fmax, fmin } from './libm-fminmax.js';

describe('fmin / fmax on arm64', () => {
  it('order ordinary numbers and infinities', () => {
    expect(fmax(1, 2)).toBe(2);
    expect(fmax(2, 1)).toBe(2);
    expect(fmin(1, 2)).toBe(1);
    expect(fmin(2, 1)).toBe(1);
    expect(fmax(-Infinity, 3)).toBe(3);
    expect(fmin(Infinity, 3)).toBe(3);
  });

  it('return the other operand for one NaN, in either position', () => {
    expect(fmax(NaN, 2)).toBe(2);
    expect(fmax(2, NaN)).toBe(2);
    expect(fmin(NaN, 2)).toBe(2);
    expect(fmin(2, NaN)).toBe(2);
    expect(fmax(NaN, NaN)).toBe(NaN);
    expect(fmin(NaN, NaN)).toBe(NaN);
  });

  it('order -0 below +0 in either position', () => {
    expect(fmax(-0, 0)).toBe(0);
    expect(fmax(0, -0)).toBe(0);
    expect(fmin(-0, 0)).toBe(-0);
    expect(fmin(0, -0)).toBe(-0);
  });
});

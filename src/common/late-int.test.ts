// SPDX-License-Identifier: EPL-2.0
import { describe, it, expect } from 'vitest';
import { lateInt } from './late-int.js';

/** @see lib/common/utils.c:late_int */
describe('lateInt', () => {
  it.each([
    ['a missing attribute', undefined, 7],
    ['an empty one', '', 7],
    ['no number', 'abc', 7],
    ['INT_MAX', '2147483647', 2147483647],
    ['INT_MAX + 1', '2147483648', 7],
    ['a value past LONG_MAX, which strtol saturates', '99999999999999999999', 7],
    ['a value below the minimum', '1', 2],
    ['a value past LONG_MIN', '-99999999999999999999', 2],
    ['a numeric prefix after white space', ' 12abc', 12],
  ])('reads %s', (_what, s, expected) => {
    expect(lateInt(s, 7, 2)).toBe(expected);
  });

  it('does not clamp the default to the minimum', () => {
    expect(lateInt('abc', -1, 1)).toBe(-1);
    expect(lateInt('3000000000', -1, 1)).toBe(-1);
  });
});

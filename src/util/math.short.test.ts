// SPDX-License-Identifier: EPL-2.0
import { describe, it, expect } from 'vitest';
import { toShort } from './math.js';

describe('toShort: an int assigned to a C short', () => {
  it.each([
    [32767, 32767], [32768, -32768], [33000, -32536], [66000, 464], [-32769, 32767], [0, 0],
  ])('%d is %d', (v, expected) => {
    expect(toShort(v)).toBe(expected);
  });
});

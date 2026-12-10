// SPDX-License-Identifier: EPL-2.0
/**
 * scanCommaDoubles models `sscanf(s, "%lf,%lf…")`. Expected values are what
 * the platform libc's sscanf returned on the same strings (a C probe,
 * `sscanf(s, "%lf,%lf%n", …)`, run 2026-12-10): the count of conversions,
 * the values, and `%n` (the offset after the last value) on a full match.
 * An empty string is sscanf's EOF (-1): no value read either way.
 * @see lib/common/emit.c:init_job_viewport
 * @see lib/neatogen/neatoinit.c:user_pos
 */
import { describe, expect, it } from 'vitest';
import { scanCommaDoubles } from './scan-doubles.js';

const FULL: readonly (readonly [s: string, vals: number[], pos: number])[] = [
  ['.5,1', [0.5, 1], 4],
  ['+1,2', [1, 2], 4],
  ['1e2,3', [100, 3], 5],
  ['0x1p3,1', [8, 1], 7],
  ['-1.5,-2.5e-1', [-1.5, -0.25], 12],
  [' 1, 2', [1, 2], 5], // %lf skips leading whitespace
  ['1,2x', [1, 2], 3], // trailing text is the %c's business
  ['inf,-inf', [Infinity, -Infinity], 8],
];

const PARTIAL: readonly (readonly [s: string, vals: number[]])[] = [
  ['1 ,2', [1]], // the literal ',' skips no whitespace
  ['1', [1]],
  ['1,,2', [1]],
  ['abc', []],
  ['', []],
];

describe('scanCommaDoubles equals libc sscanf("%lf,%lf")', () => {
  it.each(FULL)('%j reads both values', (s, vals, pos) => {
    expect(scanCommaDoubles(s, 2)).toEqual({ vals, pos });
  });

  it.each(PARTIAL)('%j stops at the first mismatch', (s, vals) => {
    expect(scanCommaDoubles(s, 2).vals).toEqual(vals);
  });

  it('reads four values and stops at max, leaving the %c character', () => {
    const s = '1,2,3,4!';
    const r = scanCommaDoubles(s, 4);
    expect(r).toEqual({ vals: [1, 2, 3, 4], pos: 7 });
    expect(s[r.pos]).toBe('!');
  });
});

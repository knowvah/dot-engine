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
import { atof, getDouble, lateDouble, scanCommaDoubles, scanDoubles } from './scan-doubles.js';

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

// Expected values: sscanf(s, "%lf%lf%lf%lf", ...), atof and the C functions named,
// run on the same strings.
describe('scanDoubles equals libc sscanf("%lf%lf...")', () => {
  it.each([
    ['', []],
    ['  ', []],
    ['1 2 x 3', [1, 2]],
    ['1 2 3 4 5', [1, 2, 3, 4]],
    ['.1.2', [0.1, 0.2]],
    ['nan 1', [NaN, 1]],
    ['0x1p-1 inf', [0.5, Infinity]],
    ['1,2', [1]],
  ] as [string, number[]][])('%j', (s, vals) => {
    expect(scanDoubles(s, 4)).toEqual(vals);
  });
});

describe('atof', () => {
  it.each([
    ['', 0], ['abc', 0], [' 2.5x', 2.5], ['-3', -3], ['0x.8p0', 0.5], ['-inf', -Infinity], ['nan', NaN],
  ] as [string, number][])('%j is %d', (s, v) => {
    expect(atof(s)).toBe(v);
  });
});

describe('getDouble (input.c:getdouble) keeps the default without a number', () => {
  it.each([
    [undefined, 7], ['', 7], ['x', 7], ['0x1p-1', 0.5], ['-2 q', -2], ['nan', NaN],
  ] as [string | undefined, number][])('%j is %d', (s, v) => {
    expect(getDouble(s, 7)).toBe(v);
  });
});

describe('lateDouble (utils.c:late_double)', () => {
  it.each([
    [undefined, 7], ['', 7], ['x', 7], ['3', 3], ['0x10', 16], ['1.5e1x', 15],
    ['-3', 0.5], ['-inf', 0.5], ['inf', Infinity], ['1e400', Infinity],
    ['nan', NaN], // `rv < minimum` is false
  ] as [string | undefined, number][])('%j is %d with the minimum 0.5', (s, v) => {
    expect(lateDouble(s, 7, 0.5)).toBe(v);
  });

  it('does not bound the default', () => {
    expect(lateDouble('x', -1, 0)).toBe(-1);
  });
});

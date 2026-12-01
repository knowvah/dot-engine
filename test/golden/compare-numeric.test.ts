// SPDX-License-Identifier: EPL-2.0
//
// The one rule for "equal number" in the json, xdot and svg comparators
// (#144, #201): two non-finite values are equal only when they are the same
// kind, and a non-finite value against anything else is an infinite delta.
// The token reader takes C's `inf`, `-inf` and `nan` spellings, also right
// after an svg path command (`Mnan,infC...`, gvrender_core_svg.c svg_bzptarray).

import { describe, test, expect } from 'vitest';
import { extractNumbers, numDelta, tokenValue } from './compare-numeric.js';

describe('numDelta', () => {
  test.each([
    ['NaN, NaN', NaN, NaN],
    ['inf, inf', Infinity, Infinity],
    ['-inf, -inf', -Infinity, -Infinity],
    ['equal finite', 2.5, 2.5],
  ])('%s is 0', (_name, a, b) => {
    expect(numDelta(a, b)).toBe(0);
  });

  test.each([
    ['NaN, finite', NaN, 5],
    ['finite, NaN', 5, NaN],
    ['NaN, inf', NaN, Infinity],
    ['inf, NaN', Infinity, NaN],
    ['inf, -inf', Infinity, -Infinity],
    ['inf, finite', Infinity, 5],
    ['finite, -inf', 5, -Infinity],
  ])('%s is Infinity', (_name, a, b) => {
    expect(numDelta(a, b)).toBe(Infinity);
  });

  test('two finite values give |a - b|', () => {
    expect(numDelta(1, 1.004)).toBe(Math.abs(1 - 1.004));
    expect(numDelta(1.004, 1)).toBe(Math.abs(1.004 - 1));
    expect(numDelta(-3, 4)).toBe(7);
  });

  test('an infinite delta exceeds every tolerance, a NaN one would not', () => {
    expect(numDelta(NaN, 5) > 0.5).toBe(true);
    expect(Math.abs(NaN - 5) > 0.5).toBe(false);
  });
});

describe('tokenValue', () => {
  test.each([
    ['inf', Infinity],
    ['+inf', Infinity],
    ['-inf', -Infinity],
    ['nan', NaN],
    ['-nan', NaN],
    ['+nan', NaN],
    ['12.50', 12.5],
    ['-.5', -0.5],
    ['1e3', 1000],
  ])('%s', (tok, value) => {
    expect(Object.is(tokenValue(tok), value)).toBe(true);
  });
});

describe('extractNumbers', () => {
  test("native 1221 svg's cluster points: ten values, signs kept", () => {
    expect(extractNumbers('inf,-inf inf,nan nan,nan nan,-inf inf,-inf')).toEqual([
      Infinity, -Infinity, Infinity, NaN, NaN, NaN, NaN, -Infinity, Infinity, -Infinity,
    ]);
  });

  test('a non-finite token right after an uppercase path command is read', () => {
    expect(extractNumbers('Mnan,infCinf,-nan 1,2')).toEqual([NaN, Infinity, Infinity, NaN, 1, 2]);
  });

  test('words that hold inf or nan are not numbers', () => {
    expect(extractNumbers('infinity banana nanx')).toEqual([]);
  });

  test('decimal tokens read as before', () => {
    expect(extractNumbers('e,27,-18.5 .25 1e-3 +4.')).toEqual([27, -18.5, 0.25, 0.001, 4]);
  });

  test("native 1221 xdot's cluster bb", () => {
    expect(extractNumbers('inf,inf,nan,nan')).toEqual([Infinity, Infinity, NaN, NaN]);
  });

  test('an empty string has no numbers', () => {
    expect(extractNumbers('')).toEqual([]);
  });
});

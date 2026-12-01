// SPDX-License-Identifier: EPL-2.0
//
// Native svg prints a non-finite coordinate with gvprintdouble's %.02f, which
// gives the tokens `inf`, `-inf` and `nan` (lib/gvc/gvdevice.c gvprintdouble;
// y is negated, so +inf reads `-inf`). The svg comparator reads those tokens
// on both sides and compares non-finite values exactly (#201): same kind
// passes, anything else is a diff. NATIVE_1221 is the carried 16.1.2 oracle's
// own `-Kosage -Tsvg` output for corpus 1221
// (plans/issue-201-comparator-nonfinite/harness/regen.sh).

import { readFileSync } from 'node:fs';
import { describe, test, expect } from 'vitest';
import { compareSvg } from './compare.js';

const NATIVE_1221 = readFileSync(
  new URL('../../plans/issue-201-comparator-nonfinite/harness/out/1221.osage.svg', import.meta.url),
  'utf8',
);
const NATIVE_POINTS = 'points="inf,-inf inf,nan nan,nan nan,-inf inf,-inf"';
/** cluster_2's frame: the second cluster group's polygon. */
const FRAME_POINTS = 'svg/g[1]/g[2]/polygon[1]/@points';
const TOLERANCE = 0.01;
const SVG_NS = 'xmlns="http://www.w3.org/2000/svg"';

/** NATIVE_1221 with cluster_2's frame points replaced. */
function withPoints(points: string): string {
  expect(NATIVE_1221).toContain(NATIVE_POINTS);
  return NATIVE_1221.replace(NATIVE_POINTS, `points="${points}"`);
}

/** A one-element document carrying `attrs` on `tag`. */
function doc(tag: string, attrs: string, rootAttrs = ''): string {
  return `<svg ${SVG_NS} ${rootAttrs}><g><${tag} ${attrs}/></g></svg>`;
}

/** The fields of each diff the assertions pin. */
function rows(actual: string, expected: string): unknown[][] {
  return compareSvg(actual, expected, 'deterministic').diffs.map((d) => [
    d.path, d.actual, d.expected, d.delta,
  ]);
}

describe('compareSvg: non-finite tokens', () => {
  test("native's 1221 svg compares equal to itself", () => {
    expect(compareSvg(NATIVE_1221, NATIVE_1221, 'deterministic')).toEqual({ pass: true, diffs: [] });
  });

  test('the same non-finite points written with other separators pass', () => {
    const spaced = withPoints('inf -inf,inf nan,nan nan,nan -inf,inf -inf');
    expect(compareSvg(spaced, NATIVE_1221, 'deterministic')).toEqual({ pass: true, diffs: [] });
  });

  test('emptied non-finite points are a diff on @points', () => {
    const emptied = withPoints('');
    expect(compareSvg(emptied, NATIVE_1221, 'deterministic')).toEqual({
      pass: false,
      diffs: [{
        path: FRAME_POINTS,
        actual: '',
        expected: 'inf,-inf inf,nan nan,nan nan,-inf inf,-inf',
        tolerance: TOLERANCE,
      }],
    });
  });

  test('nan against inf is a diff on that coordinate', () => {
    const swapped = withPoints('inf,-inf inf,inf nan,nan nan,-inf inf,-inf');
    expect(rows(swapped, NATIVE_1221)).toEqual([
      [`${FRAME_POINTS}[3]`, 'Infinity', 'NaN', Infinity],
    ]);
  });

  test('nan against a finite value is a diff, in both directions', () => {
    const finite = withPoints('inf,-inf inf,5 nan,nan nan,-inf inf,-inf');
    expect(rows(finite, NATIVE_1221)).toEqual([[`${FRAME_POINTS}[3]`, '5', 'NaN', Infinity]]);
    expect(rows(NATIVE_1221, finite)).toEqual([[`${FRAME_POINTS}[3]`, 'NaN', '5', Infinity]]);
  });

  test('infinities of opposite sign are a diff', () => {
    const flipped = withPoints('-inf,-inf inf,nan nan,nan nan,-inf inf,-inf');
    expect(rows(flipped, NATIVE_1221)).toEqual([
      [`${FRAME_POINTS}[0]`, '-Infinity', 'Infinity', Infinity],
    ]);
  });

  test('path data: a non-finite number right after the command letter is compared', () => {
    const nanFirst = doc('path', 'd="Mnan,infC1,2 3,4 5,6"');
    const infFirst = doc('path', 'd="Minf,nanC1,2 3,4 5,6"');
    expect(compareSvg(nanFirst, nanFirst, 'deterministic')).toEqual({ pass: true, diffs: [] });
    expect(rows(nanFirst, infFirst)).toEqual([
      ['svg/g[1]/path[1]/@d[0]', 'NaN', 'Infinity', Infinity],
      ['svg/g[1]/path[1]/@d[1]', 'Infinity', 'NaN', Infinity],
    ]);
  });

  test('path data: finite numbers next to non-finite ones keep the tolerance', () => {
    const base = doc('path', 'd="Mnan,infC1,2 3,4 5,6"');
    const near = doc('path', 'd="Mnan,infC1.004,2 3,4 5,6"');
    const far = doc('path', 'd="Mnan,infC1.5,2 3,4 5,6"');
    expect(compareSvg(near, base, 'deterministic')).toEqual({ pass: true, diffs: [] });
    expect(rows(far, base)).toEqual([['svg/g[1]/path[1]/@d[2]', '1.5', '1', 0.5]]);
  });

  test('viewBox: nan against nan passes, nan against inf is a diff', () => {
    const nan = doc('rect', 'x="1"', 'viewBox="0.00 0.00 nan 48.00"');
    const sameNan = doc('rect', 'x="1"', 'viewBox="0 0 nan 48"');
    const inf = doc('rect', 'x="1"', 'viewBox="0.00 0.00 inf 48.00"');
    expect(compareSvg(sameNan, nan, 'deterministic')).toEqual({ pass: true, diffs: [] });
    expect(rows(inf, nan)).toEqual([['svg/@viewBox[2]', 'Infinity', 'NaN', Infinity]]);
  });

  test('transform: a non-finite parameter is compared exactly', () => {
    const nan = doc('rect', 'x="1" transform="rotate(0) translate(nan 44)"');
    const sameNan = doc('rect', 'x="1" transform="rotate(0.0) translate(nan 44.0)"');
    const inf = doc('rect', 'x="1" transform="rotate(0) translate(-inf 44)"');
    expect(compareSvg(sameNan, nan, 'deterministic')).toEqual({ pass: true, diffs: [] });
    expect(rows(inf, nan)).toEqual([
      ['svg/g[1]/rect[1]/@transform[1].param[0]', '-Infinity', 'NaN', Infinity],
    ]);
  });

  test('a single numeric attribute: non-finite text falls to the exact comparison', () => {
    // parseNumber reads `nan` and `inf` as "not a number", so the attribute is
    // compared as text; `Infinity` parses, and reaches numDelta.
    const path = 'svg/g[1]/ellipse[1]/@cx';
    expect(rows(doc('ellipse', 'cx="nan"'), doc('ellipse', 'cx="5"'))).toEqual([
      [path, 'nan', '5', undefined],
    ]);
    expect(rows(doc('ellipse', 'cx="inf"'), doc('ellipse', 'cx="-inf"'))).toEqual([
      [path, 'inf', '-inf', undefined],
    ]);
    expect(rows(doc('ellipse', 'cx="Infinity"'), doc('ellipse', 'cx="5"'))).toEqual([
      [path, 'Infinity', '5', Infinity],
    ]);
    expect(rows(doc('ellipse', 'cx="Infinity"'), doc('ellipse', 'cx="-Infinity"'))).toEqual([
      [path, 'Infinity', '-Infinity', Infinity],
    ]);
  });
});

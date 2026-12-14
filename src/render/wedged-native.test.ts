// SPDX-License-Identifier: EPL-2.0

/**
 * A wedged ellipse against the carried 16.1.3 oracle's output for
 * `digraph { a [shape=ellipse style=wedged fillcolor="red:green:blue"] }`.
 *
 * Two defects used to separate them, neither of them libm: the port's copy of
 * genEllipticPath skipped the last doubling of the curve count (31 points per
 * wedge where C has 55), and xdot's wedges were mirrored in y, because they
 * were built in svg's y-down frame and then mapped again.
 * @see lib/common/ellipse.c:genEllipticPath · lib/common/emit.c:549 wedgedEllipse
 */

import { describe, expect, it } from 'vitest';
import { parse, render } from '../index.js';

const WEDGED_3 = 'digraph { a [shape=ellipse style=wedged fillcolor="red:green:blue"] }';
const WEDGE_POINTS = 55;

describe('wedged fill equals native', () => {
  it('svg', () => {
    const svg = render(parse(WEDGED_3), 'svg', { engine: 'dot' });
    const paths = [...svg.matchAll(/<path fill="(\w+)"[^>]* d="([^"]*)"/g)];
    expect(paths.map((m) => m[1])).toEqual(['red', 'green', 'blue']);
    for (const m of paths) expect(m[2]!.match(/-?[\d.]+,-?[\d.]+/g)).toHaveLength(WEDGE_POINTS);
    expect(paths.map((m) => m[2]!.split(' ').slice(0, 6).join(' '))).toEqual([
      'M27,-18C27,-18 54,-18 54,-18 54,-18.73 53.93,-19.45 53.8,-20.18',
      'M27,-18C27,-18 17.3,-34.8 17.3,-34.8 16.04,-34.47 14.81,-34.09 13.63,-33.64',
      'M27,-18C27,-18 17.3,-1.2 17.3,-1.2 18.32,-0.94 19.36,-0.72 20.42,-0.54',
    ]);
  });

  it('xdot, in its own y-up frame', () => {
    const xdot = render(parse(WEDGED_3), 'xdot', { engine: 'dot' }).replace(/\\\n/g, '');
    const wedges = [...xdot.matchAll(/b (\d+) ([-\d. ]+)/g)];
    expect(wedges.map((m) => Number(m[1]))).toEqual([WEDGE_POINTS, WEDGE_POINTS, WEDGE_POINTS]);
    expect(wedges.map((m) => m[2]!.split(' ').slice(0, 14).join(' '))).toEqual([
      '27 18 27 18 54 18 54 18 54 18.73 53.93 19.45 53.8 20.18',
      '27 18 27 18 17.3 34.8 17.3 34.8 16.04 34.47 14.81 34.09 13.63 33.64',
      '27 18 27 18 17.3 1.2 17.3 1.2 18.32 0.94 19.36 0.72 20.42 0.54',
    ]);
  });
});

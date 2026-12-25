// SPDX-License-Identifier: EPL-2.0

/**
 * neato routes edges with the same end points apart from each other, even if
 * they have to go around a node. Until graphviz!5265 the member corridor's end
 * point was outside of it by a rounding error, and both edges got one path.
 * Expected lines: `echo '<source>' | $DOT -Kneato -n -Tplain` with
 * GVBINDIR=/tmp/ghl1613-carried-all, where DOT is the carried oracle,
 * ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot.
 * @see tests/test_regression.py:test_neato_multi_edge_around_node
 */

import { describe, expect, it } from 'vitest';
import { parse, render } from '../../index.js';

const EXPECTED: Record<string, string[]> = {
  polyline: [
    'edge a b 10 0.64132 0.066044 0.66734 0.048072 0.68434 0.036335 0.68434 0.036335'
      + ' 0.68434 0.036335 1.7639 -0.052168 1.7639 -0.052168 1.7639 -0.052168'
      + ' 2.6372 -0.052168 2.9988 -0.028626 solid black',
    'edge a b 13 0.61619 0.053719 0.65016 0.026069 0.6738 0.0068341 0.6738 0.0068341'
      + ' 0.6738 0.0068341 1.7578 -0.20032 1.7578 -0.20032 1.7578 -0.20032'
      + ' 3.2654 -0.16483 3.2654 -0.16483 3.2654 -0.16483 3.2641 -0.16004'
      + ' 3.2618 -0.1515 solid black',
  ],
  true: [
    'edge a b 10 0.63243 0.062936 0.65292 0.050593 0.67086 0.041147 0.68434 0.036335'
      + ' 1.1377 -0.1256 1.2829 -0.032484 1.7639 -0.052168 2.0289 -0.063013'
      + ' 2.7029 -0.21634 3.0374 -0.08875 solid black',
    'edge a b 13 0.60631 0.050964 0.63312 0.030736 0.65688 0.014713 0.6738 0.0068341'
      + ' 1.1184 -0.20027 1.269 -0.15983 1.7578 -0.20032 2.0918 -0.22798'
      + ' 3.065 -0.43339 3.2654 -0.16483 3.2676 -0.16192 3.2688 -0.15706'
      + ' 3.2691 -0.15056 solid black',
  ],
};

describe('neato multi-edge around a node', () => {
  it.each(Object.keys(EXPECTED))('splines=%s draws two different edges, as native does', (splines) => {
    const source = `digraph { splines=${splines}; `
      + 'a [pos="0,0"]; b [pos="200,0"]; c [pos="100,0"]; a -> b; a -> b }';
    const plain = render(parse(source), 'plain', { engine: 'neato', nop: 1 });
    const edges = plain.split('\n').filter((line) => line.startsWith('edge '));
    expect(edges).toEqual(EXPECTED[splines]);
    expect(edges[0]).not.toBe(edges[1]);
  });
});

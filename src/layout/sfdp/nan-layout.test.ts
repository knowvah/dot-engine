// SPDX-License-Identifier: EPL-2.0

/**
 * sfdp on a layout that is all nan (corpus `2556`, issue #208).
 *
 * `repulsiveforce=100` drives the spring-electrical solver to nan in C and in
 * the port, so every node position is nan. `compute_bb` then keeps its INT_MAX
 * start box, because `fmin` / `fmax` return the other operand on nan, and the
 * plain writer prints `%.5g` of what it is given: `nan` for the positions and
 * -4294967294 / 72 = -5.9652e+07 for the graph size. The expected text is the
 * carried oracle's `-Ksfdp -Tplain` output (graphviz 16.1.2 carried), byte for
 * byte. This was accepted divergence A6b until #208.
 *
 * @see lib/common/utils.c:compute_bb
 * @see lib/common/output.c:printdouble
 */

import { describe, expect, it } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../index.js';

/** graphviz `tests/2556.dot`. */
const SRC_2556 = [
  'digraph {',
  '    graph [',
  '           // dim=3;',
  '           // model="subset";',
  '           overlap=false;',
  '           splines=true;',
  '           K=32;',
  '           repulsiveforce=100;',
  '    ];',
  '    node [',
  '          shape=circle;',
  '    ];',
  '\t0 [label=0]',
  '\t0 -> 3',
  '\t0 -> 9',
  '\t0 -> 12',
  '\t0 -> 13',
  '\t0 -> 24',
  '\t0 -> 58',
  '\t1 [label=1]',
  '\t1 -> 0',
  '\t1 -> 5',
  '\t1 -> 9',
  '\t1 -> 10',
  '\t1 -> 12',
  '\t1 -> 19',
  '\t1 -> 21',
  '\t1 -> 24',
  '\t1 -> 28',
  '\t1 -> 58',
  '\t2 [label=2]',
  '\t2 -> 3',
  '\t2 -> 4',
  '\t2 -> 6',
  '\t2 -> 8',
  '\t2 -> 12',
  '\t2 -> 35',
  '\t2 -> 40',
  '\t2 -> 41',
  '}',
  '',
].join('\n');

/** Native `dot -Ksfdp -Tplain tests/2556.dot`. */
const NATIVE_PLAIN_2556 = [
  'graph 1 -5.9652e+07 -5.9652e+07',
  'node 0 nan nan 0.5 0.5 0 solid circle black lightgrey',
  'node 3 nan nan 0.5 0.5 3 solid circle black lightgrey',
  'node 9 nan nan 0.5 0.5 9 solid circle black lightgrey',
  'node 12 nan nan 0.57482 0.57482 12 solid circle black lightgrey',
  'node 13 nan nan 0.57482 0.57482 13 solid circle black lightgrey',
  'node 24 nan nan 0.57482 0.57482 24 solid circle black lightgrey',
  'node 58 nan nan 0.57482 0.57482 58 solid circle black lightgrey',
  'node 1 nan nan 0.5 0.5 1 solid circle black lightgrey',
  'node 5 nan nan 0.5 0.5 5 solid circle black lightgrey',
  'node 10 nan nan 0.57482 0.57482 10 solid circle black lightgrey',
  'node 19 nan nan 0.57482 0.57482 19 solid circle black lightgrey',
  'node 21 nan nan 0.57482 0.57482 21 solid circle black lightgrey',
  'node 28 nan nan 0.57482 0.57482 28 solid circle black lightgrey',
  'node 2 nan nan 0.5 0.5 2 solid circle black lightgrey',
  'node 4 nan nan 0.5 0.5 4 solid circle black lightgrey',
  'node 6 nan nan 0.5 0.5 6 solid circle black lightgrey',
  'node 8 nan nan 0.5 0.5 8 solid circle black lightgrey',
  'node 35 nan nan 0.57482 0.57482 35 solid circle black lightgrey',
  'node 40 nan nan 0.57482 0.57482 40 solid circle black lightgrey',
  'node 41 nan nan 0.57482 0.57482 41 solid circle black lightgrey',
  'edge 0 3 4 nan nan nan nan nan nan nan nan solid black',
  'edge 0 9 4 nan nan nan nan nan nan nan nan solid black',
  'edge 0 12 4 nan nan nan nan nan nan nan nan solid black',
  'edge 0 13 4 nan nan nan nan nan nan nan nan solid black',
  'edge 0 24 4 nan nan nan nan nan nan nan nan solid black',
  'edge 0 58 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 0 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 9 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 12 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 24 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 58 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 5 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 10 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 19 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 21 4 nan nan nan nan nan nan nan nan solid black',
  'edge 1 28 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 3 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 12 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 4 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 6 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 8 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 35 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 40 4 nan nan nan nan nan nan nan nan solid black',
  'edge 2 41 4 nan nan nan nan nan nan nan nan solid black',
  'stop',
  '',
].join('\n');

/** Nodes in 2556: every one of them is at nan. */
const NODE_COUNT_2556 = 20;

describe('sfdp: an all-nan layout (corpus 2556)', () => {
  it('prints native\'s nan positions and INT_MAX graph size in plain', () => {
    expect(render(parse(SRC_2556), 'plain', { engine: 'sfdp' })).toBe(NATIVE_PLAIN_2556);
  });

  it('writes the INT_MAX bb and nan node positions in dot', () => {
    const out = render(parse(SRC_2556), 'dot', { engine: 'sfdp' });
    expect(out).toContain('bb="0,0,-4.295e+09,-4.295e+09"');
    expect(out.match(/pos="nan,nan"/g)).toHaveLength(NODE_COUNT_2556);
  });
});

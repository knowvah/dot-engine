// SPDX-License-Identifier: EPL-2.0

/**
 * `mode=sgd` when a term's two nodes coincide (issue #208).
 *
 * C's sgd has no zero test on the distance (`lib/neatogen/sgd.c:223-225`), so a
 * term whose nodes are at the same point divides by zero and every position
 * the term graph reaches becomes nan. `compute_bb` then keeps its INT_MAX start
 * values (`fmin` / `fmax` return the other operand on nan), and the writers
 * print what they are given. The expected strings are the carried oracle's
 * output (graphviz 16.1.2 carried, `-Kneato`).
 *
 * @see lib/neatogen/sgd.c:sgd
 * @see lib/common/utils.c:compute_bb
 */

import { describe, expect, it } from 'vitest';
import { parse } from '../../parser/index.js';
import { render, type OutputFormat } from '../../index.js';

/** The two nodes start at one point, and the only term joins them. */
const COINCIDENT = 'graph G { mode=sgd; a [pos="0,0"]; b [pos="0,0"]; a -- b; }';

/** The same two nodes, moved apart by their terms with `c` before any a-b term. */
const MOVED_APART = 'graph G { mode=sgd; a [pos="0,0"]; b [pos="0,0"]; c; a -- c; b -- c; }';

const neato = (src: string, format: OutputFormat): string =>
  render(parse(src), format, { engine: 'neato' });

describe('neato mode=sgd: a term whose nodes coincide', () => {
  it('writes native\'s nan positions and INT_MAX bb in dot', () => {
    expect(neato(COINCIDENT, 'dot')).toBe([
      'graph G {',
      '\tgraph [bb="0,0,-4.295e+09,-4.295e+09",',
      '\t\tmode=sgd',
      '\t];',
      '\tnode [label="\\N"];',
      '\ta\t[height=0.5,',
      '\t\tpos="nan,nan",',
      '\t\twidth=0.75];',
      '\tb\t[height=0.5,',
      '\t\tpos="nan,nan",',
      '\t\twidth=0.75];',
      '\ta -- b\t[pos="nan,nan nan,nan nan,nan nan,nan"];',
      '}',
      '',
    ].join('\n'));
  });

  it('draws only the background, over the INT_MAX box, in xdot', () => {
    expect(neato(COINCIDENT, 'xdot')).toBe([
      'graph G {',
      '\tgraph [_draw_="c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 -4294967294 -4294967294 -4294967294 -4294967294 0 ",',
      '\t\tbb="0,0,-4.295e+09,-4.295e+09",',
      '\t\tmode=sgd,',
      '\t\txdotversion=1.7',
      '\t];',
      '\tnode [label="\\N"];',
      '\ta\t[height=0.5,',
      '\t\tpos="nan,nan",',
      '\t\twidth=0.75];',
      '\tb\t[height=0.5,',
      '\t\tpos="nan,nan",',
      '\t\twidth=0.75];',
      '\ta -- b\t[pos="nan,nan nan,nan nan,nan nan,nan"];',
      '}',
      '',
    ].join('\n'));
  });

  // `%.5g` of nan is "nan"; the graph line is the INT_MAX bb in inches,
  // -4294967294 / 72 = -5.9652e+07. @see lib/common/output.c:printdouble
  const NATIVE_PLAIN = [
    'graph 1 -5.9652e+07 -5.9652e+07',
    'node a nan nan 0.75 0.5 a solid ellipse black lightgrey',
    'node b nan nan 0.75 0.5 b solid ellipse black lightgrey',
    'edge a b 4 nan nan nan nan nan nan nan nan solid black',
    'stop',
    '',
  ].join('\n');

  it.each(['plain', 'plain-ext'] as const)('prints native\'s nan text in %s', (format) => {
    expect(neato(COINCIDENT, format)).toBe(NATIVE_PLAIN);
  });
});

/**
 * A second, finite component sends the layout through pack. The nan component's
 * box is compute_bb's INT_MAX start box, and its edge reaches pack's fillLine
 * with nan end points, which C converts to `int` 0 (`int x1 = ROUND(p.x)`;
 * the oracle's `fcvtzs w`). Kept as nan, the Bresenham sweep there never ends.
 * @see lib/pack/pack.c:fillLine
 */
describe('neato mode=sgd: a nan component packed beside a finite one', () => {
  const TWO_COMPONENTS = 'graph G { mode=sgd; a [pos="0,0"]; b [pos="0,0"]; a -- b; c -- d; }';

  it('packs as native does: nan nodes, finite bb, in dot', () => {
    expect(neato(TWO_COMPONENTS, 'dot')).toBe([
      'graph G {',
      '\tgraph [bb="0,0,125.21,46.639",',
      '\t\tmode=sgd',
      '\t];',
      '\tnode [label="\\N"];',
      '\ta\t[height=0.5,',
      '\t\tpos="nan,nan",',
      '\t\twidth=0.75];',
      '\tb\t[height=0.5,',
      '\t\tpos="nan,nan",',
      '\t\twidth=0.75];',
      '\tc\t[height=0.5,',
      '\t\tpos="27,28.639",',
      '\t\twidth=0.75];',
      '\td\t[height=0.5,',
      '\t\tpos="98.21,18",',
      '\t\twidth=0.75];',
      '\ta -- b\t[pos="nan,nan nan,nan nan,nan nan,nan"];',
      '\tc -- d\t[pos="53.516,24.677 59.368,23.803 65.572,22.876 71.434,22"];',
      '}',
      '',
    ].join('\n'));
  });

  it('prints the mixed layout as native does in plain', () => {
    expect(neato(TWO_COMPONENTS, 'plain')).toBe([
      'graph 1 1.739 0.64777',
      'node a nan nan 0.75 0.5 a solid ellipse black lightgrey',
      'node b nan nan 0.75 0.5 b solid ellipse black lightgrey',
      'node c 0.375 0.39777 0.75 0.5 c solid ellipse black lightgrey',
      'node d 1.364 0.25 0.75 0.5 d solid ellipse black lightgrey',
      'edge a b 4 nan nan nan nan nan nan nan nan solid black',
      'edge c d 4 0.74328 0.34274 0.82456 0.3306 0.91072 0.31773 0.99214 0.30556 solid black',
      'stop',
      '',
    ].join('\n'));
  });
});

describe('neato mode=sgd: coincident nodes an earlier term moves apart', () => {
  it('gives native\'s finite layout in dot', () => {
    expect(neato(MOVED_APART, 'dot')).toBe([
      'graph G {',
      '\tgraph [bb="0,0,67.135,179.4",',
      '\t\tmode=sgd',
      '\t];',
      '\tnode [label="\\N"];',
      '\ta\t[height=0.5,',
      '\t\tpos="40.135,161.4",',
      '\t\twidth=0.75];',
      '\tc\t[height=0.5,',
      '\t\tpos="33.568,89.7",',
      '\t\twidth=0.75];',
      '\tb\t[height=0.5,',
      '\t\tpos="27,18",',
      '\t\twidth=0.75];',
      '\ta -- c\t[pos="38.444,142.94 37.456,132.15 36.214,118.59 35.23,107.85"];',
      '\tb -- c\t[pos="28.691,36.464 29.679,47.253 30.921,60.812 31.905,71.546"];',
      '}',
      '',
    ].join('\n'));
  });

  it('gives native\'s finite draw ops in xdot', () => {
    const out = neato(MOVED_APART, 'xdot');
    expect(out).toContain('graph [_draw_="c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 179.4 67.14 179.4 67.14 0 ",');
    expect(out).toContain('\ta\t[_draw_="c 7 -#000000 e 40.14 161.4 27 18 ",');
    expect(out).toContain('\tb\t[_draw_="c 7 -#000000 e 27 18 27 18 ",');
    expect(out).toContain('\ta -- c\t[_draw_="c 7 -#000000 B 4 38.44 142.94 37.46 132.15 36.21 118.59 35.23 107.85 ",');
    expect(out).toContain('\tb -- c\t[_draw_="c 7 -#000000 B 4 28.69 36.46 29.68 47.25 30.92 60.81 31.9 71.55 ",');
  });

  it('gives native\'s finite layout in plain', () => {
    expect(neato(MOVED_APART, 'plain')).toBe([
      'graph 1 0.93243 2.4917',
      'node a 0.55743 2.2417 0.75 0.5 a solid ellipse black lightgrey',
      'node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey',
      'node c 0.46622 1.2458 0.75 0.5 c solid ellipse black lightgrey',
      'edge a c 4 0.53394 1.9852 0.52022 1.8354 0.50297 1.6471 0.48931 1.498 solid black',
      'edge b c 4 0.39849 0.50645 0.41221 0.65629 0.42946 0.84461 0.44312 0.9937 solid black',
      'stop',
      '',
    ].join('\n'));
  });
});

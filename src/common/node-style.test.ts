// SPDX-License-Identifier: EPL-2.0

/**
 * checkStyle and the colour block of poly_gencode/point_gencode. Expected
 * lines: the carried 16.1.3 oracle's `dot -Tsvg` and `dot -Txdot` output.
 */

import { describe, expect, it } from 'vitest';
import { captureAgerr } from '../../test/helpers/stderr.js';
import { parse, render } from '../index.js';

/** The shape elements of the only node of `digraph { n [attrs] }`. */
function shapes(attrs: string, graphAttrs = ''): string[] {
  const svg = render(parse(`digraph { ${graphAttrs} n [label="" ${attrs}] }`), 'svg', { engine: 'dot' });
  const node = svg.slice(svg.indexOf('class="node"'));
  return (node.match(/<(?:polygon|ellipse|path)[^>]*>/g) ?? [])
    .map((e) => e.replace(/ (?:points|d|cx|cy|rx|ry)="[^"]*"/g, ''));
}

/** {@link shapes}, with the lines of Mcircle and underline as well. */
function outline(attrs: string): string[] {
  const svg = render(parse(`digraph { n [label="" ${attrs}] }`), 'svg', { engine: 'dot' });
  return (svg.slice(svg.indexOf('class="node"')).match(/<(?:polygon|ellipse|path|polyline)[^>]*>/g) ?? [])
    .map((e) => e.replace(/ (?:points|d|cx|cy|rx|ry)="[^"]*"/g, ''));
}

/** The node's whole `_draw_` in xdot. */
function drawOps(attrs: string, graphAttrs: string): string {
  const xdot = render(parse(`digraph { ${graphAttrs} n [${attrs}] }`), 'xdot', { engine: 'dot' });
  return /\tn\t\[_draw_="([^"]*)"/.exec(xdot)![1]!;
}

/** The first style op of the node's `_draw_`, or '' when it starts with a pen colour. */
function styleOp(attrs: string): string {
  const xdot = render(parse(`digraph { n [${attrs}] }`), 'xdot', { engine: 'dot' });
  return /\tn\t\[_draw_="(S \d+ -\S+ )?c /.exec(xdot)?.[1]?.trim() ?? '';
}

const TWO_COLOURS = 'fillcolor="red:blue"';

describe('checkStyle: striped is for boxes, wedged for ellipses', () => {
  it('draws another shape plain and leaves the token to the renderer', () => {
    const plain = ['<polygon fill="none" stroke="black"/>'];
    expect(shapes(`shape=octagon style=striped ${TWO_COLOURS}`)).toEqual(plain);
    expect(shapes(`shape=box style=wedged ${TWO_COLOURS}`)).toEqual(plain);
    expect(styleOp(`shape=octagon style=striped ${TWO_COLOURS}`)).toBe('S 7 -striped');
    expect(styleOp(`shape=box style=wedged ${TWO_COLOURS}`)).toBe('S 6 -wedged');
    expect(styleOp('shape=record style=striped')).toBe('S 7 -striped');
    expect(styleOp('shape=box style="rounded,diagonals,radial"')).toBe('');
  });

  it('point_gencode passes its own list', () => {
    expect(styleOp('shape=point style=dashed')).toBe('');
    expect(shapes('shape=point style=dashed')).toEqual(['<ellipse fill="black" stroke="black"/>']);
    expect(shapes('shape=point peripheries=0 fillcolor=red'))
      .toEqual(['<ellipse fill="red" stroke="red"/>']);
  });
});

const RED_BAND = '<polygon fill="red" stroke="black" stroke-width="0.5"/>';
const BLUE_BAND = '<polygon fill="blue" stroke="black" stroke-width="0.5"/>';
const RED_WEDGE = RED_BAND.replace('polygon', 'path');
const BLUE_WEDGE = BLUE_BAND.replace('polygon', 'path');
const PLAIN_POLYGON = '<polygon fill="none" stroke="black"/>';
const PLAIN_ELLIPSE = '<ellipse fill="none" stroke="black"/>';
const PLAIN_LINE = '<polyline fill="none" stroke="black"/>';

describe('style, fill and peripheries together', () => {
  it.each<[string, string[]]>([
    [`shape=octagon peripheries=2 style=striped ${TWO_COLOURS}`, [PLAIN_POLYGON, PLAIN_POLYGON]],
    [`shape=record style=striped ${TWO_COLOURS}`, [PLAIN_POLYGON]],
    [`shape=box style=striped peripheries=2 ${TWO_COLOURS}`, [RED_BAND, BLUE_BAND, PLAIN_POLYGON, PLAIN_POLYGON]],
    ['shape=box style=striped fillcolor=green', [RED_BAND.replace('red', 'green'), PLAIN_POLYGON]],
    [`style=wedged peripheries=2 ${TWO_COLOURS}`, [RED_WEDGE, BLUE_WEDGE, PLAIN_ELLIPSE, PLAIN_ELLIPSE]],
    ['style="filled,wedged" fillcolor=green', ['<ellipse fill="green" stroke="black"/>']],
    [`style="filled,wedged" ${TWO_COLOURS}`, [RED_WEDGE, BLUE_WEDGE, PLAIN_ELLIPSE]],
    [`style=filled ${TWO_COLOURS}`, ['<ellipse fill="url(#node1_l_0)" stroke="black"/>']],
    [`style=radial ${TWO_COLOURS}`, ['<ellipse fill="url(#node1_r_0)" stroke="black"/>']],
  ])('%s', (attrs, elements) => {
    expect(shapes(attrs)).toEqual(elements);
  });

  it('Mcircle draws its chords once per periphery', () => {
    const ring = [PLAIN_ELLIPSE, PLAIN_LINE, PLAIN_LINE];
    const unseen = '<polyline fill="none" stroke="none"/>';
    expect(outline('shape=Mcircle peripheries=0')).toEqual([]);
    expect(outline('shape=Mcircle peripheries=2')).toEqual([...ring, ...ring]);
    expect(outline('shape=Mcircle peripheries=0 style=filled fillcolor=red'))
      .toEqual(['<ellipse fill="red" stroke="none"/>', unseen, unseen]);
  });

  it('underline strokes its line with the node colour, not the hidden outline\'s', () => {
    const filled = ['<polygon fill="red" stroke="none"/>', '<polyline fill="none" stroke="red"/>'];
    expect(outline('shape=underline style=filled color=red')).toEqual(filled);
    expect(outline('shape=underline style=filled color=red peripheries=0')).toEqual(filled);
  });

  it('an unmatched ( is reported for each of the two reads of the style', () => {
    const { stderr, result } = captureAgerr(() => shapes('shape=point style="filled(x"'));
    expect(stderr).toBe("Error: unmatched '(' in style: filled(x\n".repeat(2));
    expect(result).toEqual(['<ellipse fill="black" stroke="black"/>']);
  });
});

describe('poly_gencode: the fill of a striped or wedged node', () => {
  it('one colour: an ellipse keeps the fill the background left', () => {
    const fill = (graphAttrs: string): string[] => shapes('style=wedged fillcolor=green', graphAttrs);
    expect(fill('')).toEqual(['<ellipse fill="white" stroke="black"/>']);
    expect(fill('bgcolor=yellow;')).toEqual(['<ellipse fill="yellow" stroke="black"/>']);
    expect(fill('bgcolor=transparent;')).toEqual(['<ellipse fill="lightgrey" stroke="black"/>']);
  });

  it('a _background that fills leaves its own colour; one that only strokes leaves white', () => {
    const behind = (ops: string): string[] => shapes('style=wedged fillcolor=green', ops);
    expect(behind('_background="c 7 -#00ff00 p 3 0 0 10 0 10 10 ";'))
      .toEqual(['<ellipse fill="white" stroke="black"/>']);
    expect(behind('bgcolor=yellow;_background="c 7 -#00ff00 C 7 -#0000ff P 3 0 0 10 0 10 10 ";'))
      .toEqual(['<ellipse fill="#0000ff" stroke="black"/>']);
  });

  it('xdot names the colour the background left', () => {
    const ops = (bgcolor: string): string => drawOps('style=wedged fillcolor=green', bgcolor);
    expect(ops('')).toBe('c 7 -#000000 C 7 -#ffffff E 27 18 27 18 ');
    expect(ops('bgcolor=yellow;')).toBe('c 7 -#000000 C 7 -#ffff00 E 27 18 27 18 ');
  });

  it('no colour: a box gets one lightgrey band', () => {
    expect(shapes('shape=box style=striped')).toEqual([
      '<polygon fill="lightgrey" stroke="black" stroke-width="0.5"/>',
      '<polygon fill="none" stroke="black"/>',
    ]);
  });

  it('peripheries=0 draws one transparent boundary, as any filled node', () => {
    expect(shapes(`shape=box style=striped peripheries=0 ${TWO_COLOURS}`)).toEqual([
      '<polygon fill="red" stroke="none" stroke-width="0.5"/>',
      '<polygon fill="blue" stroke="none" stroke-width="0.5"/>',
      '<polygon fill="none" stroke="none"/>',
    ]);
  });

  it('filled as well: the bands stay flat, not gradients', () => {
    expect(shapes(`shape=box style="filled,striped" ${TWO_COLOURS}`)).toEqual([
      '<polygon fill="red" stroke="black" stroke-width="0.5"/>',
      '<polygon fill="blue" stroke="black" stroke-width="0.5"/>',
      '<polygon fill="none" stroke="black"/>',
    ]);
  });
});

describe('poly_init: an ellipse without peripheries', () => {
  it('is filled out to its outline ring, half the penwidth outside', () => {
    const svg = (penwidth: number): string =>
      render(parse(`digraph { n [style=filled peripheries=0 penwidth=${penwidth}] }`), 'svg', { engine: 'dot' });
    expect(svg(1)).toContain('rx="27.5" ry="18.5"');
    expect(svg(3)).toContain('rx="28.5" ry="19.5"');
    expect(svg(0)).toContain('rx="27" ry="18"');
  });
});

describe('poly_gencode: a node drawn at another size than it was shaped', () => {
  // patchwork resizes the nodes to their areas; native -Kpatchwork -Tsvg.
  const svg = render(parse(`graph{a[area=3 shape=ellipse style=filled]
    b[area=1 shape=hexagon peripheries=2] c[style=striped fillcolor="red:blue"]}`), 'svg', { engine: 'patchwork' });

  it.each([
    ['a', ['70.71,-70.71 0,-70.71 0,-28.28 70.71,-28.28 70.71,-70.71']],
    ['b', [
      '33.07,-25.71 2.28,-25.71 2.28,-2.57 33.07,-2.57 33.07,-25.71',
      '35.36,-28.28 0,-28.28 0,0 35.36,0 35.36,-28.28',
    ]],
    ['c', [
      '35.36,0 53.03,0 53.03,-28.28 35.36,-28.28 35.36,0',
      '53.03,0 70.71,0 70.71,-28.28 53.03,-28.28 53.03,0',
      '70.71,-28.28 35.36,-28.28 35.36,0 70.71,0 70.71,-28.28',
    ]],
  ])('node %s', (name, points) => {
    const node = new RegExp(`<title>${name}</title>([\\s\\S]*?)</g>`).exec(svg)![1]!;
    expect([...node.matchAll(/<polygon[^>]*points="([^"]*)"/g)].map((m) => m[1])).toEqual(points);
  });
});

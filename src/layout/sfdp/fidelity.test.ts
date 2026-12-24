// SPDX-License-Identifier: EPL-2.0

/**
 * When sfdp's control attributes take effect. An edge-label scheme does only if
 * sfdp removes overlap itself (ctrl.overlap >= 0) and the graph holds a
 * "|edgelabel|" node. test/sfdp-options compares the layouts with native.
 *
 * @see lib/sfdpgen/sfdpinit.c:sfdpLayout (getSizes with elabels)
 * @see lib/sfdpgen/spring_electrical.c:multilevel_spring_electrical_embedding
 * @see lib/neatogen/overlap.c:remove_overlap (`if (!ntry) return`)
 */

import { describe, it, expect } from 'vitest';
import { parse, render } from '../../index.js';

const ELABEL_NODES =
  '"|edgelabel|1"--a; "|edgelabel|1"--b; "|edgelabel|2"--b; "|edgelabel|2"--c;';

/** Triangle plus edge-label nodes, with the given graph attributes. */
function elabelGraph(attrs: string): string {
  return `graph{${attrs}; a--b; a--c; b--c; ${ELABEL_NODES}}`;
}

function layout(src: string): string {
  return render(parse(src), 'plain', { engine: 'sfdp' });
}

describe('sfdp label_scheme', () => {
  it.each([3, 4])('label_scheme=%i puts a label node halfway between its neighbours', (s) => {
    const nodes = new Map(layout(elabelGraph(`label_scheme=${s}`)).split('\n')
      .filter((l) => l.startsWith('node ')).map((l) => [l.split(' ')[1]!, l.split(' ').slice(2, 4).map(Number)]));
    const [a, b, label] = ['a', 'b', '"|edgelabel|1"'].map((name) => nodes.get(name)!);
    expect(label![0]).toBeCloseTo((a![0]! + b![0]!) / 2, 3);
    expect(label![1]).toBeCloseTo((a![1]! + b![1]!) / 2, 3);
  });

  it.each([1, 2])('label_scheme=%i is ignored at prism0 (C returns on ntry == 0)', (s) => {
    expect(layout(elabelGraph(`label_scheme=${s}`))).toBe(layout(elabelGraph('label_scheme=0')));
  });

  it('is ignored when sfdp does not remove overlap itself (overlap=true)', () => {
    const src = elabelGraph('label_scheme=3;overlap=true');
    expect(layout(src)).toBe(layout(elabelGraph('label_scheme=0;overlap=true')));
  });

  it('is ignored without edge-label nodes, even with real edge labels', () => {
    const plain = 'graph{label_scheme=3; a--b[label=x]; b--c[label=y]; c--a}';
    expect(layout(plain)).toBe(layout(plain.replace('label_scheme=3;', '')));
  });

  it('label_scheme above 4 is clamped to 0', () => {
    expect(layout(elabelGraph('label_scheme=7'))).toBe(layout(elabelGraph('label_scheme=0')));
  });
});

/** 60-node graph: native none/fast differ from normal by 2.8/4.5 here. */
function bigGraph(attrs: string): string {
  const edges: string[] = [];
  for (let i = 0; i < 60; i++) edges.push(`n${i}--n${(i * 7 + 3) % 60}`);
  for (let i = 0; i < 59; i++) edges.push(`n${i}--n${i + 1}`);
  return `graph{${attrs}${edges.join(';')}}`;
}

describe('sfdp quadtree', () => {
  it.each([['0', 'none'], ['false', 'none'], ['2', 'fast'], ['FAST', 'fast']])(
    'quadtree=%s is quadtree=%s, which is not the default', (value, scheme) => {
      const drawing = layout(bigGraph(`quadtree=${value};`));
      expect(drawing).toBe(layout(bigGraph(`quadtree=${scheme};`)));
      expect(drawing).not.toBe(layout(bigGraph('')));
    });

  it.each(['none', 'fast'])('quadtree=%s draws a single node', (scheme) => {
    expect(layout(`graph{quadtree=${scheme}; a}`)).toContain('node a 0.375 0.25 0.75 0.5');
  });

  it.each(['normal', 'true', 'yes', '1', 'bogus', '3', '99'])(
    'quadtree=%s is unchanged from the default', (value) => {
      expect(layout(bigGraph(`quadtree=${value};`))).toBe(layout(bigGraph('')));
    });

  it('an empty graph never reaches the dispatch', () => {
    expect(() => layout('graph{quadtree=none}')).not.toThrow();
  });
});

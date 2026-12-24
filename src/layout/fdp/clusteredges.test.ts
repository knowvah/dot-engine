// SPDX-License-Identifier: EPL-2.0
// Whole drawings are compared with native in test/nop-compound/.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../parser/index.js';
import { Graph } from '../../model/graph.js';
import { makeClustObs, objectList } from './clusteredges.js';
import { fdpLayoutEngine } from './index.js';

const PM = { x: 3, y: 5, doAdd: true };

function laidOut(source: string): Graph {
  const g = parse(source);
  fdpLayoutEngine(g);
  return g;
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('makeClustObs', () => {
  const cluster = new Graph('cluster', 'directed');
  cluster.info.bb = { ll: { x: 10, y: 20 }, ur: { x: 30, y: 60 } };

  it('adds the margin on every side, clockwise from the lower left', () => {
    expect(makeClustObs(cluster, PM).ps).toEqual([
      { x: 7, y: 15 }, { x: 7, y: 65 }, { x: 33, y: 65 }, { x: 33, y: 15 },
    ]);
  });

  it('scales about the centre when the margin is a factor', () => {
    expect(makeClustObs(cluster, { x: 1.5, y: 2, doAdd: false }).ps).toEqual([
      { x: 5, y: 0 }, { x: 5, y: 80 }, { x: 35, y: 80 }, { x: 35, y: 0 },
    ]);
  });
});

describe('objectList', () => {
  // c holds c1 and the cluster d with d1, d2; e1 is alone in e; r is in no cluster.
  const g = laidOut(`graph { splines=line;
    subgraph cluster_c { c1; subgraph cluster_d { d1; d2 } } subgraph cluster_e { e1; e2 } r; s;
    d1 -- d2; d1 -- c1; d1 -- r; r -- d1; d1 -- e1; r -- s }`);
  const count = (tail: string, head: string): number =>
    objectList([...g.edges.values()].find((e) => e.tail.name === tail && e.head.name === head)!, PM).length;

  it.each([
    ['d1', 'd2', 0, 'nothing else is in d'],
    ['d1', 'c1', 1, 'd2'],
    ['d1', 'r', 4, 'd2; c1; s and e'],
    ['r', 'd1', 4, 'the same from the other end'],
    ['d1', 'e1', 5, 'd2; c1; e2; r and s'],
    ['r', 's', 2, 'the clusters c and e'],
  ])('%s -- %s avoids %i: %s', (tail, head, want) => {
    expect(count(tail, head)).toBe(want);
  });
});

describe('the reason edges are not routed', () => {
  const touching = (options: string): string =>
    `graph { splines=compound; overlap=true; ${options}; a[pos="0,0!"] b[pos="0.2,0!"] c[pos="3,1!"] d[pos="5,1!"]; c -- d }`;
  const TOUCH = 'Warning: compoundEdges: nodes touch - falling back to straight line edges';
  const STRAIGHT = 'Warning: some nodes with margin (5.00,5.00) touch - falling back to straight line edges';

  it.each([
    ['sep="+1"; esep="+5"', ['sep value (1.000,1.000) is smaller than esep (5.000,5.000)']],
    ['sep="+9"; esep="+5"', []],
    ['pack=4; esep="+5"', ['pack value 4 is smaller than esep (5.000,5.000)']],
  ])('%s', (options, reason) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    laidOut(touching(options));
    expect(warn.mock.calls.flat()).toEqual([TOUCH, ...reason, STRAIGHT]);
  });
});

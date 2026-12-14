// SPDX-License-Identifier: EPL-2.0
/**
 * Fused multiply-adds and arm64 fmin/fmax of circo, fdp, pack, patchwork and
 * twopi. The numbers were printed by the C code, compiled by clang for arm64
 * with the oracle's `-ffp-contract=on`, on inputs where two roundings give
 * another answer; the layouts are native 16.1.3 `-Tplain` output.
 */

import { describe, expect, it } from 'vitest';
import { box } from '../../test/helpers/geom.js';
import { plainNodes } from '../../test/helpers/plain-nodes.js';
import { Edge } from '../model/edge.js';
import { Graph } from '../model/graph.js';
import { Node } from '../model/node.js';
import { setInfo, type PosInfo } from './circo/position.js';
import { mkDndata } from './fdp/fdp-model.js';
import { getEdgeList } from './fdp/ports.js';
import { accumulateMaxima, type AInfo } from './pack/array-pack.js';
import { computeStep } from './pack/poly-pack.js';
import { polyGraphs } from './pack/poly-place.js';
import { PackMode } from './pack/types.js';
import { layoutTreeMargin } from './patchwork/index.js';
import { treeMap, type Rectangle } from './patchwork/tree-map.js';

describe('pack.c', () => {
  it.each([
    [1532.2, 104.46153846153845, 50],
    [481.59999999999991, 156.31901840490801, 31],
    [259.39999999999998, 2.8571428571428577, 6],
  ])('computeStep of a %d x %d box is %d', (w, h, want) => {
    expect(computeStep(1, [box(0, 0, w, h)], 4)).toBe(want);
  });

  it('arrayRects: a NaN size leaves the column and the row as they are', () => {
    const info: AInfo[] = [[3, 4], [NaN, NaN], [5, 2]].map(([width, height], index) =>
      ({ width: width!, height: height!, index }));
    const widths = [0];
    const heights = [0, 0, 0];
    accumulateMaxima(info, widths, heights, { nr: 3, nc: 1, rowMajor: true });
    expect([widths, heights]).toEqual([[5], [4, 0, 2]]);
  });

  it('arrayRects: column by column, and nothing for no boxes', () => {
    const sizes = [[3, 4], [NaN, NaN], [5, 2], [-1, 7]];
    const info: AInfo[] = sizes.map(([width, height], index) =>
      ({ width: width!, height: height!, index }));
    const widths = [0, 0];
    const heights = [0, 0];
    accumulateMaxima(info, widths, heights, { nr: 2, nc: 2, rowMajor: false });
    expect([widths, heights]).toEqual([[3, 5], [4, 7]]);
    accumulateMaxima([], widths, heights, { nr: 2, nc: 2, rowMajor: false });
    expect([widths, heights]).toEqual([[3, 5], [4, 7]]);
  });

  it('polyGraphs: a NaN box does not move the centre of the fixed ones', () => {
    const gs = ['a', 'b', 'c'].map((name) => new Graph(name, 'undirected'));
    const bbs = [box(10, 20, 50, 40), box(NaN, 20, NaN, 40), box(0, 0, 5, 5)];
    const places = polyGraphs(gs, gs[0]!, {
      aspect: 1, sz: 0, margin: 0, doSplines: false, mode: PackMode.Graph,
      fixed: [true, true, false], vals: null, flags: 0,
    }, bbs)!;
    expect(places[0]).toEqual({ x: -30, y: -30 }); // the centre (30, 30), negated
  });
});

describe('patchwork', () => {
  it.each([
    [504.5, 817.20000000000005, 32982.192000000003, 421.20961421329667],
    [23.600000000000001, 663.79999999999995, 14381.09424, 1.8738684067586178],
    [195.59999999999999, 342.5, 43545.449999999997, 47.825334783844681],
  ])('layoutTree: the margin of a %d x %d rectangle for an area of %d', (h, w, area, want) => {
    expect(layoutTreeMargin(h, w, area)).toBe(want);
  });

  const rect = (w: number, h: number): Rectangle => ({ x: [0, 0], size: [w, h] });

  it('tree_map: no room when the area is over the fused limit', () => {
    expect(treeMap(1, [5982.9010000000007], rect(77.7, 77))).toBeNull();
    expect(treeMap(1, [3409.4210000000003], rect(68.6, 49.7))).toBeNull();
  });

  it('squarify: a NaN area ends the strip and never wins fmax', () => {
    expect(treeMap(4, [4, NaN, 2, 1], rect(7, 3))).toEqual([
      { x: [-2.8333333333333335, 0], size: [1.3333333333333333, 3] },
      { x: [NaN, NaN], size: [NaN, NaN] },
      { x: [NaN, 0.5], size: [1, 2] },
      { x: [NaN, -1], size: [1, 1] },
    ]);
  });
});

describe('fmin and fmax lose NaN', () => {
  it('circpos.c:setInfo keeps the scale when the radii are 0', () => {
    const info = (): PosInfo => ({
      n: {} as Node, theta: 0, minRadius: 0, maxRadius: 0, diameter: 2, scale: 1.5, childCount: 1,
    });
    const [p0, p1] = [info(), info()];
    setInfo(p0, p1, 1);
    expect([p0.scale, p1.scale]).toEqual([1.5, 1.5]);
  });

  it('fdpgen/layout.c:getEdgeList spreads equal angles by 2 degrees before a NaN', () => {
    const g = new Graph('g', 'undirected');
    const nodes = [[0, 0], [1, 0], [1, 0], [NaN, 0]].map((pos, i) => {
      const n = new Node(i, `n${i}`, g);
      n.info.pos = pos;
      g.nodes.set(n.name, n);
      return n;
    });
    for (const m of nodes.slice(1)) g.edges.push(new Edge(nodes[0]!, m, ''));
    nodes[0]!.info.alg = { ...mkDndata(), deg: 3 };
    expect(getEdgeList(nodes[0]!, g).map((r) => r.alpha)).toEqual([0, Math.PI / 90, NaN]);
  });
});

/** Four rings on one line: e, a, b, c, d upwards. */
const PATH = 'a--b--c--d; a--e';
const ringPath = (...ys: number[]): string =>
  `${ys.map((y, i) => `${'abcd'[i]}:0.375,${y + 0.25}`).join(' ')} e:0.375,0.25`;
/** ranksep values and native's rings: the radii a, b, c and d get. */
const RANKSEPS: [string, string][] = [
  ['2', ringPath(2, 4, 6, 8)], // the last value repeats
  [' 2', ringPath(2, 4, 6, 8)],
  ['0.001', ringPath(0.02, 0.04, 0.06, 0.08)], // MIN_RANKSEP
  ['1:2:3', ringPath(2, 3, 4, 6)],
  ['1\t2\n3', ringPath(2, 3, 4, 6)],
  ['1 nan', ringPath(1, 2, 3, 4)],
  ['0 3', ringPath(0, 0, 0, 0)],
  ['-1', ringPath(0, 0, 0, 0)],
  [':1', ringPath(0, 0, 0, 0)],
];
const DFLT_AREAS = 'a:0.21961,0.21961 b:0.43921,0.65881 c:0.65881,0.21961';
const NO_AREAS = 'a:nan,nan b:nan,nan c:nan,nan';
const AREAS: [string, string][] = [
  ['4', 'a:0.58102,0.83002 b:0.38735,0.24901 c:0.96836,0.24901'],
  ['0x10', 'a:0.95723,1.1084 b:0.63815,0.15114 c:1.5954,0.15114'],
  ['0', DFLT_AREAS],
  ['', DFLT_AREAS],
  ['abc', DFLT_AREAS],
  ['-0', 'a:0.38037,6.3393e-06 b:0.38037,0.50716 c:0.38037,0.12679'],
  ['inf', NO_AREAS],
  ['nan', NO_AREAS],
];
const INSETS: [string, string][] = [
  ['5', 'a:0.61552,0.078353 d:0.95564,0.92782 e:0.40939,0.69387 f:0.95564,0.45992'],
  ['0x4', 'a:0.60256,0.080038 d:0.94325,0.91616 e:0.39609,0.6826 f:0.94325,0.44904'],
  ['abc', 'a:0.5512,0.087496 d:0.8944,0.87055 e:0.3432,0.63869 f:0.8944,0.40684'],
  ['inf', 'a:nan,nan d:nan,nan e:nan,nan f:nan,nan'],
];

describe('attributes of twopi and patchwork as C reads them', () => {
  it.each([
    ['twopi', 'ranksep may be divided by blanks',
      'graph{ranksep="1 2 .5" a--b--c--d; a--e--f--g; a--h--i; b--j}',
      'a:2.8499,2.7249 b:2.8499,3.7249 c:4.9712,4.8462 d:5.3247,5.1997 e:2.1428,2.0178 f:0.72855,0.60355 g:0.375,0.25 h:3.557,2.0178 i:4.9712,0.60355 j:0.72855,4.8462'],
    ['twopi', 'ranksep takes what strtod takes, and stops at the first failure',
      'graph{ranksep="0x1p-1:: 2:x" a--b--c--d; a--e--f--g; a--h--i; b--j}',
      'a:3.557,3.432 b:3.557,3.932 c:5.3247,5.1997 d:6.739,6.614 e:3.2034,3.0784 f:1.7892,1.6642 g:0.375,0.25 h:3.9105,3.0784 i:5.3247,1.6642 j:1.7892,5.1997'],
    ['twopi', 'an empty ranksep collapses the rings',
      'graph{ranksep="" a--b--c--d; a--e--f--g; a--h--i; b--j}',
      'a:0.375,0.25 b:0.375,0.25 c:0.375,0.25 d:0.375,0.25 e:0.375,0.25 f:0.375,0.25 g:0.375,0.25 h:0.375,0.25 i:0.375,0.25 j:0.375,0.25'],
    ['patchwork', 'a negative area is the default, a negative inset is 0',
      'graph{a[area=-3] b[area=2] c[area=.5] subgraph cluster_x{inset=-4 d e[area=3.3] f}}',
      'a:0.93064,0.2591 b:0.37226,0.2591 c:1.2098,0.2591 d:1.0571,1.1067 e:0.40562,0.91055 f:1.0571,0.71437'],
    ...RANKSEPS.map(([ranksep, want]): [string, string, string, string] =>
      ['twopi', `ranksep=${JSON.stringify(ranksep)}`, `graph{ranksep="${ranksep}" ${PATH}}`, want]),
    ['twopi', 'no ranksep is 1', `graph{${PATH}}`, ringPath(1, 2, 3, 4)],
    ...AREAS.map(([area, want]): [string, string, string, string] =>
      ['patchwork', `area=${JSON.stringify(area)}`, `graph{a[area="${area}"] b[area=2] c}`, want]),
    ...INSETS.map(([inset, want]): [string, string, string, string] =>
      ['patchwork', `inset=${JSON.stringify(inset)}`,
        `graph{a subgraph cluster_x{inset="${inset}" d e[area=3.3] f}}`, want]),
  ])('%s: %s', (engine, _name, src, want) => {
    expect(plainNodes(src, engine)).toBe(want);
  });
});

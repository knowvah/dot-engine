// SPDX-License-Identifier: EPL-2.0
/**
 * Fused multiply-adds and arm64 fmin/fmax of the overlap, normalize and
 * obstacle code of lib/neatogen, and of lib/vpsc/block.cpp. Every expected
 * number or verdict was printed by the C code itself, compiled by clang for
 * arm64 with the oracle's `-ffp-contract=on`; each input is one where two
 * roundings give another answer.
 */

import { describe, it, expect } from 'vitest';
import { pts } from '../../../test/helpers/geom.js';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { Edge } from '../../model/edge.js';
import type { Point } from '../../model/geom.js';
import { ShapeKind } from '../../common/types.js';
import { Block } from '../../vpsc/Block.js';
import { Constraint } from '../../vpsc/Constraint.js';
import { Variable } from '../../vpsc/Variable.js';
import { normalizeG } from '../fdp/normalize.js';
import { chkBoundBox, geomUpdate, newInfoState, rmEquality, sortSites } from './adjust-info.js';
import type { InfoState } from './adjust-info.js';
import { initItem } from './constraint-adjust.js';
import { legalArrangement } from './legal.js';
import { polyOverlap } from './poly.js';
import type { Poly } from './poly.js';
import { esepFactor, parseFactor } from './sep-factor.js';
import { makeObstacle } from './splines.js';

function graphOf(pos: [number, number][]): { g: Graph; nodes: Node[] } {
  const g = new Graph('g', 'directed');
  const nodes = pos.map(([x, y], i) => {
    const n = new Node(i, `n${i}`, g);
    n.info.pos = [x, y];
    g.nodes.set(n.name, n);
    return n;
  });
  return { g, nodes };
}

describe('normalize (adjust.c:758-759, #213)', () => {
  it.each([
    [[[1.85, 3.54], [0.56, 2.6], [0.61, 3.07]], 161,
      [[0, 0], [-1.5091910079515856, 0.51965613776619357], [-1.0951912885268027, 0.74770050256436371]]],
    [[[2.84, 1.68], [1.3, 2.77], [3.65, 2.51]], -119,
      [[0, 0], [-0.91469841890894854, -1.6501596293830088], [-0.91375476217083562, 0.71417941346003477]]],
    [[[0.02, 0.71], [1.82, 3.24], [1.19, 0.81]], -125,
      [[0, 0], [-1.7809432894131632, -2.5434506088961553], [-1.1692157638309548, -0.10878647714305678]]],
  ] as [[number, number][], number, [number, number][]][])('rotates %j to %d degrees', (pos, deg, want) => {
    const { g, nodes } = graphOf(pos);
    g.edges.push(new Edge(nodes[0]!, nodes[1]!, 'e'));
    g.attrs.set('normalize', String(deg));
    expect(normalizeG(g)).toBe(1);
    expect(nodes.map((n) => n.info.pos)).toEqual(want);
  });
});

/** State with one 1 x 1 site per position. */
function infoState(pos: [number, number][]): InfoState {
  const st = newInfoState();
  const { nodes } = graphOf(pos);
  st.nodeInfo = nodes.map((node, i) => ({
    site: { coord: { x: pos[i]![0], y: pos[i]![1] }, sitenbr: i },
    verts: [], overlaps: false, node,
    poly: { origin: { x: 0, y: 0 }, corner: { x: 1, y: 1 }, verts: [], kind: 0 },
  }));
  return st;
}

describe('adjust.c', () => {
  it('rmEquality fuses x + i * xdel', () => {
    const st = infoState([[1.57, 1], [1.57, 1], [1.57, 1], [1.57, 1], [3.45, 1]]);
    rmEquality(st);
    expect(st.nodeInfo[3]!.site.coord.x).toBe(2.98);
  });

  it('chkBoundBox and geomUpdate skip a NaN coordinate', () => {
    const st = infoState([[NaN, 0], [2, 3], [5, 4]]);
    chkBoundBox(st, new Graph('g', 'directed'));
    expect([st.pxmin, st.pxmax]).toEqual([2 - 0.2, 6 + 0.2]);
    sortSites(st);
    geomUpdate(st, false);
    expect([st.xmin, st.xmax]).toEqual([2, 5]);
  });

  it('parseFactor reads "sep" as sscanf does and drops a NaN', () => {
    expect(parseFactor('1.2 ,3', 1, 0)).toEqual({ x: 2.2, y: 2.2, doAdd: false });
    expect(parseFactor('+10,0x8', 1, 0)).toEqual({ x: 10, y: 8, doAdd: true });
    expect(parseFactor(',3', 1, 0)).toBeNull();
    expect(parseFactor('+nan,2', 0.8, 4)).toEqual({ x: 4, y: 4, doAdd: true });
    const g = new Graph('g', 'directed');
    g.attrs.set('sep', '+nan');
    expect(esepFactor(g)).toEqual({ x: 3.2, y: 3.2, doAdd: true });
  });
});

describe('constraint.c', () => {
  it('POINTS of a NaN position is 0', () => {
    const { nodes } = graphOf([[NaN, 1]]);
    nodes[0]!.info.width = 1; nodes[0]!.info.height = 1;
    expect(initItem(nodes[0]!, { x: 1, y: 1, doAdd: false }).pos).toEqual({ x: 0, y: 720 });
  });
});

const boxed = (verts: Point[]): Poly => ({
  origin: { x: Math.min(...verts.map((v) => v.x)), y: Math.min(...verts.map((v) => v.y)) },
  corner: { x: Math.max(...verts.map((v) => v.x)), y: Math.max(...verts.map((v) => v.y)) },
  verts, kind: 0,
});
const circle = (r: number): Poly =>
  ({ origin: { x: -r, y: -r }, corner: { x: r, y: r }, verts: [], kind: 2 });

describe('poly.c:polyOverlap (a vertex on the other polygon\'s side)', () => {
  it.each([
    [false, [2.9, 2.89], [4.07, 2.635], [[0.66, 0.57], [-0.83, 0.3], [0.12, -0.92]],
      [[-0.78, 0.08], [0.4, -0.76], [0.52, 0.8]]],
    [true, [2.36, 1.64], [2.549, 2.81], [[0.78, 0.2], [-0.61, 0.7], [-0.2, -0.81]],
      [[-0.66, -0.52], [0.85, -0.22], [-0.22, 0.78]]],
    [false, [1.03, 0.58], [-0.09199999999999986, 1.379], [[-0.88, 0.09], [0.34, -0.85], [0.5, 0.78]],
      [[0.38, -0.64], [0.43, 0.75], [-0.74, 0.1]]],
  ] as [boolean, [number, number], [number, number], [number, number][], [number, number][]][])(
    '%s for p=%j q=%j', (want, p, q, a, b) => {
      expect(polyOverlap({ x: p[0], y: p[1] }, boxed(pts(a)), { x: q[0], y: q[1] }, boxed(pts(b)))).toBe(want);
    });

  it('compares the fused square of two circles\' distance', () => {
    expect(polyOverlap({ x: 2.13, y: 0.91 }, circle(1.48),
      { x: 1.2513269529491557, y: -0.60341787897010946 }, circle(0.27))).toBe(false);
    expect(polyOverlap({ x: 0.55, y: 0.48 }, circle(2.58),
      { x: 4.6602775809369748, y: 1.8418069641644848 }, circle(1.75))).toBe(true);
  });
});

describe('legal.c:Plegal_arrangement', () => {
  it.each([
    [[[168.93, 106.19], [170.51, 106.16], [169.71, 105.03]],
      [[170.66, 104.484], [170.35, 105.934], [171.62, 105.454]]],
    [[[187.69, 67.120000000000005], [186.39, 67.75], [187.57, 68.570000000000007]],
      [[186.19, 66.25500000000001], [185.63, 67.64500000000001], [187.04, 67.435000000000002]]],
    [[[154.43, 65.489999999999995], [152.97, 66.009999999999991], [154.16, 66.83]],
      [[153.846, 65.697999999999993], [153.266, 64.197999999999993], [152.486, 65.488]]],
  ] as [number, number][][][])('accepts two triangles that touch: %j %j', (a, b) => {
    expect(legalArrangement([{ ps: pts(a) }, { ps: pts(b) }])).toBe(true);
  });
});

describe('neatosplines.c:makeObstacle', () => {
  it('recPt fuses x * margin + centre', () => {
    const { nodes } = graphOf([[0, 0]]);
    const n = nodes[0]!;
    n.info.coord = { x: 269.71, y: 48.59 };
    n.info.shape = { kind: ShapeKind.SH_RECORD } as unknown as typeof n.info.shape;
    n.info.shape_info = { b: { ll: { x: -38.17, y: -10.18 }, ur: { x: 10.55, y: 33.48 } } };
    const ps = makeObstacle(n, { x: 1.52, y: 1.88, doAdd: false })!.ps;
    expect([ps[0], ps[2]]).toEqual(pts([[211.69159999999997, 29.451600000000006], [285.746, 111.5324]]));
  });
});

describe('vpsc/block.cpp', () => {
  const W = [4.47, 3.81, 8.71, 8.38, 2.82];
  const D = [2.9, 2.05, 7.08, 1.91, 2.21];

  it('addVariable and merge fuse into wposn', () => {
    const ctr = { value: 0 };
    const b = new Block(ctr);
    W.forEach((w, i) => b.addVariable(new Variable(i, D[i]!, w)));
    expect(b.wposn).toBe(104.67830000000002);
    const other = new Block(ctr, new Variable(9, 7.82, 2.11));
    const c = new Constraint(b.vars[0]!, other.vars[0]!, 0);
    b.mergeInto(other, c, 4.23);
    expect(b.wposn).toBe(112.25320000000002);
  });

  it('the sums over a block fuse only the terms after the last four', () => {
    const w = [7.81, 5.56, 8.17, 3.21, 7.95, 8.35, 3.06];
    const d = [2.57, 7.79, 2.78, 8.05, 7.66, 4.53, 4.75];
    const b = new Block({ value: 0 });
    w.forEach((wi, i) => b.addVariable(new Variable(i, d[i]!, wi)));
    expect(b.desiredWeightedPosition()).toBe(225.19469999999998);
    expect(b.cost()).toBe(217.32062482974382);
  });
});

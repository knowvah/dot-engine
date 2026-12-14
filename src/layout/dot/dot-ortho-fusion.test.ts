// SPDX-License-Identifier: EPL-2.0
/**
 * Fused multiply-adds and arm64 fmin/fmax of lib/dotgen, lib/ortho and
 * lib/pathplan. Every expected number was printed by the C statement itself,
 * compiled by clang for arm64 (`-ffp-contract=on`, the oracle's setting), or by
 * the oracle's own library where that is said; each input is one where two
 * roundings give another answer.
 */

import { describe, it, expect } from 'vitest';
import { pt } from '../../../test/helpers/geom.js';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { Edge } from '../../model/edge.js';
import { makeNodeInfo } from '../../model/nodeInfo.js';
import { makeEdgeInfo, makePort } from '../../model/edgeInfo.js';
import type { Point } from '../../model/geom.js';
import type { TextlabelT } from '../../common/types.js';
import { routeSpline } from '../../pathplan/route.js';
import { TriangHelper } from '../../pathplan/triang.js';
import { area2, wind } from '../../pathplan/visibility.js';
import { edgeLen } from '../../ortho/index.js';
import { updateWts } from '../../ortho/maze.js';
import { rectIntersect } from '../../ortho/partition.js';
import { newChanDict } from '../../ortho/maze-channels.js';
import { CdtOset } from '../../ortho/chan-dict.js';
import { htrack, vtrack } from '../../ortho/ortho-route.js';
import { handleBothD } from '../../ortho/trap-segment.js';
import { cross } from '../../ortho/trap-types.js';
import type { SegmentT, TrapT } from '../../ortho/trap-types.js';
import { Bend } from '../../ortho/types.js';
import type { Cell, Channel, Maze, OrthoSegment, Paird, SEdge, SGraph } from '../../ortho/types.js';
import { maximalBbox } from './edge-route-faithful.js';
import type { BboxCtx } from './edge-route-faithful.js';
import { makeLrvn } from './position-cluster.js';
import { aspectExpandScale } from './position-bbox.js';
import { recomputeMaxht } from './position-ycoords.js';
import { computeSizey } from './self-loop.js';
import { computeBoundaryOffset } from './sameport.js';
import { bottomBoxes, topBoxes } from './splines-flat.js';
import { makeLineEdge } from './splines-route.js';

function node(g: Graph, id: number, coord: Point, rank = 0): Node {
  const n = new Node(id, `n${id}`, g);
  n.info = makeNodeInfo();
  n.info.coord = coord;
  n.info.rank = rank;
  return n;
}

describe('flat edge boxes (dotsplines.c:make_flat_edge, make_flat_bottom_edges)', () => {
  it('grows the end boxes by a fused (i + 1) * step', () => {
    const c = 269.68;
    const box = { ll: pt(c, c), ur: pt(c, c) };
    const step = { k: 3, x: 2.135, y: 2.135 };
    const top = topBoxes(box, box, step);
    expect(top[0].ur).toEqual(pt(276.085, 276.085));
    expect(top[2].ll.x).toBe(263.27500000000003);
    const bottom = bottomBoxes(box, box, step);
    expect(bottom[0].ll.y).toBe(263.27500000000003);
    expect(bottom[0].ur.x).toBe(276.085);
    expect(bottom[2].ll.x).toBe(263.27500000000003);
  });
});

describe('makeLineEdge (dotsplines.c:leftOf)', () => {
  it('puts the label on the side the fused cross product names', () => {
    const g = new Graph('g', 'directed');
    const e = new Edge(node(g, 1, pt(58.41, 234.63)), node(g, 2, pt(226.11, 4.25), 2), '');
    e.info = makeEdgeInfo(makePort(), makePort());
    e.info.label = {
      pos: pt(133.875, 130.959), dimen: pt(20, 10),
    } as TextlabelT;
    // leftOf(endp, startp, lp): the fused area is 2.7e-13, the plain one is 0.
    expect(makeLineEdge(g, e)?.[2]).toEqual(pt(143.875, 125.959));
  });
});

describe('computeBoundaryOffset (sameport.c:sameport)', () => {
  it('fuses x * r + ND_coord before the clip (native bezier_clip, circle of 27)', () => {
    const g = new Graph('g', 'directed');
    const n = node(g, 1, pt(8.95, 39.66));
    n.info.lw = 27; n.info.rw = 27; n.info.ht = 32;
    const insidefn = (_c: unknown, p: Point): boolean => p.x * p.x + p.y * p.y <= 729;
    Object.assign(n.info, { shape: { fns: { insidefn } } });
    expect(computeBoundaryOffset(n, -0.3639432494738124, 0.9314211244987105, 72))
      .toEqual({ x1: -9.758228376516597, y1: 24.973728900621666 });
  });
});

describe('arm64 fmin/fmax in the dot position phase', () => {
  it('drops a NaN operand where Math.min/max would keep it', () => {
    const g = new Graph('g', 'directed');
    g.info.minrank = 0; g.info.maxrank = 2;
    g.info.rank = [90, NaN, 10].map((y, r) => {
      const v = [node(g, r, pt(0, y), r)];
      return { n: 1, v, an: 1, av: v };
    }) as unknown as typeof g.info.rank;
    expect(recomputeMaxht(g)).toBe(0);

    g.info.bb = { ll: pt(0, 0), ur: pt(NaN, 50) };
    const d = { size: pt(100, 100) } as Parameters<typeof aspectExpandScale>[0];
    expect(aspectExpandScale(d, g)).toBeNull();
  });

  it('self loops and the maximal box skip a NaN bound', () => {
    const g = new Graph('g', 'directed');
    g.info.minrank = 0; g.info.maxrank = 2;
    const ranks = [NaN, 50, 10].map((y, r) => ({ n: 1, v: [node(g, r, pt(0, y), r)], ht1: 5, ht2: 5 }));
    g.info.rank = ranks as unknown as typeof g.info.rank;
    const mid = ranks[1].v[0];
    expect(computeSizey(g, mid)).toBe(40);

    const sp = { leftBound: NaN, rightBound: NaN, splinesep: 4 } as BboxCtx['sp'];
    mid.info.lw = 27; mid.info.rw = 27; mid.info.ht = 36; mid.info.order = 0;
    const box = maximalBbox({ g, sp } as BboxCtx, mid, undefined, undefined);
    expect([box.ll.x, box.ur.x]).toEqual([-31, 31]);
  });

  it('the maximal box compares with a neighbour, so its own NaN stays', () => {
    // dotsplines.c:maximal_bbox: `if (nb < b) b = nb;` and `if (nb > b) b = nb;`
    const extents = (lw: number, rw: number, gap: number): number[] => {
      const g = new Graph('g', 'directed');
      const row = [-gap, 0, gap].map((x, i) => {
        const n = node(g, i, pt(x, 0));
        Object.assign(n.info, { order: i, lw: 27, rw: 27, mval: 27, ht: 36 });
        return n;
      });
      Object.assign(row[1].info, { lw, rw });
      g.info.rank = [{ n: 3, v: row, ht1: 18, ht2: 18 }] as unknown as typeof g.info.rank;
      const sp = { leftBound: -500, rightBound: 500, splinesep: 4 } as BboxCtx['sp'];
      const box = maximalBbox({ g, sp } as BboxCtx, row[1], undefined, undefined);
      return [box.ll.x, box.ur.x];
    };
    expect(extents(27, 27, 100)).toEqual([-64, 64]);
    expect(extents(NaN, NaN, 100)).toEqual([NaN, NaN]);
    expect(extents(27, 27, NaN)).toEqual([-31, 31]);
  });

  it('make_lrvn keeps the label border that is a number', () => {
    const root = new Graph('g', 'directed');
    const g = new Graph('cluster_a', 'directed');
    g.info.dotroot = root;
    g.info.border = [pt(NaN, 0), pt(0, 0), pt(40, 0), pt(0, 0)];
    g.info.label = {} as TextlabelT;
    makeLrvn(g);
    expect(g.info.ln?.info.out?.list[0]?.info.minlen).toBe(40);
  });
});

describe('visibility.c and tri.c', () => {
  it('area2 fuses the first product', () => {
    expect(area2(pt(234.9, 26.65), pt(201.85, 141.23), pt(53.17, 213.22))).toBe(14656.484899999998);
  });

  it('wind compares the fused area with the tolerance', () => {
    expect(wind(pt(142.14, 28.5), pt(224.92, 153.96), pt(179.39099944468887, 84.957000366400919))).toBe(0);
    expect(wind(pt(6.19, 170.64), pt(12.4, 55.72), pt(7.1215008676370006, 153.40200004688501))).toBe(1);
    expect(wind(pt(161.33, 211.4), pt(75.82, 85.2), pt(152.77899945693335, 198.78000036796851))).toBe(-1);
  });

  it('between rejects a point just past the end', () => {
    const a = pt(19, 4);
    const b = pt(255.40444111824036, 122.20222055912018);
    expect(TriangHelper.between(a, b, pt(255.40444111824038, 122.20222055912019))).toBe(false);
    expect(TriangHelper.between(a, b, b)).toBe(true);
  });
});

describe('route.c:splineisinside', () => {
  // Native values: Proutespline of the oracle's libpathplan.
  it('accepts a barrier end whose fused distance is under EPSILON1', () => {
    const r = routeSpline(
      [{ a: pt(38.11, -25.952718408959875), b: pt(42.57, -85.95271840895987) }],
      [pt(0, 0), pt(87.01, -18.06)], [pt(1, -0.86), pt(1, 0.77)]);
    expect(r).toEqual([
      pt(0, 0), pt(29.944785284820664, -25.752515344945767),
      pt(55.716679598032442, -42.155856709515021), pt(87.01, -18.06),
    ]);
  });
});

describe('ortho', () => {
  it('trapezoid.c:cross fuses the first product', () => {
    expect(cross(pt(214.84, 273.72), pt(37.85, 30.76), pt(96.54, 207.64))).toBe(-17046.668799999996);
  });

  it('trapezoid.c:add_segment picks the lower trapezoid from the fused crossing', () => {
    const s = { v0: pt(66.37, 48.24), v1: pt(54.32, 39.22) } as SegmentT;
    const yt = (41.565199999999997 - 48.24) / (39.22 - 48.24);
    // Native crossing: 57.452999999999996; two roundings give 57.453000000000003.
    expect(66.37 + yt * (54.32 - 66.37)).toBe(57.453000000000003);
    const trap = (lo: Point, d0: number, d1: number): TrapT => ({
      lseg: 0, rseg: 0, hi: pt(0, 0), lo, u0: 5, u1: 5, d0, d1, sink: 0,
      usave: 0, uside: 0, isValid: true,
    }) as unknown as TrapT;
    // C_EPS (1e-7) to the right of it, so that the two crossings decide differently.
    const lo = pt(57.4530001, 41.565199999999997);
    const tr = [trap(pt(0, 0), 0, 0), trap(lo, 3, 4), trap(lo, 3, 4),
      trap(pt(0, 0), 0, 0), trap(pt(0, 0), 0, 0), trap(pt(0, -9), 0, 0)];
    expect(handleBothD(s, [], tr, 1, 2, 5, false)).toBe(3);
  });

  it('ortho.c:edgeLen fuses DIST2', () => {
    const bb = { LL: pt(0, 0), UR: pt(0, 0) };
    expect(edgeLen({ tail: { bb, coord: pt(63.25, 152.22) }, head: { bb, coord: pt(217.27, 264.04) } }))
      .toBe(36225.872800000005);
  });

  it('vtrack and htrack fuse the track offset', () => {
    const seg = (isVert: boolean, trackNo: number): OrthoSegment => ({
      isVert, commCoord: 1, p: { p1: 0, p2: 10 }, l1: Bend.B_NODE, l2: Bend.B_NODE,
      indNo: null, trackNo, prev: null, next: null,
    });
    const maze = (n: number, lo: number, hi: number): Maze => {
      const cp = { bb: { LL: pt(lo, lo), UR: pt(hi, hi) } } as Cell;
      const chan: Channel = { p: { p1: 0, p2: 10 }, segList: Array(n).fill(seg(true, 1)), G: null, cp };
      const chans = new CdtOset<Channel, Paird>((c) => c.p, () => 0);
      chans.insert(chan);
      const dict = newChanDict();
      dict.insert({ v: 1, chans });
      return { ncells: 0, ngcells: 0, cells: [], gcells: [], sg: {} as SGraph, hchans: dict, vchans: dict };
    };
    expect(vtrack(seg(true, 4), maze(8, 175.02, 228.23000000000002))).toBe(198.66888888888892);
    expect(htrack(seg(false, 1), maze(6, -99.5, -15.5))).toBe(-27);
  });

  it('maze.c:updateWts takes the channel size that is a number', () => {
    const g = { nodes: [{ isVert: true }, { isVert: false }] } as unknown as SGraph;
    const e: SEdge = { v1: 0, v2: 1, weight: 5, cnt: 2 } as SEdge;
    updateWts(g, { bb: { LL: pt(0, NaN), UR: pt(7, 0) }, nedges: 1, edges: [e] } as unknown as Cell, e);
    expect(e.cnt).toBe(0);
    expect(e.weight).toBeGreaterThan(5);
  });
  it('partition.c:rectIntersect takes the bound that is a number', () => {
    const r = { LL: pt(1, 2), UR: pt(8, 9) };
    expect(rectIntersect({ LL: pt(NaN, 0), UR: pt(5, NaN) }, r)).toEqual({ LL: pt(1, 2), UR: pt(5, 9) });
    expect(rectIntersect(r, { LL: pt(0, NaN), UR: pt(NaN, 6) })).toEqual({ LL: pt(1, 2), UR: pt(8, 6) });
    expect(rectIntersect(r, { LL: pt(8, 0), UR: pt(NaN, 6) })).toBeNull();
  });
});

// SPDX-License-Identifier: EPL-2.0

/**
 * The multiply-adds clang fuses in taper.c, splines.c:place_portlabel and
 * utils.c:get_gradient_points, and the fmin/fmax of the self-edge and xlabel
 * code on a NaN. Expected values: the C statements compiled with `cc -O2` on
 * arm64 (contraction on, as the oracle) and printed with %.17g; with
 * contraction off every one of the fused inputs gives another result.
 */

import { describe, expect, it } from 'vitest';
import { combineRect } from '../label/rectangle.js';
import { aabbaabb } from '../label/xlabels-geom.js';
import { placePortlabel } from '../layout/dot/splines-label.js';
import type { Point } from '../model/geom.js';
import { Edge } from '../model/edge.js';
import { makeEdgeInfo, makePort } from '../model/edgeInfo.js';
import { Graph } from '../model/graph.js';
import { Node } from '../model/node.js';
import { makeNodeInfo } from '../model/nodeInfo.js';
import { getGradientPoints } from '../render/svg-gradient.js';
import { makeSelfEdge } from './splines-selfedge.js';
import { forfunc, taper } from './taper.js';
import type { SplineInfo } from './types.js';

describe('taper.c: lineto(&p, x+cos(direction)*lineout, y+sin(direction)*lineout)', () => {
  const stroke = (c: number[], width: number): Point[] => {
    const list = [0, 2, 4, 6].map((k) => ({ x: c[k]!, y: c[k + 1]! }));
    return taper({ list, size: 4, sflag: 0, eflag: 0, sp: list[0]!, ep: list[3]! }, forfunc, width);
  };

  it('offsets the points of both sides', () => {
    const pts = stroke([2.49, 7.24, 56.87, 129.18, 41.28, 162.34, 17.6, 30], 4.54);
    expect(pts[0]).toEqual({ x: 0.4074313695595812, y: 8.1432208475813201 });
    expect(pts[1]).toEqual({ x: 8.2363236912972315, y: 25.653360220256534 });
    expect(pts[41]).toEqual({ x: 4.5725686304404194, y: 6.3367791524186803 });
  });

  it('drawbevel offsets a bevel point from x in both coordinates', () => {
    const pts = stroke(
      [26.89, 81.41, 143.09, 154.05, -60.260000000000005, 26.929999999999993, 55.94, 99.679999999999993],
      16.55,
    );
    expect(pts).toHaveLength(46);
    expect(pts[6]).toEqual({ x: 67.131724790932722, y: 59.271227169966146 });
  });
});

describe('splines.c:place_portlabel', () => {
  const placed = (pe: Point, pf: Point, labelangle: string, labeldistance: string): Point => {
    const label = { pos: { x: 0, y: 0 }, set: false };
    const bezier = { list: [pf], size: 1, sflag: 1, eflag: 0, sp: pe, ep: pe };
    const edge = {
      attrs: new Map([['labelangle', labelangle], ['labeldistance', labeldistance]]),
      info: { tail_label: label, spl: { list: [bezier], size: 1 } },
    } as unknown as Edge;
    expect(placePortlabel(edge, false)).toBe(true);
    return label.pos;
  };

  it('fuses pe + dist * cos/sin(angle) and the RADIANS product of the angle', () => {
    expect(placed({ x: 47.19, y: 277.08 }, { x: 183.46, y: 64.75 }, '105.47', '1.01'))
      .toEqual({ x: 53.927009635364293, y: 284.60480572327344 });
    expect(placed({ x: 115.61, y: 33.59 }, { x: 81.22, y: 60.23 }, '97.08', '2.44'))
      .toEqual({ x: 103.15900351299133, y: 12.605894432201838 });
  });
});

describe('utils.c:get_gradient_points', () => {
  const points = (c: number[], degrees: number, isRHS: boolean): number[] => {
    const [llx, lly, urx, ury] = c as [number, number, number, number];
    const box = [{ x: llx, y: lly }, { x: llx, y: ury }, { x: urx, y: ury }, { x: urx, y: lly }];
    const { g0, g1 } = getGradientPoints(box, (degrees * Math.PI) / 180, false, isRHS);
    return [g0.x, g0.y, g1.x, g1.y];
  };

  it('fuses center ± half * cos/sin(angle) in the y-up frame', () => {
    expect(points([204.53, 1.25, 355.58000000000004, 104.86], 267, true))
      .toEqual([284.00767309524838, 104.78900304796069, 276.10232690475164, 1.3209969520393026]);
    expect(points([162.68, 252.97, 346.83000000000004, 354.3], 37, true))
      .toEqual([181.22063541239552, 273.14404185200146, 328.28936458760455, 334.12595814799852]);
  });

  it('fuses them in the SVG frame', () => {
    expect(points([171.04, 231, 321.03, 380.72], 268, false))
      .toEqual([248.65228775520407, -380.67439731064951, 243.41771224479587, -231.04560268935049]);
  });
});

describe('fmin/fmax take the operand that is not a NaN', () => {
  it('selfRight: a NaN sizey leaves the minimum step of 2', () => {
    const node = new Node(0, 'n', new Graph('g', 'undirected'));
    node.info = { ...makeNodeInfo(), coord: { x: 0, y: 0 }, lw: 27, rw: 27, ht: 36 };
    const edge = new Edge(node, node, 'e');
    edge.info = makeEdgeInfo(makePort(), makePort());
    const ignoreAll: SplineInfo = {
      swapEnds: () => false, splineMerge: () => false, ignoreSwap: true, isOrtho: false,
    };
    makeSelfEdge([edge], 1, 18, NaN, ignoreAll);
    expect(edge.info.spl!.list[0]!.list.map((p) => p.y)).toEqual([0, 2, 2, 0, -2, -2, 0]);
  });

  it('CombineRect and aabbaabb', () => {
    const box = { boundary: [1, 2, 30, 40] as [number, number, number, number] };
    const open = { boundary: [NaN, 5, NaN, 20] as [number, number, number, number] };
    expect(combineRect(open, box).boundary).toEqual([1, 2, 30, 20]);
    expect(aabbaabb(open, box)).toBe(29 * 15);
  });
});

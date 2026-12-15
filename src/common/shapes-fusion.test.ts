// SPDX-License-Identifier: EPL-2.0

/**
 * The multiply-adds clang fuses in lib/common/shapes.c, and its fmin/fmax on
 * a NaN. Expected values: the C statements compiled with `cc -O2` on arm64
 * (contraction on, as the oracle) and printed with %.17g; with contraction off
 * every one of these inputs gives another result.
 */

import { describe, expect, it } from 'vitest';
import type { RendererPlugin } from '../gvc/context.js';
import { GVRENDER_DOES_TRANSFORM, type RenderJob } from '../gvc/job.js';
import type { Point } from '../model/geom.js';
import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import { makePort } from '../model/edgeInfo.js';
import { compassPort } from './compass-port.js';
import { polyGencode } from './poly-gencode.js';
import { sameSide } from './poly-inside.js';
import { drawFolder } from './poly-shapes-cases.js';
import { interpolatePoint, interpolationPoints } from './poly-shapes-util.js';
import { expandForShape, polygonVertices, starSize } from './poly-sizing.js';
import { cylinderVertices, starVertices } from './poly-vertices.js';
import { sizeReclbl } from './record.js';
import type { FieldT } from './types.js';
import { AttrMap } from '../model/attr-map.js';

/** A job that keeps graph coordinates, and the polygons / ellipses it drew. */
function recordingJob(): { job: RenderJob; polygons: Point[][]; ellipses: { c: Point; rx: number }[] } {
  const polygons: Point[][] = [];
  const ellipses: { c: Point; rx: number }[] = [];
  const renderer = {
    polygon: (pts: Point[]) => { polygons.push(pts); },
    ellipse: (c: Point, rx: number) => { ellipses.push({ c, rx }); },
  } as unknown as RendererPlugin;
  const job = { flags: GVRENDER_DOES_TRANSFORM, obj: null, renderer } as unknown as RenderJob;
  return { job, polygons, ellipses };
}

/** A node drawn `lw + rw` wide whose polygon was sized `sizedWidth` points wide. */
function drawnNode(sides: number, vertices: Point[], x: number, drawn: number, sizedWidth: number): Node {
  const graph = { nodeDefaults: new AttrMap(), info: {} } as unknown as Graph;
  graph.root = graph;
  return {
    name: 'n', attrs: new AttrMap(), root: graph,
    info: {
      coord: { x, y: 0 }, lw: drawn / 2, rw: drawn / 2, ht: 72, width: sizedWidth / 72, height: 1,
      shape_info: { sides, peripheries: 1, vertices, option: { shape: 0 } },
    },
  } as unknown as Node;
}

describe('shapes.c: fused multiply-adds', () => {
  it('poly_gencode: P.x * xsize + ND_coord(n).x on a polygon', () => {
    const { job, polygons } = recordingJob();
    const ring = [75.738907765933803, 0, -1].map((x) => ({ x, y: 0 }));
    polyGencode(job, drawnNode(3, ring, -157.13317586953448, 1.9668173753337459 * 72, 72));
    expect(polygons[0]![0]!.x).toBe(-8.1685760866958965);
  });

  it('poly_gencode: the ellipse of corpus 2781 (issue #236)', () => {
    const { job, ellipses } = recordingJob();
    polyGencode(job, drawnNode(2, [{ x: -27, y: -18 }, { x: 27, y: 18 }], 1, 7.2e25, 54));
    expect(ellipses).toEqual([{ c: { x: 2147483648, y: 0 }, rx: 35999999999999997248536576 }]);
  });

  it('interpolate_pointf', () => {
    expect(interpolatePoint(
      0.16794650694120616,
      { x: -163.08539920370086, y: 77.700679707261713 },
      { x: 209.62693919783177, y: -102.06231527616031 },
    )).toEqual({ x: -100.48966387527467, y: 47.510112622506419 });
  });

  it('same_side: the sign of a point on the line', () => {
    expect(sameSide(
      { x: -12.461480610293062, y: 15.522150229834978 }, { x: 8.7791006458683203, y: 36.953633091527593 },
      { x: -16.626350282308017, y: -33.991441682006965 }, { x: -11.803481193957449, y: 23.344703429419177 },
    )).toBe(false);
  });

  it('round_corners, folder: AF[0].x - 2.25 * (AF[0].x - B[1].x)', () => {
    const { job, polygons } = recordingJob();
    const b = [0, 58.321853082940656, 0, 0, 0].map((x) => ({ x, y: 0 }));
    const af = [245.3244252620959, 0, 0, 0].map((x) => ({ x, y: 0 }));
    drawFolder(af, b, false, { job, renderer: job.renderer! });
    expect(polygons[0]![3]!.x).toBe(-175.43136214100338);
  });

  it('cylinder_vertices: y - (1 - 0.551784) * yr', () => {
    const v = cylinderVertices(10, 231.70586653416279);
    expect(v[1]!.y).toBe(106.41163538758356);
    expect([v[5]!.y, v[10]!.y, v[14]!.y]).toEqual([v[1]!.y, -v[1]!.y, -v[1]!.y]);
  });

  it('star_vertices: r * sin(theta) - offset', () => {
    const v = starVertices(247.09544419965593, 99.275991969310581);
    expect(v[0]!.y).toBe(27.738191832751333);
    expect(v[5]!.y).toBe(-27.738191832751326);
    expect(v[6]!.y).toBe(-117.50086617646413);
    expect(v[8]!.y).toBe(-117.50086617646416);
  });

  it('poly_init: 1. / (1. - SQR(bb.y / height))', () => {
    expect(expandForShape({ x: 158.03912436112384, y: 20.293456299447616 }, 2, 98.90187109989057, 'c').x)
      .toBe(161.47488653782565);
  });

  it('poly_init: RADIANS(orientation) + atan2(P.y, P.x)', () => {
    const { verts } = polygonVertices(
      { x: 117.99897281543599, y: 69.363102326145807 },
      { sides: 5, orientation: 257.19646968732127, distortion: 0, skew: 0 }, false,
    );
    expect(verts[4]).toEqual({ x: -54.229944944428901, y: -13.66055234456311 });
  });
});

describe('shapes.c: fmin / fmax take the operand that is not NaN', () => {
  it('star_size', () => {
    expect(starSize({ x: NaN, y: 10 })).toEqual(starSize({ x: 0, y: 10 }));
  });

  it('alloc_interpolation_points', () => {
    const af = [{ x: NaN, y: 0 }, { x: 0, y: 0 }, { x: 72, y: 0 }];
    expect(interpolationPoints(af, 3, 0)[4]).toEqual({ x: 12, y: 0 });
  });

  it('compassPort: the corner of a node without a width', () => {
    const fns = { insidefn: (_: unknown, p: Point) => Math.abs(p.y) < 18 };
    const n = {
      info: { coord: { x: 0, y: 0 }, lw: NaN, rw: NaN, ht: 36, shape: { fns } }, root: { info: {} },
    } as unknown as Node;
    const pp = makePort();
    compassPort(n, { bp: null, compass: 'n', sides: 0 }, pp);
    expect(pp.p).toEqual({ x: 0, y: 17.797757148742676 });
  });

  it('size_reclbl', () => {
    const leaf = (x: number, y: number): FieldT => ({
      n_flds: 0, lp: { dimen: { x, y } }, LR: false,
    }) as unknown as FieldT;
    const n = { attrs: new AttrMap(), info: {} } as unknown as Node;
    const g = { nodeDefaults: new AttrMap(), root: { nodeDefaults: new AttrMap() } } as unknown as Graph;
    const f = { n_flds: 2, LR: true, fld: [leaf(NaN, NaN), leaf(4, 5)] } as unknown as FieldT;
    expect(sizeReclbl(n, g, f).y).toBe(13);
  });
});

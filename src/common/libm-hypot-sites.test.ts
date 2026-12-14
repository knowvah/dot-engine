// SPDX-License-Identifier: EPL-2.0
/**
 * The call sites of libm's `hypot`, each on an input where `Math.hypot` is one ulp
 * off and the result shows it. Expected values: the C statement with macOS libm,
 * printed with %.17g.
 */

import { describe, expect, it } from 'vitest';
import { pt } from '../../test/helpers/geom.js';
import { averageDirection } from '../layout/dot/sameport.js';
import { makeAddPoly } from '../layout/neato/poly.js';
import { makeObstacle } from '../layout/neato/splines.js';
import { Edge } from '../model/edge.js';
import { Graph } from '../model/graph.js';
import { Node } from '../model/node.js';
import { findOrthoCorners } from '../render/svg-edge-ortho-radius.js';
import { getGradientPoints } from '../render/svg-gradient.js';
import { computeOffsetQR } from './edge-offset.js';
import { polyInside } from './poly-inside.js';
import { interpolationPoints } from './poly-shapes-util.js';
import { ShapeKind, type PolygonT } from './types.js';

/** A node at the origin with the polygon of these vertices. */
function polygonNode(vertices: { x: number; y: number }[], sides = vertices.length): Node {
  const g = new Graph('g', 'undirected');
  const n = new Node(0, 'n', g);
  n.info.coord = pt(0, 0);
  n.info.shape = { kind: ShapeKind.SH_POLY } as unknown as typeof n.info.shape;
  n.info.shape_info = {
    sides, vertices, peripheries: 1, penwidth: 0, option: {},
  } as unknown as PolygonT;
  return n;
}

/** (35.95, 13.36) is the vertex whose length differs; the others close the polygon. */
const PENTAGON = [pt(35.95, 13.36), pt(0, 40), pt(-36, 13), pt(-22, -32), pt(22, -32)];

describe('call sites of hypot', () => {
  it('poly_inside: a point on the ellipse is outside', () => {
    const n = polygonNode([], 1);
    n.info.width = 54 / 72; n.info.height = 36 / 72;
    n.info.outline_width = n.info.width; n.info.outline_height = n.info.height;
    n.info.lw = 27; n.info.rw = 27; n.info.ht = 36;
    const p = pt(-23.059436311283573, 9.363342162232852);
    expect(Math.hypot(p.x / 27, p.y / 18)).toBeLessThan(1);
    expect(polyInside({ node: n } as unknown as Parameters<typeof polyInside>[0], p)).toBe(false);
  });

  it('alloc_interpolation_points', () => {
    const b = interpolationPoints([pt(0, 0), pt(20.96, 63.79), pt(-80, 90), pt(-90, -20)], 4, 0);
    expect(b[1]).toEqual(pt(3.7459085973845236, 11.400358274196506));
  });

  it('computeoffset_qr', () => {
    expect(computeOffsetQR(pt(0, 0), pt(245.18, 218.44), pt(179.24, 89.7), pt(1, 1), 2))
      .toEqual(pt(1.7800867297173304, -0.91175173961131539));
  });

  it('process_corner', () => {
    const [corner] = findOrthoCorners([pt(16.040000000000006, 49.9997), pt(100, 50), pt(100, 90)], 7.47);
    expect(corner!.truncPrev).toEqual(pt(92.530000000047693, 49.999973308718438));
  });

  it('find_prev_distinct: a point at the tolerance is not distinct', () => {
    const off = pt(0.009554007171244492, 0.002953124950253346);
    expect(Math.hypot(off.x, off.y)).toBeGreaterThan(0.01);
    // so both see the long segment before them, and 0.01 apart is no duplicate either;
    // were `off` distinct, the origin would see a diagonal 0.01 long and be no corner
    const corners = findOrthoCorners([pt(-50, 0), off, pt(0, 0), pt(0, 50)], 5);
    expect(corners.map((c) => c.idx)).toEqual([1, 2]);
  });

  it('makeAddPoly and makeObstacle move a vertex along its radius', () => {
    const n = polygonNode(PENTAGON);
    expect(makeAddPoly(n, 4, 4)!.verts[0]).toEqual(pt(0.55138135933319954, 0.20490834383008469));
    expect(makeObstacle(n, { x: 4, y: 4, doAdd: true })!.ps[PENTAGON.length - 1])
      .toEqual(pt(39.699457871990369, 14.753400755766098));
  });

  it('sameport: the average of two directions', () => {
    const g = new Graph('g', 'directed');
    const [u, v, w] = [pt(0, 0), pt(178.23, 65.04), pt(-220.23, 122.6)].map((coord, i) => {
      const n = new Node(i, `n${i}`, g);
      n.info.coord = coord;
      return n;
    });
    expect(averageDirection(u!, [new Edge(u!, v!, ''), new Edge(w!, u!, '')]))
      .toEqual(pt(0.078947632904641935, 0.99687876457408486));
  });

  it('get_gradient_points: the radii', () => {
    const corners = [pt(183.4, 88.49), pt(183.4, 134.72), pt(213.62, 134.72), pt(213.62, 88.49)];
    expect(getGradientPoints(corners, 0, true, true))
      .toEqual({ g0: pt(198.50999999999999, 111.60499999999999), g1: pt(6.9038726677495985, 27.615490670998394) });
  });
});

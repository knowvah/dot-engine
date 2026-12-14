// SPDX-License-Identifier: EPL-2.0

/**
 * The multiply-adds clang fuses in emit.c, ellipse.c and colxlate.c, and their
 * fmin/fmax on a NaN. Expected values: the C statements (for ellipse.c the
 * whole file) compiled with `cc -O2` on arm64 (contraction on, as the oracle)
 * and printed with %.17g; with contraction off every fused input gives another
 * result. The colours are what `dot -Tsvg` prints for the same strings.
 */

import { describe, expect, it } from 'vitest';
import { pt } from '../../test/helpers/geom.js';
import type { RendererPlugin } from '../gvc/context.js';
import { RenderJob } from '../gvc/job.js';
import { initJobViewport } from '../gvc/viewport.js';
import type { Point } from '../model/geom.js';
import { findOrthoCorners } from '../render/svg-edge-ortho-radius.js';
import { stripedBox } from '../render/svg-multicolor.js';
import { colorxlate, hsv2rgb, type GVColor } from './color.js';
import { buildOffsetLists, computeOffsetP, computeOffsetQR } from './edge-offset.js';
import { ellipticWedge } from './ellipse-wedge.js';

describe('ellipse.c:ellipticWedge', () => {
  it('fuses the arc points and the tangents', () => {
    const pts = ellipticWedge(pt(28.78, 53.72), 41.39, 36.58, 0, 3.0787608005179972);
    expect(pts).toHaveLength(103);
    expect([56, 58, 71, 76].map((i) => pts[i])).toEqual([
      { x: 23.641966848096597, y: 90.03591579474754 },
      { x: 21.02608293536453, y: 89.6714207846512 },
      { x: 5.255388074368786, y: 83.83991646244894 },
      { x: 0.12880519076680305, y: 80.14504082809094 }
    ]);
  });
});

describe('colxlate.c', () => {
  it('hsv2rgb fuses 1 - s * f and 1 - s * (1 - f)', () => {
    expect(hsv2rgb(0.26, 0.83, 0.56).r).toBe(0.29971200000000003);
    expect(hsv2rgb(0.08, 0.89, 0.65).g).toBe(0.34918000000000005);
  });

  it('reads an hsv triple as sscanf does, and clamps a NaN to 1', () => {
    const bytes = (name: string): number[] => {
      const color = { type: 'none' } as GVColor;
      colorxlate(name, color, 'rgba');
      if (color.type !== 'rgba') throw new Error(`no rgba for ${name}`);
      return [color.r, color.g, color.b].map((v) => Math.round(v * 255));
    };
    expect(bytes('0.5 nan 1')).toEqual([0, 255, 255]);
    expect(bytes('0.3,0.4,nan')).toEqual([0xad, 0xff, 0x99]);
    expect(bytes('0.5,0x1p-1,1')).toEqual([0x7f, 0xff, 0xff]);
    expect(bytes('.5.5.5')).toEqual([0x3f, 0x7f, 0x7f]);
    expect(bytes('0.1 0.2 0.3x')).toEqual([0x4c, 0x46, 0x3d]);
  });
});

describe('emit.c: parallel edge offsets', () => {
  it('computeoffset_p and computeoffset_qr fuse x * x + y * y', () => {
    expect(computeOffsetP(pt(94.54, 260.38), pt(280.97, 205.73), 2))
      .toEqual({ x: 0.56260461595506672, y: 1.9192383998628193 });
    const q = pt(154.85, 30.89);
    expect(computeOffsetQR(pt(206.48, 39.88), q, q, pt(238.33, 131.22), 2))
      .toEqual({ x: -1.8884825807485428, y: 0.65850854167770012 });
  });

  it('emit_edge_graphics fuses pf - numc2 * offlist', () => {
    const pts = [
      pt(158.31, 164.13), pt(105.37, 253.31), pt(10.23, 122.61), pt(81.36, 167.76),
      pt(299.31, 91.33), pt(298.3, 296.82), pt(228.89, 185.59),
    ];
    expect(buildOffsetLists(pts, 1.5).tmplist[1])
      .toEqual({ x: 102.94454630249926, y: 255.0755521406291 });
  });
});

describe('emit.c:process_corner', () => {
  it('fuses curr ± dir * radius', () => {
    const pts = [pt(40.25, 4.21), pt(119.41, 4.17), pt(119.34, 66.289999999999992)];
    const [corner] = findOrthoCorners(pts, 5.16);
    expect(corner!.truncNext).toEqual({ x: 119.40418545121256, y: 9.3299967239352402 });
    const bent = [pt(8.12, 2.31), pt(32.22, 2.4), pt(32.29, 61.809999999999995)];
    expect(findOrthoCorners(bent, 11.21)[0]!.truncPrev)
      .toEqual({ x: 21.010078166741511, y: 2.3581372213695739 });
  });
});

describe('emit.c:stripedBox', () => {
  it('fuses pts[0].x + xdelta * t for each band', () => {
    const ends: number[] = [];
    const renderer = { polygon: (p: Point[]) => ends.push(p[1]!.x) } as unknown as RendererPlugin;
    const job = new RenderJob('xdot', { measure: () => ({ w: 0, h: 0 }) });
    const box = [pt(13.28, 0), pt(42.83, 0), pt(42.83, 9), pt(13.28, 9)];
    expect(stripedBox(job, box, 'red;0.49:blue;0.29:green', false, renderer)).toBe(0);
    expect(ends).toEqual([27.759499999999999, 36.329000000000001, 42.83]);
  });
});

describe('emit.c:init_job_viewport', () => {
  it('fmin takes the scale that is not a NaN', () => {
    const bb = { ll: pt(0, 0), ur: pt(NaN, 200) };
    const size = { x: 100, y: 100, filled: false };
    expect(initJobViewport(bb, size, pt(0, 0)).zoom).toBe(0.5);
  });
});

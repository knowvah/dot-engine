// SPDX-License-Identifier: EPL-2.0

/**
 * Multicolor region fills: stripedBox and wedgedEllipse.
 *
 * Ports the REGION-fill functions from lib/common/emit.c. These are called
 * from poly-gencode (S1) for style=striped polygon nodes and style=wedged
 * ellipse nodes when fillcolor is a multi-segment color list.
 *
 * @see lib/common/emit.c:stripedBox
 * @see lib/common/emit.c:wedgedEllipse
 */

import type { Point } from '../model/geom.js';
import type { ObjState, RenderJob } from '../gvc/job.js';
import type { RendererPlugin } from '../gvc/context.js';
import { FillType } from '../gvc/context.js';
import { ellipticWedge, TWOPI } from '../common/ellipse-wedge.js';
import { fma } from '../common/fma.js';
import { parseSegs } from '../common/multicolor.js';
import { transformPoint } from '../gvc/device-transform.js';
import { resolveRenderColor } from './color-resolve.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/**
 * Thin-line pen width used for multicolor band/wedge outlines.
 * @see lib/common/emit.c:THIN_LINE
 */
export const THIN_LINE = 0.5;

// ---------------------------------------------------------------------------
// Shared render context
// ---------------------------------------------------------------------------

/** Render job + plugin pair threaded through helpers. */
interface RenderCtx { job: RenderJob; renderer: RendererPlugin; }

/**
 * The state the regions are drawn with: a thin pen, and a flat fill. C passes
 * `filled = 1`, never GRADIENT, to gvrender_polygon and gvrender_beziercurve;
 * the port's renderers read the gradient from obj.fill, which `filled,striped`
 * has set. Returns the call that puts the object's own pen and fill back.
 * @see lib/common/emit.c:wedgedEllipse, stripedBox (save_penwidth > THIN_LINE)
 */
function thinSolid(obj: ObjState | null): () => void {
  if (obj === null) return () => undefined;
  const { penWidth, fill } = obj;
  if (penWidth > THIN_LINE) obj.penWidth = THIN_LINE;
  obj.fill = FillType.Solid;
  return () => { obj.penWidth = penWidth; obj.fill = fill; };
}

// ---------------------------------------------------------------------------
// wedgedEllipse
// @see lib/common/emit.c:wedgedEllipse
// ---------------------------------------------------------------------------

/** The ellipse being filled, in graph coordinates (y up). */
interface EllipseParams { ctr: Point; xsemi: number; ysemi: number; }

/** One wedge segment descriptor. */
interface WedgeSeg { angle0: number; t: number; isLast: boolean; color: string; }

/** Draw one wedge; return updated angle0. */
function drawWedge(seg: WedgeSeg, e: EllipseParams, ctx: RenderCtx): number {
  const angle1 = seg.isLast ? TWOPI : fma(TWOPI, seg.t, seg.angle0);
  const obj = ctx.job.obj;
  // Resolve the wedge segment color (C's gvrender_set_fillcolor) so a raw
  // fillcolor spec cannot reach fill="..." as a verbatim type:'string' paint.
  if (obj !== null) obj.fillColor = resolveRenderColor(seg.color);
  const wedge = ellipticWedge(e.ctr, e.xsemi, e.ysemi, seg.angle0, angle1);
  // gvrender_beziercurve: the wedge is built in graph coordinates and mapped
  // afterwards, by whatever the renderer's frame asks for
  ctx.renderer.bezier(wedge.map((p) => transformPoint(p, ctx.job)), true, ctx.job);
  return angle1;
}

/**
 * Fill an ellipse with multiple pie-wedge sectors, one per color segment.
 *
 * `pf` is the ellipse's 2-point bounding box in graph coordinates (y up), as
 * C's `AF`. Thin pen (THIN_LINE) for each wedge; caller draws boundary
 * unfilled after.
 *
 * Returns 0 → ok; 1 or 2 → parse error.
 *
 * @see lib/common/emit.c:wedgedEllipse
 */
export function wedgedEllipse(
  job: RenderJob, pf: Point[], clrs: string, renderer: RendererPlugin,
  context?: () => string,
): number {
  const { segs, error } = parseSegs(clrs, context);
  if (error === 1 || error === 2) return error;
  const ctr: Point = { x: (pf[0]!.x + pf[1]!.x) / 2, y: (pf[0]!.y + pf[1]!.y) / 2 };
  const e: EllipseParams = { ctr, xsemi: pf[1]!.x - ctr.x, ysemi: pf[1]!.y - ctr.y };
  const ctx: RenderCtx = { job, renderer };
  const restore = thinSolid(job.obj);
  let angle0 = 0;
  try {
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]!;
      if (s.color === null) break;
      if (s.t > 0) {
        angle0 = drawWedge({ angle0, t: s.t, isLast: i + 1 === segs.length, color: s.color }, e, ctx);
      }
    }
  } finally {
    restore();
  }
  return error;
}

// ---------------------------------------------------------------------------
// stripedBox
// @see lib/common/emit.c:stripedBox
// ---------------------------------------------------------------------------

/** One stripe band descriptor. */
interface BandSeg { color: string; isLast: boolean; xdelta: number; t: number; lastx: number; }

/** Draw one stripe band; advance p[0].x and p[3].x in place. */
function drawBand(p: Point[], seg: BandSeg, ctx: RenderCtx): void {
  const obj = ctx.job.obj;
  if (obj !== null) obj.fillColor = resolveRenderColor(seg.color);
  p[1]!.x = p[2]!.x = seg.isLast ? seg.lastx : fma(seg.xdelta, seg.t, p[0]!.x);
  // gvrender_polygon maps the band from graph coordinates to the renderer's frame
  ctx.renderer.polygon(p.map((v) => transformPoint(v, ctx.job)), true, ctx.job);
  p[0]!.x = p[3]!.x = p[1]!.x;
}

/**
 * Fill a rectangular box with vertical color stripes.
 *
 * `pts` are the box's 4 corners in graph coordinates (y up), as C's `AF`.
 * `rotate` swaps corner order (true = vertical stripes, C default).
 * Thin pen; caller draws boundary polygon unfilled after.
 *
 * Returns 0 → ok; 1 or 2 → parse error.
 *
 * @see lib/common/emit.c:stripedBox
 */
export function stripedBox(
  job: RenderJob, pts: Point[], clrs: string,
  rotate: boolean, renderer: RendererPlugin, context?: () => string,
): number {
  const { segs, error } = parseSegs(clrs, context);
  if (error === 1 || error === 2) return error;
  // @see lib/common/emit.c:stripedBox (if (rotate))
  const p: Point[] = rotate
    ? [{ ...pts[2]! }, { ...pts[3]! }, { ...pts[0]! }, { ...pts[1]! }]
    : [{ ...pts[0]! }, { ...pts[1]! }, { ...pts[2]! }, { ...pts[3]! }];
  const lastx = p[1]!.x;
  const xdelta = p[1]!.x - p[0]!.x;
  p[1]!.x = p[2]!.x = p[0]!.x;
  const ctx: RenderCtx = { job, renderer };
  const restore = thinSolid(job.obj);
  try {
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]!;
      if (s.color === null) break;
      if (s.t > 0) {
        drawBand(p, { color: s.color, isLast: i + 1 === segs.length, xdelta, t: s.t, lastx }, ctx);
      }
    }
  } finally {
    restore();
  }
  return error;
}

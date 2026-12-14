// SPDX-License-Identifier: EPL-2.0
//
// Special node-shape rendering — a faithful port of C's round_corners shape
// switch (lib/common/shapes.c:709), which draws the SBOLv synthetic-biology
// shapes, the box family, the arrows, and cylinder as custom polygons. Without
// this the port drew every special shape as a plain box.
//
// This module is the dispatcher; the bevel/helper machinery lives in
// poly-shapes-util.ts and the per-shape vertex generators in
// poly-shapes-cases.ts.

import { RenderError } from '../errors.js';
import type { Point } from '../model/geom.js';
import type { Node } from '../model/node.js';
import type { GVColor } from './color.js';
import {
  type ShapeCtx, interpolationPoints, renderShapeBezier,
  renderShapePolygon, renderShapePolyline,
} from './poly-shapes-util.js';
import {
  BOX3D, COMPONENT, DOGEAR, CDS, TAB, FOLDER, PROMOTER, TERMINATOR, UTR,
  INSULATOR, RIBOSITE, RNASTAB, PROTEASESITE, PROTEINSTAB,
  PRIMERSITE, RESTRICTIONSITE, FIVEPOVERHANG, THREEPOVERHANG, NOVERHANG,
  ASSEMBLY, SIGNATURE, RPROMOTER, RARROW, LARROW, LPROMOTER, CYLINDER, STAR,
} from './shapeData.js';
import * as C from './poly-shapes-cases.js';
import * as C2 from './poly-shapes-cases2.js';

export type { ShapeCtx } from './poly-shapes-util.js';

/** One shape-case renderer: (af, b, filled, ctx) → void. */
type Case = (af: Point[], b: Point[], filled: boolean, ctx: ShapeCtx) => void;

/** option.shape → renderer. A shape absent here is not yet ported. */
const CASES: ReadonlyMap<number, Case> = new Map<number, Case>([
  [CDS, C.drawCds],
  [DOGEAR, C.drawDogear],
  [TAB, C.drawTab],
  [FOLDER, C.drawFolder],
  [BOX3D, C.drawBox3d],
  [COMPONENT, C.drawComponent],
  [PROMOTER, C.drawPromoter],
  [TERMINATOR, C.drawTerminator],
  [UTR, C.drawUtr],
  [INSULATOR, C.drawInsulator],
  [RIBOSITE, C.drawRibosite],
  [RNASTAB, C.drawRnastab],
  [PROTEASESITE, C.drawProteasesite],
  [PROTEINSTAB, C.drawProteinstab],
  [PRIMERSITE, C2.drawPrimersite],
  [RESTRICTIONSITE, C2.drawRestrictionsite],
  [FIVEPOVERHANG, C2.drawFivepoverhang],
  [THREEPOVERHANG, C2.drawThreepoverhang],
  [NOVERHANG, C2.drawNoverhang],
  [ASSEMBLY, C2.drawAssembly],
  [SIGNATURE, C2.drawSignature],
  [RPROMOTER, C2.drawRpromoter],
  [RARROW, C2.drawRarrow],
  [LARROW, C2.drawLarrow],
  [LPROMOTER, C2.drawLpromoter],
]);

/**
 * Draw one periphery ring of a special-shape node, mirroring round_corners.
 * A shape that is not yet ported throws (loud) — never a silent plain box.
 * @see lib/common/shapes.c:709 round_corners; :739 switch
 */
export function drawSpecialShape(
  shape: number, ring: Point[], filled: boolean, ctx: ShapeCtx,
): void {
  // C handles cylinder before allocating B[] (round_corners:734); it is a
  // bezier outline + an unfilled top arc, not a B[]-derived polygon.
  if (shape === CYLINDER) {
    drawCylinder(ring, filled, ctx);
    return;
  }
  const draw = CASES.get(shape);
  if (draw === undefined) {
    throw new RenderError(
      'special shape ' + String(shape) + ' not yet ported', 'UNSUPPORTED_FEATURE',
    );
  }
  const b = interpolationPoints(ring, ring.length, shape);
  draw(ring, b, filled, ctx);
}

/**
 * CYLINDER: the 19-point control polygon as a (filled) bezier outline, plus a
 * 7-point unfilled top arc mirrored across AF[0].y.
 * @see lib/common/shapes.c:4199 cylinder_draw
 */
function drawCylinder(ring: Point[], filled: boolean, ctx: ShapeCtx): void {
  renderShapeBezier(ring, ctx, filled);
  const y02 = 2 * ring[0]!.y;
  const top: Point[] = [ring[0]!];
  for (let i = 1; i <= 5; i++) top.push({ x: ring[i]!.x, y: y02 - ring[i]!.y });
  top.push(ring[6]!);
  renderShapeBezier(top, ctx, false);
}

/** Render context for the round_corners dispatcher (shape + style flags). */
export interface RoundCtx extends ShapeCtx {
  shape: number;
  diagonals: boolean;
  rounded: boolean;
}

/**
 * Dispatch one periphery ring of a node with special corners, mirroring
 * round_corners: diagonals → shape switch → rounded.
 * @see lib/common/shapes.c:709 round_corners (:722 diagonals, :725 shape, :727 rounded)
 */
export function drawRoundCorners(ring: Point[], filled: boolean, ctx: RoundCtx): void {
  // STAR is a port-internal marker on option.shape selecting the star vertex
  // generator (poly-vertices.ts); C's p_star has option.shape=0, so it is NOT a
  // round_corners special shape. Exclude it here so a style=rounded/diagonals
  // star falls through to rounded_draw/diagonals_draw over its star vertices,
  // matching C. Mirrors the identical guard in poly-gencode renderPolygonRing.
  // @see lib/common/shapes.c:p_star (no option.shape) / round_corners
  if (ctx.diagonals) diagonalsDraw(ring, filled, ctx);
  else if (ctx.shape !== 0 && ctx.shape !== STAR) drawSpecialShape(ctx.shape, ring, filled, ctx);
  else if (ctx.rounded) roundedDraw(ring, filled, ctx);
}

/** diagonals: the plain polygon plus a corner-cutoff polyline per side.
 * @see lib/common/shapes.c:619 diagonals_draw */
function diagonalsDraw(ring: Point[], filled: boolean, ctx: ShapeCtx): void {
  const sides = ring.length;
  const b = interpolationPoints(ring, sides, 0);
  renderShapePolygon(ring, ctx, filled);
  for (let seg = 0; seg < sides; seg++) {
    renderShapePolyline([b[3 * seg + 2]!, b[3 * seg + 4]!], ctx);
  }
}

/** rounded: a Bézier outline through the per-corner inset curve points.
 * @see lib/common/shapes.c rounded_draw */
function roundedDraw(ring: Point[], filled: boolean, ctx: ShapeCtx): void {
  emitRoundedBezier(ring, filled, ctx);
}

/**
 * Emit one rounded boundary as a single Bézier `<path>`, the reusable core of
 * C's `rounded_draw` (the rounded branch of `round_corners`). `ring` is the
 * periphery corner polygon in graph coordinates (C's AF). Shared by poly nodes (`roundedDraw`), rounded clusters
 * (`renderOneCluster`), and rounded records/Mrecord (`recordGencode`), matching
 * C's single `round_corners` call from poly_gencode/record_gencode/emit_clusters.
 * @see lib/common/shapes.c:rounded_draw
 */
export function emitRoundedBezier(
  ring: Point[], filled: boolean, ctx: ShapeCtx,
): void {
  const sides = ring.length;
  const b = interpolationPoints(ring, sides, 0, true);
  const pts: Point[] = [];
  for (let seg = 0; seg < sides; seg++) {
    pts.push(b[4 * seg]!, b[4 * seg + 1]!, b[4 * seg + 1]!, b[4 * seg + 2]!, b[4 * seg + 2]!, b[4 * seg + 3]!);
  }
  pts.push(pts[0]!, pts[1]!);
  renderShapeBezier(pts.slice(1), ctx, filled);
}

/** Mcircle: two horizontal chords on an ellipse (style=diagonals, sides<=2).
 * The chords come from the node's size, so every periphery repeats them.
 * `coord` is ND_coord as the caller resolved it.
 * @see lib/common/shapes.c:Mcircle_hack */
export function mcircleHack(n: Node, coord: Point, ctx: ShapeCtx): void {
  const { x, y } = { x: 0.6614, y: 0.75 }; // x^2 + y^2 = 1.0
  const p = { x: n.info.rw * x, y: (y * n.info.ht) / 2.0 }; // assume node is symmetric
  const right = { x: p.x + coord.x, y: p.y + coord.y };
  const leftX = right.x - 2 * p.x;
  const lowY = right.y - 2 * p.y;
  renderShapePolyline([right, { x: leftX, y: right.y }], ctx);
  renderShapePolyline([{ x: right.x, y: lowY }, { x: leftX, y: lowY }], ctx);
}

/** underline: borderless fill, then only the bottom edge (AF[2]→AF[3]) stroked
 * with `penColor`, the node's own colour. That is not always the pen the caller
 * left: with peripheries=0 poly_gencode has made it transparent by now.
 * @see lib/common/shapes.c:poly_gencode (underline branch) */
export function underlineDraw(
  ring: Point[], filled: boolean, ctx: ShapeCtx, penColor: GVColor,
): void {
  const obj = ctx.job.obj;
  if (obj) obj.penColor = { type: 'none' };
  try {
    renderShapePolygon(ring, ctx, filled);
  } finally {
    if (obj) obj.penColor = penColor;
  }
  renderShapePolyline([ring[2]!, ring[3]!], ctx);
}

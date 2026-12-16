// SPDX-License-Identifier: EPL-2.0

/**
 * Shape rendering (polygon/ellipse + label) for polygon nodes.
 *
 * @see lib/common/shapes.c:poly_gencode
 */

import { agNameOf } from '../model/cgraph-ops.js';
import type { Node } from '../model/node.js';
import type { Point } from '../model/geom.js';
import type { RenderJob } from '../gvc/job.js';
import type { RendererPlugin } from '../gvc/context.js';
import { gvrenderTextspan, withLabelEmitState } from '../gvc/textspan-emit.js';
import type { PolygonT, TextlabelT, GraphvizPolygonStyle, ShapeDesc } from './types.js';
import type { TextSpan } from './emit-types.js';
import { fma } from './fma.js';
import { STAR } from './shapeData.js';
import type { PlacedHtml } from './htmltable-pos.js';
import type { ObjState } from '../gvc/job.js';
import { emitInNodeAnchor } from '../gvc/node-map-data.js';
import { emitHtmlLabel } from './htmltable-emit.js';
import { transformPoint } from '../gvc/device.js';
import { nodeAttr } from './poly-init.js';
import { isPointNode } from './node-shape.js';
import { applyNodeStyle, findFill, pointFillColor, resolveNodeStyle } from './node-style.js';
import type { GVColor } from './color.js';
import type { PolyStyleFlags } from './style-resolve.js';
import { stripedBox, wedgedEllipse } from '../render/svg-multicolor.js';
import { resolveRenderColor, reportColorNames } from '../render/color-resolve.js';
import { htmlLabelColors } from './htmltable-emit-fill.js';
import { drawRoundCorners, mcircleHack, underlineDraw } from './poly-shapes.js';
import { gvrenderUsershape } from '../gvc/render-usershape.js';

// ---------------------------------------------------------------------------
// Multicolor test
// ---------------------------------------------------------------------------

/**
 * True when the fillcolor string contains more than one color segment.
 * @see lib/common/shapes.c:2917 multicolor()
 */
function isMulticolor(fillcolor: string): boolean {
  return fillcolor.includes(':');
}

// ---------------------------------------------------------------------------
// Periphery ring renderers
// ---------------------------------------------------------------------------

/**
 * Render one ellipse periphery ring for a node. poly_gencode hands
 * gvrender_ellipse the two absolute corners AF; it passes the renderer the
 * centre mid_pointf(AF[0], AF[1]) and the corner AF[1], and the renderer
 * prints rx/ry as corner - centre. Computing the radii in that order (not from
 * the relative vertices) keeps C's rounding: at |coord| where the double
 * spacing exceeds the radius, coord ± r rounds back to coord and the radius
 * collapses to 0 (corpus 2784, y = 1.08e18).
 * @see lib/gvc/gvrender.c:gvrender_ellipse (af[0] = mid_pointf, af[1] = pf[1])
 * @see plugin/core/gvrender_core_svg.c:svg_ellipse (rx = A[1].x - A[0].x)
 */
export function renderEllipse(
  af: Point[], renderer: RendererPlugin, job: RenderJob, filled: boolean,
): void {
  // sides <= 2, so renderPeripheries built exactly the two corners
  const af0 = af[0]!;
  const af1 = af[1]!;
  const mid = { x: (af0.x + af1.x) / 2.0, y: (af0.y + af1.y) / 2.0 };
  const center = transformPoint(mid, job);
  renderer.ellipse(center, af1.x - mid.x, af1.y - mid.y, filled, job);
}

/** Render one polygon periphery ring for a node. */
export function renderPolygon(
  af: Point[], renderer: RendererPlugin, job: RenderJob, filled: boolean,
): void {
  renderer.polygon(af.map((v) => transformPoint(v, job)), filled, job);
}

/** Bundled render context for periphery ring helpers. */
interface RingCtx {
  renderer: RendererPlugin;
  job: RenderJob;
  style: PolyStyleFlags;
  fillcolor: string;
  node: Node; // the `in node %s` AGPREV of a parseSegs rv > 1; Mcircle_hack's size
  coord: Point; // ND_coord, resolved
  penColor: GVColor; // poly_gencode's `pencolor`: the node's, not the transparent one
  shape: number;
  diagonals: boolean;
  rounded: boolean;
  underline: boolean;
}

/**
 * Render one ellipse periphery ring, dispatching to wedgedEllipse when
 * style.wedged + j==0 + multicolor fillcolor.
 * @see lib/common/shapes.c:poly_gencode :3026-3033
 */
function renderEllipseRing(
  af: Point[], filled: boolean, j: number, ctx: RingCtx,
): void {
  const { renderer, job } = ctx;
  if (ctx.style.wedged && j === 0 && isMulticolor(ctx.fillcolor)) {
    wedgedEllipse(job, af, ctx.fillcolor, renderer, () => `in node ${agNameOf(ctx.node)}`);
    renderEllipse(af, renderer, job, false); // boundary unfilled
  } else {
    renderEllipse(af, renderer, job, filled);
  }
  // Mcircle: two chords after the ellipse. @see lib/common/shapes.c:3034
  if (ctx.diagonals) mcircleHack(ctx.node, ctx.coord, ctx);
}

/**
 * Striped ring: the multicolor box (innermost ring only) under an unfilled
 * boundary polygon.
 * @see lib/common/shapes.c:poly_gencode :3037-3043
 */
function renderStripedRing(af: Point[], j: number, ctx: RingCtx): void {
  const { renderer, job } = ctx;
  if (j === 0) stripedBox(job, af, ctx.fillcolor, true, renderer, () => `in node ${agNameOf(ctx.node)}`);
  renderPolygon(af, renderer, job, false);
}

function renderPolyRing(
  af: Point[], filled: boolean, j: number, ctx: RingCtx,
): void {
  // C dispatch order: striped, underline, SPECIAL_CORNERS, plain.
  // @see lib/common/shapes.c:poly_gencode :3037-3052
  if (ctx.style.striped) renderStripedRing(af, j, ctx);
  else if (ctx.underline) underlineDraw(af, filled, ctx, ctx.penColor);
  // STAR carries a custom vertex generator but draws as a PLAIN filled polygon
  // (C's p_star has option.shape=0 — no special-draw style), unlike CYLINDER and
  // the biological shapes. @see lib/common/shapes.c:p_star / poly_gencode
  else if ((ctx.shape !== 0 && ctx.shape !== STAR) || ctx.diagonals || ctx.rounded) {
    drawRoundCorners(af, filled, ctx);
  } else renderPolygon(af, ctx.renderer, ctx.job, filled);
}

/**
 * `AF[i].x = P.x * xsize + ND_coord(n).x`: ring `j` of `verts` in graph coordinates.
 * The scale and the node position meet in one C expression, which clang
 * contracts into one fmadd per coordinate, so they are applied together here.
 * @see lib/common/shapes.c:poly_gencode :3023, :3073
 */
function absoluteRing(verts: Point[], j: number, sides: number, frame: NodeFrame): Point[] {
  const { scale, coord } = frame;
  const af: Point[] = [];
  for (let i = j * sides; i < (j + 1) * sides; i++) {
    const v = verts[i]!;
    af.push({ x: fma(v.x, scale.x, coord.x), y: fma(v.y, scale.y, coord.y) });
  }
  return af;
}

/**
 * Draw the node boundary: one ring per periphery, innermost first.
 * The `filled` flag is passed to the FIRST ring (j===0) only; all
 * later rings receive false — matching C: `filled = 0` after first ring.
 *
 * @see lib/common/shapes.c:poly_gencode (peripheries draw loop, :3018-3056)
 */
function renderPeripheries(
  poly: PolygonT, frame: NodeFrame, filled: boolean, ctx: RingCtx,
): void {
  const sides = poly.sides <= 2 ? 2 : poly.sides;
  const verts = poly.vertices!;
  for (let j = 0; j < poly.peripheries; j++) {
    if (verts.length < (j + 1) * sides) break;
    const af = absoluteRing(verts, j, sides, frame);
    // C: filled applies to j===0 only; filled=0 for all later rings.
    const ringFilled = j === 0 ? filled : false;
    if (poly.sides <= 2) {
      renderEllipseRing(af, ringFilled, j, ctx);
    } else {
      renderPolyRing(af, ringFilled, j, ctx);
    }
  }
}

// ---------------------------------------------------------------------------
// User shapes / images
// ---------------------------------------------------------------------------

/** The `custom` shape: a user shape only when `shapefile` names a file. */
const CUSTOM_SHAPE_NAME = 'custom';

/**
 * The image name poly_gencode hands to gvrender_usershape, or undefined when
 * the node draws none: a usershape shape (a `custom` one needs a non-empty
 * `shapefile`, otherwise the shape's own name is the file) or a non-empty
 * `image=`.
 * @see lib/common/shapes.c:poly_gencode :3058-3067
 */
function usershapeName(n: Node): string | undefined {
  const shape = n.info.shape as ShapeDesc | undefined;
  if (shape?.usershape === true) {
    if (shape.name !== CUSTOM_SHAPE_NAME) return shape.name;
    const shapefile = nodeAttr(n, n.root, 'shapefile');
    return shapefile !== undefined && shapefile !== '' ? shapefile : undefined;
  }
  const image = nodeAttr(n, n.root, 'image');
  return image !== undefined && image !== '' ? image : undefined;
}

/**
 * Draw the node's image over its innermost periphery.
 * `filled` is C's value after the peripheries loop (0 once any periphery was
 * drawn); it is only meaningful to loadimage plugins that paint a background.
 * @see lib/common/shapes.c:poly_gencode :3068-3080
 */
function renderUsershape(n: Node, d: NodeDrawCtx): void {
  const name = usershapeName(n);
  if (name === undefined) return;
  const { poly } = d;
  const sides = poly.sides <= 2 ? 2 : poly.sides;
  // get coords of innermost periphery
  const af = absoluteRing(poly.vertices!, 0, sides, d);
  gvrenderUsershape(
    d.ringCtx.job, name, af, poly.peripheries === 0 && d.filled,
    nodeAttr(n, n.root, 'imagescale') ?? 'false',
    nodeAttr(n, n.root, 'imagepos') ?? 'mc',
  );
}

// ---------------------------------------------------------------------------
// Label rendering
// ---------------------------------------------------------------------------

/**
 * Render the text label for a node.
 *
 * @see lib/common/labels.c:emit_label
 * @see lib/common/shapes.c:poly_gencode (sets ND_label.pos = ND_coord)
 */
export function renderLabel(
  label: TextlabelT,
  coord: Point,
  renderer: RendererPlugin,
  job: RenderJob,
): void {
  if (label.u.kind !== 'txt' || label.u.nspans < 1) return;
  // gvrender_set_pencolor(job, lp->fontcolor), once, before the spans.
  reportColorNames([label.fontcolor]);
  label.pos = coord;
  label.set = true;
  // First-span baseline per valign (labelloc). @see lib/common/labels.c:240-251
  const VALIGN_TOP = 't'.charCodeAt(0);
  const VALIGN_BOTTOM = 'b'.charCodeAt(0);
  let py = label.valign === VALIGN_TOP
    ? coord.y + label.space.y / 2.0 - label.fontsize
    : label.valign === VALIGN_BOTTOM
      ? coord.y - label.space.y / 2.0 + label.dimen.y - label.fontsize
      : coord.y + label.dimen.y / 2.0 - label.fontsize;
  for (let i = 0; i < label.u.nspans; i++) {
    const span = label.u.span[i] as TextSpan;
    // @see lib/common/labels.c:emit_label (254-266)
    const px = span.just === 'l' ? coord.x - label.space.x / 2.0
      : span.just === 'r' ? coord.x + label.space.x / 2.0
      : coord.x;
    gvrenderTextspan(renderer, { x: px, y: py }, span, job);
    py -= span.size.y;
  }
}

/** Dispatch HTML or text label rendering for a node. */
function renderNodeLabel(
  n: Node,
  coord: Point,
  renderer: RendererPlugin,
  job: RenderJob,
): void {
  const label = n.info.label as TextlabelT | undefined;
  if (label === undefined) return;
  if (label.html && label.u.kind === 'html') {
    label.pos = coord;
    label.set = true;
    // Route the HTML label's box/fill/text ops into the node LABEL emit-state
    // (→ _ldraw_ for xdot), not the node DRAW state. SVG ignores emit_state.
    const html = label.u.html as PlacedHtml;
    reportColorNames(htmlLabelColors(html));
    withLabelEmitState(job, () => emitHtmlLabel(html, coord, renderer, job));
  } else {
    renderLabel(label, coord, renderer, job);
  }
}

/**
 * Compute effective poly for borderless-filled case; applies the pen C sets:
 * poly_gencode's is transparent, point_gencode's is the fill colour.
 * C: if (peripheries==0 && filled && pfilled) { peripheries=1; pencolor=transparent }
 * @see lib/common/shapes.c:3012-3016 · :3291-3295 point_gencode
 */
function prepareDrawPoly(n: Node, poly: PolygonT, filled: boolean, obj: ObjState): PolygonT {
  if (poly.peripheries !== 0 || !filled) return poly;
  // gvrender_set_pencolor resolves (and may report) the name like any other.
  obj.penColor = isPointNode(n) ? pointFillColor(n) : resolveRenderColor('transparent');
  return { ...poly, peripheries: 1 };
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

/** Where poly_gencode puts a vertex: ND_coord, and the xsize/ysize scale. */
interface NodeFrame {
  coord: Point;
  scale: Readonly<Point>;
}

/** Resolved draw inputs for polyGencode — reduces CCN of the entry point. */
interface NodeDrawCtx extends NodeFrame {
  poly: PolygonT;
  filled: boolean;
  ringCtx: RingCtx;
}

/** C's xsize/ysize when the drawn size is the sized one. */
const UNSCALED: Readonly<Point> = { x: 1, y: 1 };

/**
 * C poly_gencode scales every vertex by xsize/ysize = (ND_lw+ND_rw) /
 * INCH2PS(ND_width) etc. (shapes.c:3010-3011) — squashing the polygon back to
 * the lw/rw/ht extent when an engine leaves ND_width/ND_height divergent
 * (patchwork's finishNode lets poly_init clobber them while the tile survives
 * in lw/rw/ht). On the normal path C's factor is EXACTLY 1.0 by construction
 * (gv_nodesize derives lw/rw from INCH2PS(ND_width)); the port's compressed
 * dataflow can land at 1±ULP where C is exactly 1, so identity-within-ULP is
 * treated as C's exact-1 case.
 */
function vertexScale(n: Node): Readonly<Point> {
  const info = n.info;
  if (info.width === undefined || info.height === undefined) return UNSCALED;
  const xsize = (info.lw + info.rw) / (info.width * 72);
  const ysize = info.ht / (info.height * 72);
  if (Math.abs(xsize - 1) < 1e-9 && Math.abs(ysize - 1) < 1e-9) return UNSCALED;
  return { x: xsize, y: ysize };
}

/** Validate and resolve poly/style context for a node; returns null if skip. */
function resolveNodeDrawCtx(job: RenderJob, n: Node): NodeDrawCtx | null {
  const poly = n.info.shape_info as PolygonT | undefined;
  if (poly === undefined || poly.vertices === undefined) return null;
  const coord = n.info.coord ?? { x: 0, y: 0 };
  const obj = job.obj;
  const style = resolveNodeStyle(n);
  const styleFlags = style.flags;
  const filled = obj !== null && applyNodeStyle(obj, n, job, style);
  const penColor = obj?.penColor ?? { type: 'none' }; // before prepareDrawPoly's
  const drawPoly = obj !== null ? prepareDrawPoly(n, poly, filled, obj) : poly;
  const ringCtx: RingCtx = {
    renderer: job.renderer!,
    job,
    style: styleFlags,
    fillcolor: findFill(n),
    node: n,
    coord,
    penColor,
    ...specialCornerFlags(drawPoly.option, styleFlags),
  };
  return { poly: drawPoly, coord, scale: vertexScale(n), filled, ringCtx };
}

/**
 * Combine the shape's polygon-option flags with the style-attribute flags, as
 * C does (checkStyle: istyle = style_or(istyle, poly->option)).
 */
function specialCornerFlags(
  opt: GraphvizPolygonStyle, style: PolyStyleFlags,
): { shape: number; diagonals: boolean; rounded: boolean; underline: boolean } {
  return {
    shape: opt.shape,
    diagonals: opt.diagonals || style.diagonals,
    rounded: opt.rounded || style.rounded,
    underline: opt.underline || style.underline,
  };
}

/**
 * Render node shape (polygon/ellipse) and label; shape codefn, from walkNodes.
 * @see lib/common/shapes.c:poly_gencode
 */
export function polyGencode(rawJob: unknown, rawNode: unknown): void {
  const job = rawJob as RenderJob;
  const n = rawNode as Node;
  const renderer = job.renderer;
  if (!renderer) return;
  const ctx = resolveNodeDrawCtx(job, n);
  if (ctx === null) return;
  // The node anchor reads job.obj, which renderNode filled (initObjMapData).
  // On the map device (EMIT_CLUSTERS_LAST) it opens after the shape and label,
  // so an inner HTML cell's area precedes the node's; the label's cells write
  // their map rects on the label's own obj (allocObj), not on the node's.
  emitInNodeAnchor(renderer, job, () => {
    renderPeripheries(ctx.poly, { coord: ctx.coord, scale: ctx.scale }, ctx.filled, ctx.ringCtx);
    // point_gencode has no usershape branch.
    if (!isPointNode(n)) renderUsershape(n, ctx);
    // point_gencode never emits a label (AD-3).
    if (!isPointNode(n)) renderNodeLabel(n, ctx.coord, renderer, job);
  });
}

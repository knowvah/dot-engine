// SPDX-License-Identifier: EPL-2.0

/**
 * Node style, fill and pen: what checkStyle, stylenode, findFill, penColor and
 * the colour block of the node codefns leave on the render object.
 *
 * @see lib/common/shapes.c:checkStyle, stylenode, poly_gencode
 */

import type { Node } from '../model/node.js';
import type { ObjState, RenderJob } from '../gvc/job.js';
import type { GVColor } from './color.js';
import { FillType } from '../gvc/context.js';
import { checkStyleTokens, isBox, isEllipse, gvrenderSetStyle } from '../gvc/gvrender-set-style.js';
import { resolveFillColorName, resolveRenderColor } from '../render/color-resolve.js';
import { svgNodeId } from '../render/svg-id.js';
import { nodeAttr } from './attr-get.js';
import { isPointNode, nodeShapeDesc } from './node-shape.js';
import type { PolyStyleFlags, ResolvedFill } from './style-resolve.js';
import {
  parseStyleFlags,
  resolveNodeFillEx,
  resolvePenColor,
  resolvePenType,
  resolvePenWidth,
  styleTokens,
} from './style-resolve.js';
import type { PolygonT } from './types.js';
import { ShapeKind } from './types.js';

/** @see lib/common/const.h:DEFAULT_FILL */
const DEFAULT_FILL = 'lightgrey';
/** @see lib/common/const.h:DEFAULT_COLOR, point_gencode's default fill */
const DEFAULT_POINT_FILL = 'black';
/** The whole list point_gencode passes on, whatever the node asks for. @see shapes.c:52 */
const POINT_STYLE = 'filled';

/** `ND_shape(n)->polygon`: null for a record. @see lib/common/types.h:shape_desc */
function shapePolygon(n: Node): PolygonT | null {
  return nodeShapeDesc(n)?.polygon ?? null;
}

/** A node's `style`, read once per drawing: the attribute and checkStyle's flags. */
export interface NodeStyle {
  readonly attr: string | undefined;
  readonly flags: PolyStyleFlags;
}

/**
 * The node's style flags: `striped` counts only on a box and `wedged` only on
 * an ellipse; anywhere else the token stays in the list given to the renderer.
 * Reports nothing: applyNodeStyle does that.
 * @see lib/common/shapes.c:checkStyle
 */
export function resolveNodeStyle(n: Node): NodeStyle {
  const attr = nodeAttr(n, n.root, 'style');
  const flags = parseStyleFlags(attr);
  const shape = shapePolygon(n);
  flags.striped &&= isBox(shape);
  flags.wedged &&= isEllipse(shape);
  return { attr, flags };
}

/** fillcolor, else color, else `dflt`. @see lib/common/shapes.c:402 findFillDflt */
function findFillDflt(n: Node, dflt: string): string {
  const fillcolor = nodeAttr(n, n.root, 'fillcolor');
  if (fillcolor !== undefined && fillcolor !== '') return fillcolor;
  const color = nodeAttr(n, n.root, 'color');
  if (color !== undefined && color !== '') return color;
  return dflt;
}

/** @see lib/common/shapes.c:418 findFill */
export function findFill(n: Node): string {
  return findFillDflt(n, DEFAULT_FILL);
}

/**
 * point_gencode: gvrender_set_fillcolor(job, color) cuts a list at ':'.
 * @see lib/common/shapes.c:3284
 */
export function pointFillColor(n: Node): GVColor {
  return resolveFillColorName(findFillDflt(n, DEFAULT_POINT_FILL));
}

/**
 * Copy gradient fields from a linear/radial ResolvedFill onto obj.
 * @see lib/common/shapes.c:2985-2998 GRADIENT/RGRADIENT block
 */
function applyGradientFields(
  obj: ObjState,
  fill: Extract<ResolvedFill, { kind: 'linear' | 'radial' }>,
): void {
  obj.fill = fill.kind === 'radial' ? FillType.Radial : FillType.Linear;
  obj.fillColor = resolveRenderColor(fill.fillColor);
  obj.stopColor = resolveRenderColor(fill.stopColor);
  obj.gradientFrac = fill.frac;
  obj.gradientAngle = fill.angle;
}

/**
 * A node without `filled`. A striped or wedged one still has `filled = 1`, but
 * C sets no fill colour for it: the object keeps the one it was pushed with,
 * which shows when the colour list turns out to hold a single colour. `obj` is on
 * the job's stack, so there is a root object: the graph's, which renderGraph
 * pushes before it draws any node.
 * @see lib/common/shapes.c:poly_gencode (style.striped || style.wedged) · emit.c:push_obj_state
 */
function applyUnfilled(obj: ObjState, flags: PolyStyleFlags, job: RenderJob): boolean {
  if (!flags.striped && !flags.wedged) { obj.fill = FillType.None; return false; }
  obj.fill = FillType.Solid;
  obj.fillColor = job.rootObj!.fillColor;
  return true;
}

/**
 * Apply fill state to obj using the discriminated resolveNodeFillEx.
 * The gradient id prefix is obj.id, which renderNode resolved
 * (initObjMapData); a bare harness obj falls back to getObjId's text.
 * Returns true when the node should render as filled (truthy fill kind).
 * @see lib/common/shapes.c:2981-2999 GRADIENT/RGRADIENT/FILL/0 block
 * @see plugin/core/gvrender_core_svg.c:572 svg_gradstyle (id prefix from obj->id)
 */
function applyFillState(obj: ObjState, n: Node, job: RenderJob, style: NodeStyle): boolean {
  obj.id ??= svgNodeId(n, job);
  // point_gencode always fills, defaulting to black (AD-4).
  if (isPointNode(n)) {
    obj.fill = FillType.Solid;
    obj.fillColor = pointFillColor(n);
    return true;
  }
  const fillRes = resolveNodeFillEx({
    style: style.attr,
    fillcolor: nodeAttr(n, n.root, 'fillcolor'),
    color: nodeAttr(n, n.root, 'color'),
    gradientangle: nodeAttr(n, n.root, 'gradientangle'),
  });
  if (fillRes.kind === 'none') return applyUnfilled(obj, style.flags, job);
  if (fillRes.kind === 'solid') {
    obj.fill = FillType.Solid;
    // gvrender_set_fillcolor hands an empty name (":red") to colorxlate.
    obj.fillColor = resolveFillColorName(fillRes.color);
    return true;
  }
  applyGradientFields(obj, fillRes);
  return true;
}

/**
 * Apply pen state (color, type, width) to obj, and the list xdot's xdot_style
 * re-emits as `S` ops.
 * @see lib/common/shapes.c:stylenode · poly_gencode (penColor) · point_gencode
 */
function applyPenState(obj: ObjState, n: Node, flags: PolyStyleFlags, rawStyle: string[]): void {
  obj.penColor = resolveRenderColor(resolvePenColor(nodeAttr(n, n.root, 'color')));
  obj.pen = resolvePenType(flags);
  obj.penWidth = resolvePenWidth(flags, nodeAttr(n, n.root, 'penwidth'));
  obj.rawStyle = rawStyle;
}

/**
 * The style list for the renderer: what checkStyle leaves of the node's own, or
 * point_gencode's fixed one. emit_node and checkStyle each parse the attribute, so
 * a malformed one is reported twice, whatever the shape.
 * @see lib/common/emit.c:emit_node · shapes.c:checkStyle, point_gencode
 */
function rendererStyle(n: Node, style: NodeStyle): string[] {
  styleTokens(style.attr);
  const tokens = checkStyleTokens(styleTokens(style.attr), shapePolygon(n));
  return isPointNode(n) ? [POINT_STYLE] : tokens;
}

/**
 * Resolve and apply node style/fill/pen attrs to the given ObjState.
 * Returns true when the node should be rendered as filled.
 *
 * Gradient fills: Linear/Radial FillType + fillColor/stopColor/frac/angle set.
 * Shared with record_gencode (records resolve style identically in C).
 * @see lib/common/shapes.c:poly_gencode (colour block)
 */
export function applyNodeStyle(
  obj: ObjState, n: Node, job: RenderJob, style: NodeStyle = resolveNodeStyle(n),
): boolean {
  // stylenode: gvrender_set_style(job, checkStyle list), before any colour is
  // resolved; point_gencode's own fixed list is never unknown.
  // @see lib/common/shapes.c:stylenode, point_gencode
  const rawStyle = rendererStyle(n, style);
  gvrenderSetStyle(rawStyle);
  const penFlags = isPointNode(n) ? parseStyleFlags(POINT_STYLE) : style.flags;
  // The node's `colorscheme` window is NOT opened here: C opens it once around
  // the whole node emission (emit_begin_node..emit_end_node), which covers both
  // this color block and the label textspans. Both callers of this function are
  // codefns, so they already run inside that window. @see gvc/device.ts
  // record_gencode resolves the pen (penColor) before the fill; poly_gencode
  // and point_gencode resolve the fill first. Only the order in which an
  // unknown colour is reported differs.
  if (nodeShapeDesc(n)?.kind === ShapeKind.SH_RECORD) {
    applyPenState(obj, n, penFlags, rawStyle);
    return applyFillState(obj, n, job, style);
  }
  const filled = applyFillState(obj, n, job, style);
  applyPenState(obj, n, penFlags, rawStyle);
  return filled;
}

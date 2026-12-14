// SPDX-License-Identifier: EPL-2.0
/**
 * Common node geometry initialisation shared by all layout engines.
 * Ports common_init_node / gv_nodesize from lib/common/utils.c: binds
 * the shape, builds the label (text/html/record), and sizes the node
 * from the label via the poly_init port.
 *
 * @see lib/common/utils.c:common_init_node
 * @see lib/common/utils.c:gv_nodesize
 */

import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import type { TextMeasurer } from './textmeasure.js';
import type { PolygonT, ShapeDesc, TextlabelT } from './types.js';
import { ShapeKind } from './types.js';
import { agwarningf } from './agerr.js';
import { agNamesOf } from '../model/cgraph-ops.js';
import { bindShape } from './shapes.js';
import { assignShapeInfo, makeNodeLabel, nodeAttr, nodeImageSize, readFontAttrs, warnPolyInitImages } from './poly-init.js';
import { makeAnyLabel } from './make-label.js';
import { isHtmlValue, htmlValueContent } from './html-string.js';
import { NODE_XLABEL } from '../layout/dot/rank.js';
import { recordInit, recordMakeLabel } from './record.js';
import {
  GAP,
  gvNodesize,
  initialSizePts,
  polySize,
  type PolySizeParams,
  type PolySizeResult,
} from './poly-sizing.js';

/** Default node half-width in points. C: DEFAULT_NODEWIDTH=0.75in/2 * 72 = 27 */
export const DEFAULT_NODE_LW = 27;
/** Default node full-height in points. C: DEFAULT_NODEHEIGHT=0.5in * 72 = 36 */
export const DEFAULT_NODE_HT = 36;

/** @see lib/common/const.h:DEFAULT_NODEWIDTH / MIN_NODEWIDTH */
const DEFAULT_NODEWIDTH = 0.75;
const MIN_NODEWIDTH = 0.01;
/** @see lib/common/const.h:DEFAULT_NODEHEIGHT / MIN_NODEHEIGHT */
const DEFAULT_NODEHEIGHT = 0.5;
const MIN_NODEHEIGHT = 0.02;

/** Points per inch. @see lib/common/geom.h:POINTS_PER_INCH */
const POINTS_PER_INCH = 72;
/** Default point size in inches (3.6pt). @see lib/common/shapes.c:42 DEF_POINT */
const DEF_POINT = 0.05;
/** Minimum point size in inches. @see lib/common/shapes.c:47 MIN_POINT */
const MIN_POINT = 0.0003;
/** Default / minimum node penwidth. @see lib/common/const.h DEFAULT_NODEPENWIDTH */
const DEFAULT_NODEPENWIDTH = 1;
const MIN_NODEPENWIDTH = 0;

/** Parse a double attr with default and minimum. @see lib/common/utils.c:late_double */
export function lateDouble(
  s: string | undefined,
  defaultValue: number,
  minimum: number,
): number {
  if (s === undefined || s === '') return defaultValue;
  const rv = parseFloat(s);
  if (Number.isNaN(rv)) return defaultValue;
  return rv < minimum ? minimum : rv;
}

/** Parse an int attr with default and minimum. @see lib/common/utils.c:late_int */
export function lateInt(
  s: string | undefined,
  defaultValue: number,
  minimum: number,
): number {
  if (s === undefined || s === '') return defaultValue;
  const rv = parseInt(s, 10);
  if (Number.isNaN(rv)) return defaultValue;
  return rv < minimum ? minimum : rv;
}

/** @see lib/common/utils.c:mapbool */
function mapbool(s: string | undefined): boolean {
  if (!s || s.toLowerCase() === 'false' || s.toLowerCase() === 'no') return false;
  if (s.toLowerCase() === 'true' || s.toLowerCase() === 'yes') return true;
  const n = parseInt(s, 10);
  return !Number.isNaN(n) && n !== 0;
}

/** The text measurer threaded through the GVC context, if any. */
export function layoutMeasurer(g: Graph): TextMeasurer | undefined {
  return g.root.info.gvc?.textMeasurer;
}

/**
 * Resolve sides/skew/distortion: builtin descriptors win; shape=polygon
 * (sides == 0) reads the attrs. @see lib/common/shapes.c:poly_init
 */
function resolvePolyGeometry(
  n: Node,
  g: Graph,
  poly: PolygonT,
): { sides: number; skew: number; distortion: number } {
  if (poly.sides !== 0) {
    return { sides: poly.sides, skew: poly.skew, distortion: poly.distortion };
  }
  return {
    skew: lateDouble(nodeAttr(n, g, 'skew'), 0.0, -100.0),
    sides: lateInt(nodeAttr(n, g, 'sides'), 4, 0),
    distortion: lateDouble(nodeAttr(n, g, 'distortion'), 0.0, -100.0),
  };
}

/** User size in points: max of set width/height attrs, 0 when unset. @see shapes.c:userSize */
function userSizePts(n: Node, g: Graph): number {
  const uw = lateDouble(nodeAttr(n, g, 'width'), 0.0, MIN_NODEWIDTH);
  const uh = lateDouble(nodeAttr(n, g, 'height'), 0.0, MIN_NODEHEIGHT);
  return 72 * Math.max(uw, uh);
}

/** Size-related plain attrs read by poly_init. */
function sizeAttrs(
  n: Node,
  g: Graph,
): Pick<PolySizeParams, 'widthIn' | 'heightIn' | 'userSizePts' | 'margin' | 'fixedsize' | 'labelloc' | 'quantumIn'> {
  return {
    widthIn: lateDouble(nodeAttr(n, g, 'width'), DEFAULT_NODEWIDTH, MIN_NODEWIDTH),
    heightIn: lateDouble(nodeAttr(n, g, 'height'), DEFAULT_NODEHEIGHT, MIN_NODEHEIGHT),
    userSizePts: userSizePts(n, g),
    margin: nodeAttr(n, g, 'margin'),
    fixedsize: nodeAttr(n, g, 'fixedsize') ?? 'false',
    labelloc: nodeAttr(n, g, 'labelloc'),
    quantumIn: lateDouble(g.root.attrs.get('quantum'), 0.0, 0.0),
  };
}

/**
 * Resolve poly_init's sizing inputs from node attrs and the bound
 * polygon descriptor.
 * @see lib/common/shapes.c:poly_init (attribute resolution)
 */
export function polySizeParamsFromNode(
  n: Node,
  g: Graph,
  shape: ShapeDesc & { polygon: PolygonT },
  labelDimen: { x: number; y: number },
  flip: boolean,
): PolySizeParams {
  const poly = shape.polygon;
  return {
    labelDimen,
    ...resolvePolyGeometry(n, g, poly),
    ...sizeAttrs(n, g),
    peripheries: lateInt(nodeAttr(n, g, 'peripheries'), poly.peripheries, 0),
    orientation: poly.orientation + lateDouble(nodeAttr(n, g, 'orientation'), 0.0, -360.0),
    // @see lib/common/shapes.c:poly_init — late_double(n, N_penwidth, 1.0, 0.0)
    penwidth: lateDouble(nodeAttr(n, g, 'penwidth'), 1.0, 0.0),
    regular: poly.regular || mapbool(nodeAttr(n, g, 'regular')),
    isPlain: shape.name === 'plain',
    optionShape: poly.option.shape, // size_gen discriminant (STAR/CYLINDER)
    nojustify: mapbool(nodeAttr(n, g, 'nojustify')), // shapes.c:2133
    imageSize: nodeImageSize(n, g), // shapes.c:2039-2051
    flip,
  };
}

/**
 * Which of common_init_node's guarded symbols are bound. C tests N_xlabel
 * before reading it (`N_xlabel && (str = agxget(n, N_xlabel)) && str[0]`), and
 * make_flat_adj_edges' setState nulls it for the aux layout, so an aux node's
 * copied `xlabel` is never read.
 * @see lib/common/utils.c:common_init_node (443)
 * @see lib/dotgen/dotsplines.c:setState
 */
export interface NodeInitSyms {
  readonly nodeXlabel: boolean;
}

/** N_xlabel bound, as graph_init leaves it. @see lib/common/input.c:graph_init */
export const BOUND_NODE_INIT_SYMS: NodeInitSyms = { nodeXlabel: true };

/**
 * Create ND_xlabel when N_xlabel is bound and the xlabel attr is non-empty,
 * and set NODE_XLABEL.
 * @see lib/common/utils.c:443-447
 * @see lib/common/utils.c:447 — GD_has_labels scoped to agraphof(n) root
 */
function initNodeXLabel(n: Node, g: Graph, measurer: TextMeasurer, syms: NodeInitSyms): void {
  if (!syms.nodeXlabel) return; // utils.c:443 — the `N_xlabel &&` guard
  const str = nodeAttr(n, g, 'xlabel');
  if (!str || str.length === 0) return;
  const font = readFontAttrs(n, g);
  const isHtml = isHtmlValue(str);
  const content = isHtml ? htmlValueContent(str) : str;
  // utils.c:444 — make_label(n, str, aghtmlstr(str), false, ...)
  n.info.xlabel = makeAnyLabel(content, isHtml, font, measurer, n);
  g.root.info.has_labels = (g.root.info.has_labels ?? 0) | NODE_XLABEL;
}

/**
 * Point diameter in inches per point_init: w = min(width, height); if
 * neither attr is user-set use DEF_POINT, else clamp positive widths to
 * MIN_POINT. The (suppressed) label never drives the size.
 * @see lib/common/shapes.c:point_init (width/height block)
 */
function pointWidthInches(n: Node, g: Graph): number {
  const w = lateDouble(nodeAttr(n, g, 'width'), Number.MAX_VALUE, MIN_NODEWIDTH);
  const h = lateDouble(nodeAttr(n, g, 'height'), Number.MAX_VALUE, MIN_NODEHEIGHT);
  const m = Math.min(w, h);
  if (m === Number.MAX_VALUE) return DEF_POINT; // neither width nor height set
  return m > 0.0 ? Math.max(m, MIN_POINT) : m;
}

/**
 * point_init's size math: the dot diameter `sz0` grown by GAP per extra
 * periphery, plus the outline ring at half the penwidth each side.
 * @see lib/common/shapes.c:point_init (periphery/outline blocks)
 */
function pointSizeResult(
  sz0: number, peripheries: number, penwidth: number,
): Omit<PolySizeResult, 'space' | 'valign'> {
  const sz = peripheries > 1 ? sz0 + 2 * GAP * (peripheries - 1) : sz0;
  const szOutline = peripheries >= 1 && penwidth > 0 ? sz + penwidth : sz;
  return {
    ...gvNodesize(sz, sz, false),
    outlineW: szOutline, outlineH: szOutline, baseW: sz0, baseH: sz0,
    fixedshape: false, // C point_init never sets option.fixedshape
  };
}

/**
 * Size a `shape=point` node per point_init: a filled dot, DEF_POINT (or
 * the min set width/height) wide, bypassing label-driven sizing. Reuses
 * the ellipse vertex/periphery path (AD-5): the resolved sides=2 polygon
 * renders via the existing `sides<=2` ellipse branch.
 * @see lib/common/shapes.c:point_init
 */
function initPointSize(n: Node, g: Graph, shape: ShapeDesc & { polygon: PolygonT }): void {
  const flip = g.root.info.flip === true;
  const peripheries = lateInt(nodeAttr(n, g, 'peripheries'), shape.polygon.peripheries, 0);
  const penwidth = lateDouble(nodeAttr(n, g, 'penwidth'), DEFAULT_NODEPENWIDTH, MIN_NODEPENWIDTH);
  const sz0 = pointWidthInches(n, g) * POINTS_PER_INCH;
  storeNodeSize(n, pointSizeResult(sz0, peripheries, penwidth), flip);
  assignShapeInfo(n, { ...shape.polygon, peripheries, sides: 2, penwidth, vertices: null });
}

/**
 * Build the label and size the node from it, mirroring
 * common_init_node + the shape initfn. Returns false when the shape
 * has no polygon descriptor to size against.
 * @see lib/common/utils.c:common_init_node
 */
function initNodeFromLabel(n: Node, g: Graph, measurer: TextMeasurer, syms: NodeInitSyms): boolean {
  const shape = bindShape(nodeAttr(n, g, 'shape') ?? 'ellipse', nodeAttr(n, g, 'shapefile'));
  n.info.shape = shape;
  if (shape.kind === ShapeKind.SH_RECORD) {
    // C runs the SAME three steps for every shape: make_label (with the
    // is_record flag), then ND_xlabel, then the shape's initfn. SH_RECORD
    // only selects make_label's is_record flag and initfn=record_init — it is
    // NOT a reason to skip the xlabel (utils.c:441/443/453).
    recordMakeLabel(n, g, measurer);
    initNodeXLabel(n, g, measurer, syms);
    recordInit(n, g, measurer); // initfn: sets lw/rw/ht from the field tree
    return true;
  }
  makeNodeLabel(n, g, measurer);
  initNodeXLabel(n, g, measurer, syms);
  // Layout-time poly_init warnings (once per layout; render-time polyInit is silent).
  if (shape.kind !== ShapeKind.SH_POINT) warnPolyInitImages(n, g);
  const poly = shape.polygon;
  if (poly === null) return false;
  if (shape.kind === ShapeKind.SH_POINT) {
    // point_init overrides sizing independent of the label (AD-2).
    initPointSize(n, g, { ...shape, polygon: poly });
    return true;
  }
  initPolySize(n, g, { ...shape, polygon: poly });
  return true;
}

/**
 * The polygon tail of poly_init: size the node from its label, warn when a
 * fixed size cannot hold it, and install the attr-resolved polygon.
 * @see lib/common/shapes.c:poly_init
 */
function initPolySize(n: Node, g: Graph, shape: ShapeDesc & { polygon: PolygonT }): void {
  const poly = shape.polygon;
  const label = n.info.label as TextlabelT;
  const flip = g.root.info.flip === true;
  const params = polySizeParamsFromNode(n, g, shape, label.dimen, flip);
  // Unflipped size first so width/height (inches) match C's ND_width/ND_height.
  const sz = polySize({ ...params, flip: false });
  if (labelTooSmall(params)) {
    const [node, graph] = agNamesOf(n, n.root);
    agwarningf(`node '${node}', graph '${graph}' size too small for label`);
  }
  // Install the label's justification borders + valign, as C's poly_init mutates
  // ND_label(n)->space / ->valign in place — consumed by emit_label/renderLabel
  // for labelloc top/bottom and left/right justification.
  label.space = sz.space;
  label.valign = sz.valign.charCodeAt(0);
  storeNodeSize(n, sz, flip);
  // C poly_init installs the ATTR-RESOLVED polygon into ND_shape_info
  // (sides/orientation/skew/distortion/peripheries/regular); edge
  // clipping and rendering read it.
  assignShapeInfo(n, effectivePolygon(poly, params, sz.fixedshape));
}

/** The attr-resolved polygon poly_init stores. @see shapes.c:poly_init (poly->... assignments) */
function effectivePolygon(poly: PolygonT, p: PolySizeParams, fixedshape: boolean): PolygonT {
  let sides = p.sides;
  // ellipses with distortion/skew become 120-gons
  if (sides <= 2 && (p.distortion !== 0 || p.skew !== 0)) sides = 120;
  return {
    ...poly,
    // C: poly->option.fixedshape = true inside the fixedsize="shape" branch;
    // poly-inside and computeVertices key the shape-box/width split on it.
    option: { ...poly.option, fixedshape },
    regular: p.regular,
    peripheries: p.peripheries,
    sides,
    orientation: p.orientation,
    distortion: p.distortion,
    skew: p.skew,
    penwidth: p.penwidth ?? 1,
  };
}

/**
 * fixedsize=true and the attribute box is smaller than the label (C checks
 * only the label, as images can be scaled to fit). `fixedsize=shape` maps
 * false, as C tests it first.
 * @see lib/common/shapes.c:poly_init
 */
function labelTooSmall(p: PolySizeParams): boolean {
  if (!mapbool(p.fixedsize)) return false;
  const { width, height } = initialSizePts(p);
  return width < p.labelDimen.x || height < p.labelDimen.y;
}

/** Write polySize results onto the node (gv_nodesize flip applied last). */
function storeNodeSize(
  n: Node, unflipped: Omit<PolySizeResult, 'space' | 'valign'>, flip: boolean,
): void {
  const widthPts = unflipped.lw + unflipped.rw;
  n.info.width = widthPts / 72;
  n.info.height = unflipped.ht / 72;
  n.info.outline_width = unflipped.outlineW / 72;
  n.info.outline_height = unflipped.outlineH / 72;
  n.info.base_width = unflipped.baseW / 72;
  n.info.base_height = unflipped.baseH / 72;
  // C gv_nodesize derives lw/rw/ht from INCH2PS(ND_width/ND_height), i.e. it
  // round-trips the points size through the PS2INCH inch value it just stored
  // (shapes.c:2372 ND_width=PS2INCH(bb.x); utils.c:1543 w=INCH2PS(ND_width)).
  // Passing the raw poly points here skips that round-trip, so ND_xsize
  // (lw+rw) would differ from INCH2PS(ND_width) by 1 ULP — which in osage
  // desyncs the packing-box centre from addNodeObj's coord-sz/2 and flips a
  // floor() in objplpmks. Round-trip to match C exactly.
  const size = gvNodesize(
    n.info.width * POINTS_PER_INCH, n.info.height * POINTS_PER_INCH, flip,
  );
  n.info.lw = size.lw;
  n.info.rw = size.rw;
  n.info.ht = size.ht;
}

/** Pre-T1 fallback sizing from width/height attrs only (no measurer). */
function initNodeDefaults(n: Node, g: Graph): void {
  const widthIn = lateDouble(nodeAttr(n, g, 'width'), DEFAULT_NODEWIDTH, MIN_NODEWIDTH);
  const heightIn = lateDouble(nodeAttr(n, g, 'height'), DEFAULT_NODEHEIGHT, MIN_NODEHEIGHT);
  const flip = g.root.info.flip === true;
  const w = flip ? heightIn : widthIn;
  const h = flip ? widthIn : heightIn;
  if (!n.info.lw) n.info.lw = Math.max((w * 72) / 2, DEFAULT_NODE_LW);
  if (!n.info.rw) n.info.rw = Math.max((w * 72) / 2, DEFAULT_NODE_LW);
  if (!n.info.ht) n.info.ht = Math.max(h * 72, DEFAULT_NODE_HT);
}

/**
 * Initialise per-node geometry: shape-aware, label-driven sizing when a
 * text measurer is available; width/height attr defaults otherwise. `syms`
 * stands for the global symbol state common_init_node reads.
 * @see lib/common/utils.c:common_init_node
 * @see lib/common/utils.c:gv_nodesize
 */
export function commonInitNode(
  n: Node, g: Graph, syms: NodeInitSyms = BOUND_NODE_INIT_SYMS,
): void {
  const measurer = layoutMeasurer(g);
  if (measurer !== undefined && initNodeFromLabel(n, g, measurer, syms)) return;
  initNodeDefaults(n, g);
}

/** Call commonInitNode for every node in the graph. */
export function commonInitNodeEdge(g: Graph): void {
  for (const n of g.nodes.values()) commonInitNode(n, g);
}

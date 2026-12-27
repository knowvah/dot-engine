// SPDX-License-Identifier: EPL-2.0

/**
 * Shape and label initialisation for polygon nodes.
 *
 * @see lib/common/shapes.c:poly_init
 * @see lib/common/utils.c:common_init_node
 */

import { agNameOf } from '../model/cgraph-ops.js';
import type { Node } from '../model/node.js';
import type { Graph } from '../model/graph.js';
import type { TextMeasurer } from './textmeasure.js';
import { nodeAttr, nodeAttrRaw } from './attr-get.js';
import type { PolygonT, ShapeDesc } from './types.js';
import type { Point } from '../model/geom.js';
import { ShapeKind } from './types.js';
import type { TextlabelT } from './types.js';
import { bindShape, CUSTOM_SHAPE_NAME } from './shapes.js';
import { isHtmlValue, htmlValueContent } from './html-string.js';
// Circular imports: poly-init ↔ record / htmltable-pos — safe for function declarations.
import { recordNodeInit } from './record.js';
import {
  makeAnyLabel,
  DEFAULT_FONTSIZE,
  DEFAULT_FONTNAME,
  DEFAULT_COLOR,
} from './make-label.js';
import { hasMathLabels } from './math-label.js';
import { computeVertices } from './poly-vertices.js';
import { isPointNode } from './node-shape.js';
import { agwarningf } from './agerr.js';
import { getGlobalImageResolver } from '../gvc/image-resolver.js';
import { imageOpenFailure, usershapeDpi, usershapeSizePts } from '../gvc/usershape.js';

// Default half-dimensions in points (72 dpi, 0.75 in wide, 0.5 in tall)
const DEFAULT_LW = 27;
const DEFAULT_RW = 27;
const DEFAULT_HT = 36;
/** @see lib/common/const.h:DEFAULT_NODEPENWIDTH */
const DEFAULT_NODEPENWIDTH = 1;

// nodeAttr moved to attr-get.ts (leaf module, shared with make-label.ts);
// re-exported so existing importers are unchanged.
export { nodeAttr };

/** Read label-font attributes from node, falling back to defaults. */
export function readFontAttrs(n: Node, g: Graph): {
  fontname: string;
  fontsize: number;
  fontcolor: string;
} {
  return {
    fontname:  nodeAttr(n, g, 'fontname')  ?? DEFAULT_FONTNAME,
    fontsize:  parseFloat(nodeAttr(n, g, 'fontsize') ?? String(DEFAULT_FONTSIZE)),
    fontcolor: nodeAttr(n, g, 'fontcolor') ?? DEFAULT_COLOR,
  };
}

/**
 * An ellipse with no periphery: poly_init writes the outline ring (half the
 * penwidth outside) to `vertices[sides * peripheries]`, that is, over the only
 * ring there is, and a filled node is drawn with it. point_init adds no outline
 * there.
 * @see lib/common/shapes.c:poly_init (sides < 3, outp > peripheries), point_init
 */
function needsOutlineRing(n: Node, polyDesc: PolygonT): boolean {
  return polyDesc.sides <= 2 && polyDesc.peripheries < 1 && !isPointNode(n);
}

/** `P += penwidth / 2` from the base ring [-P, P]: the new [-P, P]. @see lib/common/shapes.c:poly_init */
function outlineRing(base: Point[], penwidth: number): Point[] {
  const x = base[1]!.x + penwidth / 2;
  const y = base[1]!.y + penwidth / 2;
  return [{ x: -x, y: -y }, { x, y }];
}

/** Assign computed polygon vertices to node shape_info.
 *
 * Vertices are computed from the UNFLIPPED visual dimensions (width × 72,
 * height × 72) so that the rendered ellipse/polygon is always the
 * correct shape before any rotation is applied by gvPostprocess.
 *
 * n.info.width / n.info.height are stored in INCHES (unflipped) by
 * storeNodeSize (nodeinit.ts).  lw/rw/ht are the LAYOUT-FLIPPED values;
 * using them would produce swapped rx/ry for LR/RL graphs.
 *
 * @see lib/common/shapes.c:poly_init — vertices use bb.x/bb.y (unflipped)
 */
export function assignShapeInfo(n: Node, polyDesc: PolygonT): void {
  // Prefer the stored unflipped dimensions; fall back to lw+rw / ht for
  // the no-measurer path where width/height may not be set.
  const w = n.info.width !== undefined
    ? n.info.width * 72
    : (n.info.lw || DEFAULT_LW) + (n.info.rw || DEFAULT_RW);
  const h = n.info.height !== undefined
    ? n.info.height * 72
    : (n.info.ht || DEFAULT_HT);
  const base = n.info.base_width !== undefined && n.info.base_height !== undefined
    ? { w: n.info.base_width * 72, h: n.info.base_height * 72 }
    : undefined;
  const rings = computeVertices(polyDesc, w, h, base);
  // Layout always stores the attribute's penwidth; only polyInit's fallback for a
  // node no layout sized passes a builtin descriptor, which has none.
  const penwidth = polyDesc.penwidth ?? DEFAULT_NODEPENWIDTH;
  const vertices = needsOutlineRing(n, polyDesc) ? outlineRing(rings, penwidth) : rings;
  n.info.shape_info = { ...polyDesc, vertices } as PolygonT;
}

/**
 * Render-time (polyInit) only: build the label when layout made none (no
 * layout measurer). C has no render-time make_label; a second render of one
 * layout keeps the layout's label (and any position it acquired).
 */
function buildNodeLabel(n: Node, g: Graph, measurer: TextMeasurer): void {
  if ((n.info.label as TextlabelT | undefined) !== undefined) return;
  makeNodeLabel(n, g, measurer);
}

/**
 * common_init_node's make_label, via the unified C make_label boundary: runs
 * on every layout, so a no-free relayout rebuilds the label from the current
 * attributes.
 * @see lib/common/utils.c:common_init_node
 */
export function makeNodeLabel(n: Node, g: Graph, measurer: TextMeasurer): void {
  const labelAttr = nodeAttrRaw(n, g, 'label');
  const font = readFontAttrs(n, g);
  const isHtml = labelAttr !== undefined && isHtmlValue(labelAttr);
  // C's default label is `\N`. In math that differs from the name itself, which would be read
  // as LaTeX (ADR-0011).
  const content = isHtml ? htmlValueContent(labelAttr)
    : (labelAttr ?? (hasMathLabels(n) ? '\\N' : agNameOf(n)));
  n.info.label = makeAnyLabel(content, isHtml, font, measurer, n);
}

/**
 * gvusershape_size for a custom shape's non-empty shapefile: true when the
 * caller's hooks size it (no warning at all), else prints gvusershape_open's
 * failure line, if any.
 * @see lib/common/shapes.c:2033, lib/gvc/gvusershape.c:gvusershape_open
 */
function warnShapefileOpen(g: Graph, shapefile: string): boolean {
  const gvc = g.root.info.gvc;
  const resolver = gvc?.imageResolver ?? getGlobalImageResolver() ?? undefined;
  if (usershapeSizePts(shapefile, usershapeDpi(g.root.attrs), gvc?.imageSizer, resolver) !== null) return true;
  const failure = imageOpenFailure(shapefile, gvc?.imageSizer, resolver);
  if (failure !== null) agwarningf(failure);
  return false;
}

/**
 * poly_init's shapefile and `image` warnings, emitted once per layout from
 * common_init_node after the label is made. For a custom shape whose
 * gvusershape_size fails, gvusershape_open's warning precedes the "No or
 * improper shapefile" line; a shapefile the caller's sizer/resolver sizes prints
 * nothing. For a non-custom shape's `image=`, the caller-supplied sizer/resolver
 * decides; when it supplies nothing the same pair is emitted.
 * @see lib/common/shapes.c:2027-2046
 */
export function warnPolyInitImages(n: Node, g: Graph): void {
  const shape = boundShape(n, g);
  if (shape.usershape) {
    if (shape.name !== CUSTOM_SHAPE_NAME) return;
    const shapefile = nodeAttr(n, g, 'shapefile');
    if (shapefile !== undefined && shapefile !== '' && warnShapefileOpen(g, shapefile)) return;
    agwarningf(`No or improper shapefile="${shapefile ?? '<nil>'}" for node "${agNameOf(n)}"`);
    return;
  }
  const image = nodeAttr(n, g, 'image');
  if (image === undefined || image === '') return;
  const gvc = g.root.info.gvc;
  const failure = imageOpenFailure(image, gvc?.imageSizer, gvc?.imageResolver ?? getGlobalImageResolver() ?? undefined);
  if (failure === null) return;
  agwarningf(failure);
  agwarningf(`No or improper image="${image}" for node "${agNameOf(n)}"`);
}

/** The node's bound descriptor (set by common_init_node), else bound now. */
function boundShape(n: Node, g: Graph): ShapeDesc {
  return (
    (n.info.shape as ShapeDesc | undefined) ??
    bindShape(nodeAttr(n, g, 'shape') ?? 'ellipse', nodeAttr(n, g, 'shapefile'))
  );
}

/**
 * poly_init's imagesize for a non-usershape's `image=`: gvusershape_size in
 * points plus the fixed 2pt padding, and GD_has_images. Null (C's imagesize 0)
 * when there is no image or the caller supplies no size; the missing-image
 * warning stays in warnPolyInitImages. A `custom` shape sizes its shapefile
 * the same way; any other usershape has imagesize 0.
 * @see lib/common/shapes.c:2027-2051
 */
export function nodeImageSize(n: Node, g: Graph): { x: number; y: number } | undefined {
  const shape = boundShape(n, g);
  if (shape.usershape && shape.name !== CUSTOM_SHAPE_NAME) return undefined;
  const gvc = g.root.info.gvc;
  const sz = usershapeSizePts(
    shape.usershape ? nodeAttr(n, g, 'shapefile') : nodeAttr(n, g, 'image'), usershapeDpi(g.root.attrs), gvc?.imageSizer,
    gvc?.imageResolver ?? getGlobalImageResolver() ?? undefined,
  );
  if (sz === null) return undefined;
  g.root.info.has_images = true;
  return { x: sz.x + 2, y: sz.y + 2 }; // some fixed padding
}

/**
 * Initialise shape descriptor and label for a node before rendering.
 * Record nodes are initialised during layout (their size depends on the
 * field tree); only build them here if layout did not.
 * @see lib/common/shapes.c:poly_init
 */
export function polyInit(n: Node, g: Graph, measurer: TextMeasurer): void {
  const shapeName = nodeAttr(n, g, 'shape') ?? 'ellipse';
  const shapefile = nodeAttr(n, g, 'shapefile');
  n.info.shape = bindShape(shapeName, shapefile);
  if ((n.info.shape as ShapeDesc).kind === ShapeKind.SH_RECORD) {
    if (n.info.shape_info === undefined) recordNodeInit(n, g, measurer);
    return;
  }
  buildNodeLabel(n, g, measurer);

  // Layout-time common_init_node already installed the attr-resolved
  // polygon; keep it (C never re-runs poly_init at render time).
  if (n.info.shape_info !== undefined) return;
  const polyDesc = (n.info.shape as ShapeDesc).polygon;
  if (polyDesc !== null) assignShapeInfo(n, polyDesc);
}

// SPDX-License-Identifier: EPL-2.0

/**
 * The state of the object being drawn, `RenderJob.obj`, and its enums. Split from
 * job.ts to keep that file under the size cap; re-exported there.
 *
 * @see lib/gvc/gvcjob.h:obj_state_s
 */

import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import type { Point } from '../model/geom.js';
import type { GVColor } from '../common/color.js';
import { PenType, FillType } from './context.js';

// ---------------------------------------------------------------------------
// Enums — values must match C exactly. Plain enums, not `const enum`: the root
// entry exports them, and a consumer with `isolatedModules` cannot use a `const
// enum` from a .d.ts (TS2748). PenType, FillType and LabelType (context.ts) too.
// ---------------------------------------------------------------------------

/** What kind of object an {@link ObjState} describes. @see lib/gvc/gvcjob.h:obj_type */
export enum ObjType {
  /** The root graph. */
  RootGraph = 0,
  /** A cluster subgraph. */
  Cluster    = 1,
  /** A node. */
  Node       = 2,
  /** An edge. */
  Edge       = 3,
}

/**
 * The part of an object being drawn. The xdot renderer has one draw attribute
 * for each, named in the member comments.
 * @see lib/gvc/gvcjob.h:emit_state_t
 */
export enum EmitState {
  /** The graph's background (`_draw_`). */
  GDraw  = 0,
  /** A cluster's box (`_draw_`). */
  CDraw  = 1,
  /** An edge's tail arrowhead (`_tdraw_`). `job.obj.emitState` never holds it: a
   * renderer draws the arrowheads itself, during `EDraw`. */
  TDraw  = 2,
  /** An edge's head arrowhead (`_hdraw_`). Never in `job.obj.emitState`, like
   * {@link EmitState.TDraw}. */
  HDraw  = 3,
  /** The graph's label (`_ldraw_`). */
  GLabel = 4,
  /** A cluster's label (`_ldraw_`). */
  CLabel = 5,
  /** An edge's tail label (`_tldraw_`). */
  TLabel = 6,
  /** An edge's head label (`_hldraw_`). */
  HLabel = 7,
  /** A node's shape (`_draw_`). */
  NDraw  = 8,
  /** An edge's spline (`_draw_`). */
  EDraw  = 9,
  /** A node's label or xlabel (`_ldraw_`). */
  NLabel = 10,
  /** An edge's label or xlabel (`_ldraw_`). */
  ELabel = 11,
}

/** The shape of an image map area. @see lib/gvc/gvcjob.h:map_shape_t */
export enum MapShape {
  /** Two points: opposite corners. */
  Rectangle = 0,
  /** Two points: the centre, and a corner of the bounding box. */
  Circle    = 1,
  /** The vertices. */
  Polygon   = 2,
}

// ---------------------------------------------------------------------------
// ObjState — @see lib/gvc/gvcjob.h:obj_state_s
// ---------------------------------------------------------------------------

/**
 * TypeScript equivalent of obj_state_t: how to draw the current object, and its
 * link. The library fills it in; a renderer reads it from `job.obj`.
 *
 * The strings come from the DOT source with `\N`, `\G` and the like replaced,
 * and are not escaped for any output format.
 *
 * While the box, border or fill of an html table or cell is drawn, `job.obj` is a
 * paint state that all of them share: the pen, fill and colors are right, but
 * `type` is always `Node`, `parent` is null, and it has no label, link or tooltip,
 * whatever object the html label belongs to. Do not keep a reference to it.
 *
 * Code review: every field is required, and only the library builds one, so a new
 * field breaks a caller that writes an ObjState literal for `RenderJob.pushObj`.
 * Revisit if createObjState is exported.
 * @see lib/gvc/gvcjob.h:obj_state_s
 */
export interface ObjState {
  /** The state an html table or cell was entered from; null for every other object. */
  parent: ObjState | null;
  /** What kind of object this is; `Node` for the paint state of an html label. */
  type: ObjType;
  /** Always null in this port: each renderer method gets its object as an argument. */
  graphObj: Graph | Node | Edge | null;
  /** The part of the object being drawn. */
  emitState: EmitState;
  /** Color of lines and outlines. */
  penColor: GVColor;
  /** Fill color; the first color of a gradient. */
  fillColor: GVColor;
  /** The second color of a gradient; type `none` without one. */
  stopColor: GVColor;
  /** Gradient direction in degrees, from `gradientangle`. */
  gradientAngle: number;
  /** Where a gradient changes color, 0 to 1; 0 when the color list gives no fraction. */
  gradientFrac: number;
  /** Line style. With `PenType.None` nothing is drawn, fill included: the library
   * holds back the text, but still calls the shape methods, and the renderer must
   * draw nothing in them, as C's gvrender does.
   * @see lib/gvc/gvrender.c:gvrender_polygon */
  pen: PenType;
  /** How the shape is filled. */
  fill: FillType;
  /** Line width in points. */
  penWidth: number;
  /** The tokens of `style` that apply to the drawing, unparsed: `dashed`, `setlinewidth(2)`. */
  rawStyle: string[];
  /** Text of the label; null without one. For an html table label it is `<TABLE>`. */
  label: string | null;
  /** An edge's `xlabel` text, or else its label. Null for other objects. */
  xlabel: string | null;
  /** An edge's `taillabel` text, or else its label. Null for other objects. */
  tailLabel: string | null;
  /** An edge's `headlabel` text, or else its label. Null for other objects. */
  headLabel: string | null;
  /** The object's link, from `href` or `URL`; for an edge, first `edgehref` or `edgeURL`. */
  url: string | null;
  /** obj->id as initObjMapData resolved it. emit_page swaps the root obj's id
   * for the layer-prefixed page id between begin_page and end_page
   * (device.ts renderPage), and restores it after. */
  id: string | null;
  /** Link of an edge's label: `labelhref`, `labelURL`, or else the edge's `href` or `URL`. */
  labelUrl: string | null;
  /** Link of an edge's tail label: `tailhref`, `tailURL`, or else `href` or `URL`. */
  tailUrl: string | null;
  /** Link of an edge's head label: `headhref`, `headURL`, or else `href` or `URL`. */
  headUrl: string | null;
  /** The object's tooltip, or else its label. */
  tooltip: string | null;
  /** Tooltip of an edge's label: `labeltooltip`, or else the label. */
  labelTooltip: string | null;
  /** Tooltip of an edge's tail label: `tailtooltip`, or else {@link tailLabel}. */
  tailTooltip: string | null;
  /** Tooltip of an edge's head label: `headtooltip`, or else {@link headLabel}. */
  headTooltip: string | null;
  /** Browser window for {@link url}: `target`; for an edge, first `edgetarget`. */
  target: string | null;
  /** Browser window for {@link labelUrl}: `labeltarget`, or else `target`. */
  labelTarget: string | null;
  /** Browser window for {@link tailUrl}: `tailtarget`, or else `target`. */
  tailTarget: string | null;
  /** Browser window for {@link headUrl}: `headtarget`, or else `target`. */
  headTarget: string | null;
  /** Whether the source sets the tooltip. If so, the object is a link even without a url. */
  explicitTooltip: boolean;
  /** Whether the source sets `tailtooltip`. */
  explicitTailTooltip: boolean;
  /** Whether the source sets `headtooltip`. */
  explicitHeadTooltip: boolean;
  /** Whether the source sets `labeltooltip`. */
  explicitLabelTooltip: boolean;
  /** Whether the source sets `tailtarget`. */
  explicitTailTarget: boolean;
  /** Whether the source sets `headtarget`. */
  explicitHeadTarget: boolean;
  /** Whether the source sets `edgetarget`. */
  explicitEdgeTarget: boolean;
  /** Whether the source sets `tailhref` or `tailURL`. */
  explicitTailUrl: boolean;
  /** Whether the source sets `headhref` or `headURL`. */
  explicitHeadUrl: boolean;
  /** Whether an edge's label runs along the edge (`labelaligned`). */
  labelEdgeAligned: boolean;
  /** Shape of the pending image map area. Only the map renderers set it. */
  urlMapShape: MapShape;
  /** Points of that area, in image map units, y down. Empty without one. */
  urlMapPts: Point[];
  /** C's further areas along an edge. Always empty in this port. */
  urlBsplineMapPts: Point[][];
  /** C's area at an edge's tail end. Always empty in this port. */
  tailEndMapPts: Point[];
  /** C's area at an edge's head end. Always empty in this port. */
  headEndMapPts: Point[];
}

// ---------------------------------------------------------------------------
// createObjState — @see lib/common/emit.c:push_obj_state
// ---------------------------------------------------------------------------

/** Default paint fields for a new obj-state. @see lib/common/emit.c:push_obj_state */
function defaultObjPaint(): Pick<ObjState,
  | 'penColor' | 'fillColor' | 'stopColor'
  | 'gradientAngle' | 'gradientFrac'
  | 'pen' | 'fill' | 'penWidth' | 'rawStyle'
> {
  return {
    penColor: { type: 'string', s: 'black' },
    fillColor: { type: 'string', s: 'white' },
    stopColor: { type: 'none' },
    gradientAngle: 0, gradientFrac: 0,
    pen: PenType.Solid, fill: FillType.None, penWidth: 1.0,
    rawStyle: [],
  };
}

/** Default URL/label string fields for a new obj-state. Null everywhere. */
function defaultObjStrings(): Pick<ObjState,
  | 'label' | 'xlabel' | 'tailLabel' | 'headLabel'
  | 'url' | 'id' | 'labelUrl' | 'tailUrl' | 'headUrl'
  | 'tooltip' | 'labelTooltip' | 'tailTooltip' | 'headTooltip'
  | 'target' | 'labelTarget' | 'tailTarget' | 'headTarget'
> {
  return {
    label: null, xlabel: null, tailLabel: null, headLabel: null,
    url: null, id: null, labelUrl: null, tailUrl: null, headUrl: null,
    tooltip: null, labelTooltip: null, tailTooltip: null, headTooltip: null,
    target: null, labelTarget: null, tailTarget: null, headTarget: null,
  };
}

/** Default explicit-flag and map fields for a new obj-state. All false/empty. */
function defaultObjFlags(): Pick<ObjState,
  | 'explicitTooltip' | 'explicitTailTooltip' | 'explicitHeadTooltip'
  | 'explicitLabelTooltip' | 'explicitTailTarget' | 'explicitHeadTarget'
  | 'explicitEdgeTarget' | 'explicitTailUrl' | 'explicitHeadUrl'
  | 'labelEdgeAligned'
  | 'urlMapShape' | 'urlMapPts' | 'urlBsplineMapPts'
  | 'tailEndMapPts' | 'headEndMapPts'
> {
  return {
    explicitTooltip: false, explicitTailTooltip: false,
    explicitHeadTooltip: false, explicitLabelTooltip: false,
    explicitTailTarget: false, explicitHeadTarget: false,
    explicitEdgeTarget: false, explicitTailUrl: false,
    explicitHeadUrl: false, labelEdgeAligned: false,
    urlMapShape: MapShape.Rectangle,
    urlMapPts: [], urlBsplineMapPts: [],
    tailEndMapPts: [], headEndMapPts: [],
  };
}

/**
 * Allocate a fresh default ObjState matching C's push_obj_state (no parent).
 * pen=SOLID, fill=NONE, penWidth=1.0; penColor black, fillColor white so
 * emitStyle emits "fill=none stroke=black" for unstyled objects (byte-stable).
 * Batch-2 callers overwrite type/graphObj/emitState per object.
 *
 * NOTE: fresh object per call; do NOT pool prematurely — profile first.
 * @see lib/common/emit.c:push_obj_state
 */
export function createObjState(type: ObjType = ObjType.Node): ObjState {
  return {
    parent: null, type, graphObj: null, emitState: EmitState.NDraw,
    ...defaultObjPaint(),
    ...defaultObjStrings(),
    ...defaultObjFlags(),
  };
}

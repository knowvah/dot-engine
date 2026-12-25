// SPDX-License-Identifier: EPL-2.0

/**
 * RenderJob — full implementation, replacing the T25 scaffold.
 *
 * Ports GVJ_s from lib/gvc/gvcjob.h. obj_state_s and its enums are in
 * obj-state.ts, split off to keep this file under the size cap; re-exported here.
 *
 * @see lib/gvc/gvcjob.h:GVJ_s
 * @see lib/gvc/gvdevice.c:gvprintdouble
 */

import { InternalError } from '../errors.js';
import { FontnameKind } from '../model/layoutParams.js';
import type { Point, Box } from '../model/geom.js';
import type { TextMeasurer } from '../common/textmeasure.js';
import type { ImageSizer } from '../common/htmltable-types.js';
import type { RendererPlugin } from './context.js';
import { printfFixed } from '../util/printf-round.js';
import type { EmitState, ObjState } from './obj-state.js';

export { ObjType, EmitState, MapShape, createObjState } from './obj-state.js';
export type { ObjState } from './obj-state.js';

// ---------------------------------------------------------------------------
// Flag bit constants — @see lib/gvc/gvcjob.h
// ---------------------------------------------------------------------------

export const EMIT_SORTED             = 1 << 0;
export const EMIT_COLORS             = 1 << 1;
export const EMIT_CLUSTERS_LAST      = 1 << 2;
export const EMIT_PREORDER           = 1 << 3;
export const EMIT_EDGE_SORTED        = 1 << 4;
export const GVDEVICE_DOES_PAGES     = 1 << 5;
export const GVDEVICE_DOES_LAYERS    = 1 << 6;
export const GVDEVICE_EVENTS         = 1 << 7;
export const GVDEVICE_DOES_TRUECOLOR = 1 << 8;
export const GVDEVICE_BINARY_FORMAT  = 1 << 9;
export const GVDEVICE_COMPRESSED_FORMAT = 1 << 10;
export const GVDEVICE_NO_WRITER      = 1 << 11;
export const GVRENDER_Y_GOES_DOWN    = 1 << 12;
export const GVRENDER_DOES_TRANSFORM = 1 << 13;
export const GVRENDER_DOES_LABELS    = 1 << 15;
export const GVRENDER_DOES_MAPS      = 1 << 16;
export const GVRENDER_DOES_MAP_RECTANGLE = 1 << 17;
export const GVRENDER_DOES_MAP_CIRCLE    = 1 << 18;
export const GVRENDER_DOES_MAP_POLYGON   = 1 << 19;
export const GVRENDER_DOES_MAP_ELLIPSE   = 1 << 20;
export const GVRENDER_DOES_MAP_BSPLINE   = 1 << 21;
export const GVRENDER_DOES_TOOLTIPS      = 1 << 22;
export const GVRENDER_DOES_TARGETS       = 1 << 23;
export const GVRENDER_DOES_Z             = 1 << 24;
export const GVRENDER_NO_WHITE_BG        = 1 << 25;
export const LAYOUT_NOT_REQUIRED         = 1 << 26;
export const OUTPUT_NOT_REQUIRED         = 1 << 27;

// ---------------------------------------------------------------------------
// printDouble helpers — @see lib/gvc/gvdevice.c:gv_trim_zeros
// ---------------------------------------------------------------------------

/**
 * Format to 2 decimal places, rounding exact ties half-to-even as C's
 * snprintf("%.2f") does under FE_TONEAREST; Number.toFixed rounds them
 * half-away-from-zero instead. Delegates to the general-purpose
 * {@link printfFixed} (exact-decimal BigInt rounding), which subsumes the
 * `%.Nf` case for arbitrary `decimals`, not just 2.
 *
 * @see lib/gvc/gvdevice.c:gvprintdouble
 */
export function toFixed2HalfEven(n: number): string {
  return printfFixed(n, 2);
}

/**
 * Mirrors gv_trim_zeros: given a "%.02f" result, return the trimmed string.
 * Assumes input has exactly 2 decimal places.
 *
 * @see lib/gvc/gvdevice.c:gv_trim_zeros
 */
function trimZeros(buf: string): string {
  const dotIdx = buf.indexOf('.');
  if (dotIdx < 0) {
    return buf;
  }
  // buf has exactly 2 decimal digits after the dot (from %.02f)
  const d1 = buf[dotIdx + 1];
  const d2 = buf[dotIdx + 2];
  if (d2 === '0') {
    if (d1 === '0') {
      return buf.slice(0, dotIdx);
    }
    return buf.slice(0, dotIdx + 2);
  }
  return buf;
}

// ---------------------------------------------------------------------------
// RenderJob — @see lib/gvc/gvcjob.h:GVJ_s
// ---------------------------------------------------------------------------

/**
 * Render job context.
 *
 * Ports GVJ_s from lib/gvc/gvcjob.h, adapted for the TypeScript
 * string-accumulator output model (no FILE* / output_data).
 *
 * @see lib/gvc/gvcjob.h:GVJ_s
 */
export class RenderJob {
  /** What {@link write}, {@link printDouble} and {@link printPoint} appended, in
   * order; `render` joins it. Use those methods. */
  readonly output: string[] = [];
  /** The text measurer of the rendering context. */
  readonly measurer: TextMeasurer;
  /** The output format asked for, as given to `render`: `svg`, `dot:core`. */
  readonly format: string;

  /** The layout's bounding box in points, y up, without `pad`.
   * @see lib/common/emit.c:init_gvc */
  bb: Box = { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } };
  /** `pad=`, or else the render device's default pad (`RendererPlugin.defaultPad`).
   * @see lib/common/emit.c:3290-3304 init_job_pad */
  pad: Point = { x: 0, y: 0 };
  /** Current page clip in graph units, as setup_page computes it from the
   * viewport focus/view (see setupPageClip). Read by the node and edge gates
   * and by the SVG page translate and background.
   * @see lib/gvc/gvcjob.h:GVJ_s.clip; lib/common/emit.c:setup_page */
  clip: Box = { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } };
  /** Graph-level `margin=` (init_job_margin); page-pagination margin, distinct
   * from node/cluster label margin. @see lib/common/emit.c:3309-3331 */
  margin: Point = { x: 0, y: 0 };
  /** canvasBox.LL in page orientation: `margin`, plus what `center=` adds.
   * @see lib/common/emit.c:init_job_pagination */
  canvasOrigin: Point = { x: 0, y: 0 };
  /** C's `job->zoom`, the Z of `size=` or `viewport=`, which `scale` holds
   * multiplied by dpi / 72. `zoom` below stays 1: svg coordinates are not scaled.
   * @see lib/common/emit.c:init_job_viewport */
  fitZoom: number = 1.0;
  /** Always 1 (see {@link fitZoom}). The shape methods' points are multiplied by
   * it and by {@link devscale}. */
  zoom: number = 1.0;
  /** init_job_viewport's port size in points, scaled by Z, not rotated (the
   * size= fit or `viewport=`). The SVG dims read it.
   * @see lib/gvc/gvcjob.h:GVJ_s.view; lib/common/emit.c:init_job_viewport */
  view: Point = { x: 0, y: 0 };
  /** Device units per inch: the graph's `dpi=` or `resolution=`, else 72.
   * @see lib/common/emit.c:init_job_dpi */
  dpi: Point = { x: 96, y: 96 };
  /** Page rotation in degrees: 90 for a landscape graph, else 0.
   * @see lib/common/emit.c:init_job_viewport */
  rotation: number = 0;
  /** Device units per point: `fitZoom * dpi / 72`. The coordinates a renderer
   * gets are not multiplied by it. @see lib/common/emit.c:init_job_viewport */
  scale: Point = { x: 1, y: 1 };
  /** Offset in points, added to the shape methods' points before
   * {@link devscale}. `render` leaves it at 0. */
  translation: Point = { x: 0, y: 0 };
  /** Factor on the shape methods' points. A renderer may set it in `beginGraph`:
   * the svg renderer sets y to -1, for y down. @see lib/gvc/gvcjob.h:GVJ_s */
  devscale: Point = { x: 1, y: 1 };
  /** C's emit flags as bits. The map renderers set EMIT_CLUSTERS_LAST (4) in
   * `beginGraph`, to get a cluster after its contents. An edge label's
   * `beginAnchor` then also comes after the label, right before `endAnchor`.
   * @see lib/gvc/gvcjob.h:EMIT_CLUSTERS_LAST */
  flags: number = 0;
  /** How many layers `layers=` names; 1 without layers. */
  numLayers: number = 1;
  /** The layer being rendered, from 1. It is 0 in `beginGraph`, and greater than
   * {@link numLayers} in `endGraph`. */
  layerNum: number = 1;
  /** Layer names indexed 1..numLayers (set when rendering a layered graph). */
  layerIDs: (string | null)[] = [];
  /** Always 0: nothing in this port sets it. A node's id is `obj.id`. */
  nodeId: number = 0;
  /** Always 0: nothing in this port sets it. An edge's id is `obj.id`. */
  edgeId: number = 0;
  /** Monotonic counter for linear gradient ids per render.
   * @see AD1; plugin/core/gvrender_core_svg.c:572 (static gradId) */
  linearGradId: number = 0;
  /** Monotonic counter for radial gradient ids per render.
   * @see AD1; plugin/core/gvrender_core_svg.c:608 (static rgradId) */
  radialGradId: number = 0;
  /** Whether the graph being rendered is directed (edge titles use -> vs --). */
  directed: boolean = true;
  /** GD_fontnames of the root graph — selects which PostScript-alias fields the
   *  SVG emitter uses. @see plugin/core/gvrender_core_svg.c:464 */
  fontnames: FontnameKind = FontnameKind.NativeFonts;
  /** GD_drawing(root)->id: the root graph's `id`, substituted, '' if unset. Set
   * by render() for every renderer (drawingIdOf); the `<gid>_` prefix of
   * non-root object ids. @see lib/common/emit.c:getObjId */
  drawingId: string = '';

  /**
   * Resolve an object's id like C's getObjId. The layer half of
   * layerPagePrefix comes first (`<layer>_` after the first layer), ahead of
   * every other step. Then a non-empty DOT `id` attr wins verbatim; otherwise
   * non-root objects are prefixed with `<drawingId>_` when the root graph has
   * an id. The root's id gets the same prefix in emit_page (NotFirstPage).
   * The page half (`page<x>,<y>_`) is left out: only ps and quartz page, and
   * neither prints an id.
   * @see lib/common/emit.c:getObjId
   * @see lib/common/emit.c:layerPagePrefix
   * @see lib/common/emit.c:emit_page
   */
  objId(idAttr: string | undefined, defaultId: string, isRoot = false): string {
    const pfx = this.idLayerPrefix();
    if (idAttr !== undefined && idAttr.length > 0) return pfx + idAttr;
    if (!isRoot && this.drawingId.length > 0) return pfx + this.drawingId + '_' + defaultId;
    return pfx + defaultId;
  }

  /** Active renderer plugin; set by render() before walkNodes. */
  renderer?: RendererPlugin;

  // `declare`: no own property until render() or gvloadimageSelect sets one. In the
  // class, and not an augmentation in render-usershape.ts, because no declaration
  // file that a consumer's import reaches imports that one.
  /** The rendering context's `imageSizer`; absent, `setImageSizer`'s is used. */
  declare imageSizer?: ImageSizer | undefined;
  /** `job->loadimage.engine` is set (a `gvloadimage_select` succeeded). */
  declare loadimageEngineSet?: boolean;

  /**
   * When set, overrides the label emit-state that `gvrenderTextspan` and
   * withLabelEmitState would otherwise derive from the object type. Used to route
   * an edge's HEAD/TAIL label into EMIT_HLABEL/EMIT_TLABEL (→ `_hldraw_`/
   * `_tldraw_`) rather than the default EMIT_ELABEL. Null outside that window.
   * @see lib/common/emit.c:emit_edge (head/tail label emit_state)
   */
  labelEmitOverride: EmitState | null = null;

  private readonly objStack: ObjState[] = [];

  constructor(format: string, measurer: TextMeasurer) {
    this.format = format;
    this.measurer = measurer;
  }

  /** Layer id prefix for layers after the first (C layerPagePrefix).
   * @see lib/common/emit.c:197 */
  idLayerPrefix(): string {
    return this.layerNum > 1 ? this.layerIDs[this.layerNum] + '_' : '';
  }

  /** Layer id suffix appended to node/edge group ids (svg_begin_node idx).
   * @see plugin/core/gvrender_core_svg.c svg_begin_node/edge */
  idLayerSuffix(): string {
    return this.layerNum > 1 ? '_' + this.layerIDs[this.layerNum] : '';
  }

  /** Top of the object-state stack, or null if empty. */
  get obj(): ObjState | null {
    const len = this.objStack.length;
    return len > 0 ? (this.objStack[len - 1] ?? null) : null;
  }

  /** The graph's object state: the one every node and edge state is pushed over. */
  get rootObj(): ObjState | null {
    return this.objStack[0] ?? null;
  }

  /** Push an object state onto the stack. */
  pushObj(state: ObjState): void {
    this.objStack.push(state);
  }

  /**
   * Pop the top object state from the stack.
   * @see lib/common/emit.c:pop_obj_state (assert(obj) at emit.c:135)
   * @throws Error if the stack is empty.
   */
  popObj(): void {
    if (this.objStack.length === 0) {
      throw new InternalError('RenderJob.popObj: stack is empty');
    }
    this.objStack.pop();
  }

  /** Append a string to the output buffer. */
  write(s: string): void {
    this.output.push(s);
  }

  /**
   * Format a number and write it.
   * Replicates gvprintdouble from lib/gvc/gvdevice.c exactly:
   *   - Values in (-0.005, 0.005) emit "0" (suppresses -0).
   *   - Otherwise: format to 2 dp, strip trailing zeros / decimal point.
   *
   * @see lib/gvc/gvdevice.c:gvprintdouble
   */
  printDouble(n: number): void {
    if (n > -0.005 && n < 0.005) {
      this.output.push('0');
      return;
    }
    const buf = toFixed2HalfEven(n);
    this.output.push(trimZeros(buf));
  }

  /**
   * Write a point as two space-separated numbers.
   *
   * @see lib/gvc/gvdevice.c:gvprintpointf
   */
  printPoint(p: Point): void {
    this.printDouble(p.x);
    this.output.push(' ');
    this.printDouble(p.y);
  }
}

/** The map device's container-last emit order (device_features_map).
 * @see plugin/core/gvrender_core_map.c:device_features_map (EMIT_CLUSTERS_LAST) */
export function clustersLast(job: RenderJob): boolean {
  return (job.flags & EMIT_CLUSTERS_LAST) !== 0;
}

/** obj->id as initObjMapData resolved it (\-substituted); `fallback` gives
 * getObjId's text for a renderer hook driven without the emit walk, which
 * leaves obj or obj.id unresolved (unit harnesses).
 * @see lib/common/emit.c:initMapData ; getObjId */
export function objIdOr(job: RenderJob, fallback: () => string): string {
  return job.obj?.id ?? fallback();
}

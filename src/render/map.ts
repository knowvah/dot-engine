// SPDX-License-Identifier: EPL-2.0

/**
 * Plain, IMAP, and CMAPX renderer plugins.
 *
 * Plain: ports lib/common/output.c:write_plain.
 * IMAP/CMAPX: ports plugin/core/gvrender_core_map.c.
 *
 * @see lib/common/output.c:write_plain
 * @see plugin/core/gvrender_core_map.c
 */

import type { Graph } from '../model/graph.js';
import { agNameOf } from '../model/cgraph-ops.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import type { Point, Box } from '../model/geom.js';
import { POINTS_PER_INCH } from '../model/geom.js';
import type { TextSpan } from '../common/emit-types.js';
import { ShapeKind, type ShapeDesc, type TextlabelT } from '../common/types.js';
import { lateDouble } from '../common/nodeinit.js';
import { fmax } from '../common/libm-fminmax.js';
import { nodeAttr } from '../common/poly-init.js';
import { nodeAttrRaw } from '../common/attr-get.js';
import { htmlValueContent, isHtmlValue, textOf } from '../common/html-string.js';
import { nodesInSeq } from '../layout/dot/decomp.js';
import type { RendererPlugin } from '../gvc/context.js';
import type { ObjState, RenderJob } from '../gvc/job.js';
import { MapShape, EMIT_CLUSTERS_LAST } from '../gvc/job.js';
import {
  type MapCtx, computeNodeUrlMap, computeGraphUrlMap, computeClusterUrlMap,
  computeLabelRectMap, computeEdgeSplineMaps,
} from '../gvc/anchor.js';
import { printfFixed0, printG5 } from '../util/printf-round.js';
import {
  jobViewport, parseDrawingSize, setupPageBox, setupPageClip, setupPageSize,
} from '../gvc/viewport.js';
import { escapeXml } from './svg-helpers.js';
import { renderEdgeLabels } from '../gvc/edge-labels.js';
import { escapeXmlTitle } from './xml-escape.js';
import { yDir } from '../common/y-invert.js';
import { agstrcanon, agstrcanonText } from './agstrcanon.js';

// ---------------------------------------------------------------------------
// Avoid Lizard quote-tracker bug: never put " in string literals.
// ---------------------------------------------------------------------------

const DQ = '\x22';

// ---------------------------------------------------------------------------
// Shared interfaces (defined before all functions to avoid Lizard leakage)
// ---------------------------------------------------------------------------

/** Node style attributes for plain format. */
export interface PlainNodeAttrs {
  label: string; style: string; shape: string; color: string; fill: string;
}

/** Anchor attributes bundled to avoid >5-param functions. */
export interface AnchorCtx {
  url: string; tooltip: string; target: string; id: string;
}

// printG5 (%.5g) lives in util/printf-round.ts; re-exported for map's callers.
export { printG5 };

/** Convert points → inches (PS2INCH = 1/72) and format as %.5g. */
export function plainCoord(v: number): string {
  return printG5(v / 72);
}


/** late_nnstring: default when the attr is missing OR empty.
 * @see lib/common/utils.c:late_nnstring */
function lateNN(v: string | undefined, def: string): string {
  return v !== undefined && v !== '' ? v : def;
}

/** Resolve fill color: fillcolor attr, then color attr, then lightgrey. */
export function plainNodeFill(n: Node, g: Graph): string {
  // @see lib/common/output.c:write_plain (167-169): fillcolor attr if non-empty,
  // else the color attr, else DEFAULT_FILL ("lightgrey"). Note the fallback is
  // DEFAULT_FILL, not DEFAULT_COLOR — an unfilled node's plain fill field is
  // "lightgrey", not "black".
  const fillcolor = lateNN(nodeAttr(n, g, 'fillcolor'), '');
  if (fillcolor !== '') return fillcolor;
  return lateNN(nodeAttr(n, g, 'color'), 'lightgrey');
}

// ---------------------------------------------------------------------------
// Plain format helpers — @see lib/common/output.c:write_plain
// ---------------------------------------------------------------------------

/** The label field of a plain node line: HTML labels re-wrap the ORIGINAL
 * label attr in `<...>` (agstrcanon's aghtmlstr branch on agxget(n, N_label));
 * everything else — including record labels, whose textlabel keeps the raw
 * unsubstituted source — canonicalizes ND_label(n)->text.
 * @see lib/common/output.c:write_plain (152-158) */
function plainNodeLabel(n: Node, g: Graph): string {
  const lbl = n.info.label as TextlabelT | undefined;
  const attr = nodeAttrRaw(n, g, 'label');
  if (lbl !== undefined && lbl.html) {
    const a = attr ?? '';
    return '<' + (isHtmlValue(a) ? htmlValueContent(a) : a) + '>';
  }
  // An html-valued attr with a NON-html label object = the HTML parse failed:
  // the port's fallback label is empty (matching C's drawn spans), but C's
  // ND_label->text still holds the raw markup, which plain prints quoted.
  // @see lib/common/labels.c:make_label (html branch gv_strdup before parse)
  if (attr !== undefined && isHtmlValue(attr) && lbl !== undefined && lbl.u.kind === 'txt') {
    return agstrcanonText(htmlValueContent(attr));
  }
  // C record textlabels keep the raw UNSUBSTITUTED label source (make_label's
  // is_record branch gv_strdup's it; substitution happens per-field at record
  // parse). The port's record label resolves the default to the node name, so
  // reconstruct C's text: the label attr, or cgraph's always-present N_label
  // default "\N". @see lib/common/labels.c:make_label ; lib/common/input.c:468
  const shape = n.info.shape as ShapeDesc | undefined;
  if (shape !== undefined && shape.kind === ShapeKind.SH_RECORD) {
    return agstrcanonText(nodeAttr(n, g, 'label') ?? '\\N');
  }
  const text = lbl !== undefined ? lbl.text : (n.attrs.get('label') ?? agNameOf(n));
  return agstrcanonText(text);
}

/** Read the five style attrs needed for a plain node line. */
export function plainNodeAttrs(n: Node, g: Graph): PlainNodeAttrs {
  // style/shape/color resolve through the node-defaults chain (C agxget sees
  // `node [...]` defaults). C prints ND_shape(n)->name, which bind_shape
  // derives purely from attrs: a non-epsf shapefile forces "custom", unknown
  // names keep the user's name (user_shape), default is "ellipse" — so the
  // port's resolved-fallback ShapeDesc name must NOT be used here.
  // @see lib/common/output.c:write_plain (163-166)
  // @see lib/common/shapes.c:bind_shape / user_shape
  const shapeAttr = lateNN(nodeAttr(n, g, 'shape'), 'ellipse');
  const shapefile = nodeAttr(n, g, 'shapefile');
  const shapeName =
    shapefile !== undefined && shapefile !== '' && shapeAttr !== 'epsf' ? 'custom' : shapeAttr;
  return {
    label: plainNodeLabel(n, g),
    style: lateNN(nodeAttr(n, g, 'style'), 'solid'),
    shape: shapeName,
    color: lateNN(nodeAttr(n, g, 'color'), 'black'),
    fill: plainNodeFill(n, g),
  };
}

/** Write one node line: `node name x y w h label style shape color fill\n` */
export function writePlainNode(n: Node, g: Graph, out: string[]): void {
  const x = plainCoord(n.info.coord.x);
  const y = plainCoord(yDir(n.info.coord.y));
  const w = printG5(n.info.width);
  const h = printG5(n.info.height);
  const a = plainNodeAttrs(n, g);
  out.push('node ' + agstrcanon(n.name) + ' ' + x + ' ' + y + ' ' + w + ' ' + h
    + ' ' + a.label + ' ' + a.style + ' ' + a.shape + ' ' + a.color + ' ' + a.fill + '\n');
}

/** Flatten all Bezier curves in an edge spline into a point array. Reads
 * exactly bz.size points — routing can leave over-allocated scratch entries
 * past size in bz.list (C sums ED_spl sizes, never the allocation).
 * @see lib/common/output.c:write_plain (183-195) */
export function collectSplinePts(e: Edge): Point[] {
  if (!e.info.spl) return [];
  const pts: Point[] = [];
  for (const bz of e.info.spl.list) {
    for (let i = 0; i < bz.size; i++) pts.push(bz.list[i]!);
  }
  return pts;
}

/** Return `:name` suffix when a port name is present, else empty string. */
export function portSuffix(name: string | null): string {
  return name ? ':' + name : '';
}

/** Write ` name[:port]`, both parts DOT-canonicalized. A cluster proxy node's
 * synthetic `__i:<cluster>` id is written as the cluster name it stands for
 * (C: strchr(agnameof(node), ':') + 1).
 * @see lib/common/output.c:writenodeandport */
function writeNodeAndPort(n: Node, portname: string, out: string[]): void {
  let name = n.name;
  if (n.info.clustnode) {
    const i = name.indexOf(':');
    if (i >= 0) name = name.slice(i + 1);
  }
  out.push(' ' + agstrcanon(name));
  if (textOf(portname) !== '') out.push(`:${agstrcanon(portname)}`);
}

/** Write the `edge tail head n pt...` prefix when spline data exists. */
export function writePlainEdgeHead(
  e: Edge, tport: string, hport: string, pts: Point[], out: string[],
): void {
  out.push('edge');
  writeNodeAndPort(e.tail, tport, out);
  writeNodeAndPort(e.head, hport, out);
  out.push(' ' + String(pts.length));
  for (const pt of pts) {
    out.push(' ' + plainCoord(pt.x) + ' ' + plainCoord(yDir(pt.y)));
  }
}

/** Write one edge — spline prefix if available, then the edge label (when
 * present), always appends `style color\n`. plain-ext ports come from the
 * tailport/headport ATTRS (C agget), which keep any `:compass` suffix the
 * resolved port objects have already split off.
 * @see lib/common/output.c:write_plain (200-208) */
export function writePlainEdge(e: Edge, extend: boolean, out: string[]): void {
  const tport = extend ? (e.attrs.getRaw('tailport') ?? '') : '';
  const hport = extend ? (e.attrs.getRaw('headport') ?? '') : '';
  const pts = collectSplinePts(e);
  if (pts.length > 0) writePlainEdgeHead(e, tport, hport, pts, out);
  // Edge label: canon(text) then position, mirroring `if (ED_label(e)) {
  // printstring(canon(...)); printpoint(pos) }`.
  const lbl = e.info.label;
  if (lbl !== undefined) {
    out.push(' ' + agstrcanonText(lbl.text)
      + ' ' + plainCoord(lbl.pos.x) + ' ' + plainCoord(yDir(lbl.pos.y)));
  }
  const style = lateNN(e.attrs.get('style'), 'solid');
  const color = lateNN(e.attrs.get('color'), 'black');
  out.push(' ' + style + ' ' + color + '\n');
}

/** Write the full plain output: graph header, nodes, edges, stop.
 * Node iteration is agfstnode/agnxtnode (AGSEQ) order, not insertion-Map
 * order; the graph line's scale is job->zoom — the size= fit factor or the
 * `viewport=` Z, fitted with job.pad: `pad=`, else render_features_dot's 0.
 * @see lib/common/output.c:write_plain ; lib/common/emit.c:init_job_viewport
 * @see plugin/core/gvrender_core_dot.c:render_features_dot */
export function writePlain(g: Graph, job: RenderJob, extend: boolean): void {
  const w = plainCoord(g.info.bb.ur.x);
  const h = plainCoord(g.info.bb.ur.y);
  const zoom = jobViewport(
    g, job.bb, parseDrawingSize(g.attrs.get('size')), job.pad).zoom;
  job.write('graph ' + printG5(zoom) + ' ' + w + ' ' + h + '\n');
  const nodes = nodesInSeq(g);
  for (const n of nodes) {
    if (n.info.clustnode) continue; // IS_CLUST_NODE — cluster proxies get no node line
    const buf: string[] = [];
    writePlainNode(n, g, buf);
    job.write(buf.join(''));
  }
  for (const n of nodes) {
    for (const e of n.outEdges(g)) {
      const buf: string[] = [];
      writePlainEdge(e, extend, buf);
      job.write(buf.join(''));
    }
  }
  job.write('stop\n');
}

// ---------------------------------------------------------------------------
// CMAPX / IMAP helpers — @see plugin/core/gvrender_core_map.c
// ---------------------------------------------------------------------------

/** Build AnchorCtx from an ObjState, defaulting nulls to empty string. */
export function cmapxObjAnchor(obj: ObjState): AnchorCtx {
  return {
    url: obj.url ?? '',
    tooltip: obj.tooltip ?? '',
    target: obj.target ?? '',
    id: obj.id ?? '',
  };
}

/** Write graph-level CMAPX shape if the obj has map points. */
export function writeCmapxGraphShape(job: RenderJob, out: string[]): void {
  const obj = job.obj;
  if (!obj || !obj.urlMapPts.length) return;
  mapOutputCmapx(obj.urlMapShape, obj.urlMapPts, cmapxObjAnchor(obj), true, out);
}

/** Map MapShape enum to CMAPX shape attribute string. */
export function cmapxShape(shape: MapShape): string {
  if (shape === MapShape.Circle) return 'circle';
  if (shape === MapShape.Rectangle) return 'rect';
  return 'poly';
}

/** CMAPX coords for a rectangle (UL→LR in Y-down space), each printed "%.0f"
 * (`-0` at the page top, ties to even). @see gvrender_core_map.c:map_output_shape */
export function cmapxCoordsRect(pts: Point[]): string {
  return printfFixed0(pts[0]!.x) + ',' + printfFixed0(pts[1]!.y)
    + ',' + printfFixed0(pts[1]!.x) + ',' + printfFixed0(pts[0]!.y);
}

/** CMAPX coords for a circle: `cx,cy,r`, "%.0f". @see map_output_shape */
export function cmapxCoordsCircle(pts: Point[]): string {
  return printfFixed0(pts[0]!.x) + ',' + printfFixed0(pts[0]!.y)
    + ',' + printfFixed0(pts[1]!.x - pts[0]!.x);
}

/** CMAPX coords for a polygon: `x0,y0,x1,y1,...`, "%.0f". @see map_output_shape */
export function cmapxCoordsPoly(pts: Point[]): string {
  return pts.map(p => printfFixed0(p.x) + ',' + printfFixed0(p.y)).join(',');
}

/** Dispatch to the correct CMAPX coordinate formatter. */
export function cmapxCoords(shape: MapShape, pts: Point[]): string {
  if (shape === MapShape.Circle) return cmapxCoordsCircle(pts);
  if (shape === MapShape.Rectangle) return cmapxCoordsRect(pts);
  return cmapxCoordsPoly(pts);
}

/** id/href/target/title attributes; id, href via xml_url_puts (flags {0}).
 * @see plugin/core/gvrender_core_map.c:xml_url_puts ; map_output_shape */
export function mapCmapxAttrs(a: AnchorCtx, out: string[]): void {
  // Code review: href/URL values pass through unfiltered (scheme not
  // validated; imap lines raw) to match C map_output_shape. Revisit if
  // cmapx output is ever embedded in a page for untrusted DOT input, or if
  // upstream adds scheme filtering.
  if (a.id) out.push(' id=' + DQ + escapeXml(a.id) + DQ);
  if (a.url) out.push(' href=' + DQ + escapeXml(a.url) + DQ);
  // target/title: gvputs_xml ({dash, nbsp}: space runs become &#160;).
  if (a.target) out.push(' target=' + DQ + escapeXmlTitle(a.target) + DQ);
  if (a.tooltip) out.push(' title=' + DQ + escapeXmlTitle(a.tooltip) + DQ);
}

/** Write one `<area>` element: CMAPX (isXml=true → `/>`) or CMAP (`>`). */
export function mapOutputCmapx(
  shape: MapShape, pts: Point[], a: AnchorCtx, isXml: boolean, out: string[],
): void {
  out.push('<area shape=' + DQ + cmapxShape(shape) + DQ);
  mapCmapxAttrs(a, out);
  out.push(' alt=' + DQ + DQ);
  out.push(' coords=' + DQ + cmapxCoords(shape, pts) + DQ);
  out.push(isXml ? '/>\n' : '>\n');
}

/** Write one IMAP shape line ("%.0f" coordinates); skipped when url is empty.
 * @see plugin/core/gvrender_core_map.c:map_output_shape (FORMAT_IMAP) */
export function mapOutputImap(shape: MapShape, pts: Point[], url: string, out: string[]): void {
  // Code review: URLs are emitted without scheme or line-break filtering, as
  // C does. Revisit if output for untrusted DOT is embedded in a page.
  if (!url) return;
  if (shape === MapShape.Rectangle) {
    out.push('rect ' + url + ' '
      + printfFixed0(pts[0]!.x) + ',' + printfFixed0(pts[1]!.y)
      + ' ' + printfFixed0(pts[1]!.x) + ',' + printfFixed0(pts[0]!.y) + '\n');
  } else if (shape === MapShape.Circle) {
    out.push('circle ' + url + ' ' + printfFixed0(pts[0]!.x) + ',' + printfFixed0(pts[0]!.y)
      + ',' + printfFixed0(pts[1]!.x - pts[0]!.x) + '\n');
  } else {
    const pairs = pts.map(p => printfFixed0(p.x) + ',' + printfFixed0(p.y)).join(' ');
    out.push('poly ' + url + ' ' + pairs + '\n');
  }
}

// ---------------------------------------------------------------------------
// PlainRenderer
// ---------------------------------------------------------------------------

/** @see plugin/core/gvrender_core_dot.c FORMAT_PLAIN */
export class PlainRenderer implements RendererPlugin {
  readonly type = 'plain';
  readonly quality = 0;
  readonly defaultPad = 0; // @see plugin/core/gvrender_core_dot.c:734 render_features_dot

  beginGraph(_g: Graph, _job: RenderJob): void { /* no-op */ }
  endGraph(g: Graph, job: RenderJob): void { writePlain(g, job, false); }
  beginNode(_n: Node, _job: RenderJob): void { /* no-op */ }
  endNode(_n: Node, _job: RenderJob): void { /* no-op */ }
  beginEdge(_e: Edge, _job: RenderJob): void { /* no-op */ }
  /** emit_end_edge's labels run for every renderer (#280). */
  endEdge(e: Edge, job: RenderJob): void { renderEdgeLabels(e, this, job); }
  textspan(_pos: Point, _span: TextSpan, _job: RenderJob): void { /* no-op */ }
  ellipse(_c: Point, _rx: number, _ry: number, _f: boolean, _j: RenderJob): void { /* no-op */ }
  polygon(_pts: Point[], _filled: boolean, _job: RenderJob): void { /* no-op */ }
  bezier(_pts: Point[], _filled: boolean, _job: RenderJob): void { /* no-op */ }
  polyline(_pts: Point[], _job: RenderJob): void { /* no-op */ }
}

// ---------------------------------------------------------------------------
// PlainExtRenderer
// ---------------------------------------------------------------------------

/** @see plugin/core/gvrender_core_dot.c FORMAT_PLAIN_EXT */
export class PlainExtRenderer implements RendererPlugin {
  readonly type = 'plain-ext';
  readonly quality = 0;
  readonly defaultPad = 0; // @see plugin/core/gvrender_core_dot.c:734 render_features_dot

  beginGraph(_g: Graph, _job: RenderJob): void { /* no-op */ }
  endGraph(g: Graph, job: RenderJob): void { writePlain(g, job, true); }
  beginNode(_n: Node, _job: RenderJob): void { /* no-op */ }
  endNode(_n: Node, _job: RenderJob): void { /* no-op */ }
  beginEdge(_e: Edge, _job: RenderJob): void { /* no-op */ }
  /** emit_end_edge's labels run for every renderer (#280). */
  endEdge(e: Edge, job: RenderJob): void { renderEdgeLabels(e, this, job); }
  textspan(_pos: Point, _span: TextSpan, _job: RenderJob): void { /* no-op */ }
  ellipse(_c: Point, _rx: number, _ry: number, _f: boolean, _j: RenderJob): void { /* no-op */ }
  polygon(_pts: Point[], _filled: boolean, _job: RenderJob): void { /* no-op */ }
  bezier(_pts: Point[], _filled: boolean, _job: RenderJob): void { /* no-op */ }
  polyline(_pts: Point[], _job: RenderJob): void { /* no-op */ }
}

// ---------------------------------------------------------------------------
// Imagemap renderers (cmapx / imap and their no-polygon `_np` variants)
// ---------------------------------------------------------------------------

/** Graph name as `agnameof` returns it (`%1` for an anonymous root; the port
 * stores `''` there so dot/xdot re-serialization stays unchanged).
 * @see lib/cgraph/id.c:agnameof */
export function mapGraphName(g: Graph): string {
  return agNameOf(g);
}

/** The imagemap coordinate context: setup_page's pageBox and translation
 * (both rotation branches, GVRENDER_Y_GOES_DOWN arm; canvasBox.LL is `margin=`
 * and `center=` in page orientation), job->rotation, and
 * emit_graph's devscale, negated on y. Default dpi 96 (dpi/resolution
 * override); zoom fits `size=`, or is viewport='s Z.
 * @see lib/common/emit.c:setup_page (1515-1555) ; emit_graph (3631-3633) */
export function buildMapCtx(g: Graph, job: RenderJob, mapPolygon: boolean): MapCtx {
  const drawingDpi = lateDouble(g.attrs.get('dpi'), lateDouble(g.attrs.get('resolution'), 0, 0), 0);
  const devscale = (drawingDpi > 0 ? drawingDpi : 96) / POINTS_PER_INCH;
  const vp = jobViewport(g, job.bb, parseDrawingSize(g.attrs.get('size')), job.pad);
  const z = vp.zoom;
  const clip = setupPageClip(vp);
  const pageBox = setupPageBox(setupPageSize(vp), job.pad);
  const tx = job.rotation !== 0 ? -clip.ur.x - job.canvasOrigin.x / z : -clip.ll.x + job.canvasOrigin.x / z;
  const translation = { x: tx, y: -clip.ur.y - job.canvasOrigin.y / z };
  return { pageBox, translation, scale: { x: z * devscale, y: z * -devscale }, mapPolygon, rotation: job.rotation };
}

/** Coalesce nullable anchor fields to '' (gvrender_begin_anchor passes ""). */
function anchorOf(url: string | null, tooltip: string | null, target: string | null, id: string | null): AnchorCtx {
  return { url: url ?? '', tooltip: tooltip ?? '', target: target ?? '', id: id ?? '' };
}

/**
 * Shared imagemap renderer. Ports plugin/core/gvrender_core_map.c: the
 * `url_map_p` geometry (src/gvc/anchor.ts) is populated in the begin hooks and
 * emitted as `<area>` (cmapx) or `keyword url coords` (imap) lines in traversal
 * order. The `_np` subclasses disable polygon/circle shapes
 * (device_features_map_nopoly).
 * @see plugin/core/gvrender_core_map.c
 */
abstract class MapRendererBase implements RendererPlugin {
  abstract readonly type: string;
  readonly quality = 0;
  readonly defaultPad = 4; // @see plugin/core/gvrender_core_map.c:244 render_features_map
  protected abstract readonly isCmapx: boolean;
  protected abstract readonly mapPolygon: boolean;
  private mapCtx: MapCtx | null = null;

  beginGraph(g: Graph, job: RenderJob): void {
    // Reset per render — instance may be reused across diagrams.
    // The map device carries EMIT_CLUSTERS_LAST (device_features_map): container
    // anchors (HTML table, cluster) emit their <area> AFTER their contents, so
    // an inner cell's area precedes the enclosing table's. @see gvrender_core_map.c
    job.flags |= EMIT_CLUSTERS_LAST;
    this.mapCtx = buildMapCtx(g, job, this.mapPolygon);
  }

  /** @see plugin/core/gvrender_core_map.c:map_begin_page */
  beginPage(g: Graph, job: RenderJob): void {
    // Code review: the map header (<map …> / base referer) is written per page
    // here, with no layered cmapx/imap test pinning the repeated header.
    // Revisit if layers/pagination output for map formats is audited or a
    // layered map diverges from native.
    // agnameof and obj->url go through gvputs_xml ({dash, nbsp}).
    if (this.isCmapx) {
      const name = escapeXmlTitle(mapGraphName(g));
      job.write('<map id=' + DQ + name + DQ + ' name=' + DQ + name + DQ + '>\n');
      return;
    }
    job.write('base referer\n');
    // obj->url: renderGraph resolved the root obj (initObjMapData) before beginGraph.
    const url = job.obj?.url;
    if (url) job.write('default ' + escapeXmlTitle(url) + '\n');
  }

  endGraph(_g: Graph, _job: RenderJob): void { /* no-op */ }

  /** Root hot spot and `</map>`, inside the page: the area takes the page's
   * id (layer prefix), which emit_page restores after gvrender_end_page.
   * @see plugin/core/gvrender_core_map.c:map_end_page */
  endPage(_g: Graph, job: RenderJob): void {
    if (!this.isCmapx) return;
    const obj = job.obj;
    // Root graph hot spot (map_end_page). @see gvrender_core_map.c:map_end_page
    if (obj !== null && this.mapCtx !== null && (obj.url !== null || obj.explicitTooltip)) {
      computeGraphUrlMap(obj, this.mapCtx);
    }
    const buf: string[] = [];
    writeCmapxGraphShape(job, buf);
    job.write(buf.join(''));
    job.write('</map>\n');
  }

  beginNode(n: Node, job: RenderJob): void {
    if (this.mapCtx !== null && job.obj !== null) computeNodeUrlMap(n, job.obj, this.mapCtx);
  }

  /** The whole-edge outline, then the label hot spots through the shared
   * renderEdgeLabels, which runs for every edge as emit_end_edge's
   * emit_edge_label calls do (the RendererPlugin.endEdge contract).
   * @see lib/common/emit.c:emit_end_edge */
  endEdge(e: Edge, job: RenderJob): void {
    if (this.mapCtx !== null && job.obj !== null) this.emitEdgeOutline(e, job.obj, this.mapCtx, job);
    renderEdgeLabels(e, this, job);
  }

  /** C emit_map_rect: record the HTML table/cell box as the pending hot spot,
   *  so the following beginAnchor emits its <area>. @see emit.c:640 */
  emitMapRect(box: Box, job: RenderJob): void {
    if (this.mapCtx !== null && job.obj !== null) {
      computeClusterUrlMap(box, job.obj, this.mapCtx);
    }
  }

  /** C map_label: the placed label's rectangle as the pending hot spot. */
  mapLabel(lab: TextlabelT, job: RenderJob): void {
    // Invariant: renderGraph calls beginGraph (which sets mapCtx) before any
    // label is emitted, so mapCtx === null only when a caller drives the hooks
    // by hand; C has no such state. Not a throw: every throw needs a C
    // failure-site row (test/corpus/failure-sites.test.ts), and C has none.
    // Code review: mapLabel returns silently when mapCtx or job.obj is null,
    // leaving any previous obj.urlMapPts in place for the next beginAnchor.
    // Revisit if a caller can reach map hooks without renderGraph's
    // beginGraph/initObjMapData.
    if (this.mapCtx === null || job.obj === null) return;
    computeLabelRectMap(lab, job.obj, this.mapCtx);
  }
  /** @see plugin/core/gvrender_core_map.c:map_begin_anchor */
  beginAnchor(url: string, tip: string, target: string, id: string, job: RenderJob): void {
    const obj = job.obj;
    if (obj === null || obj.urlMapPts.length === 0) return;
    this.emitShape(obj.urlMapShape, obj.urlMapPts, { url, tooltip: tip, target, id }, job);
  }

  endNode(_n: Node, _job: RenderJob): void { /* no-op */ }
  beginEdge(_e: Edge, _job: RenderJob): void { /* no-op */ }
  endCluster(_sg: Graph, _job: RenderJob): void { /* no-op */ }
  textspan(_pos: Point, _span: TextSpan, _job: RenderJob): void { /* no-op */ }
  ellipse(_c: Point, _rx: number, _ry: number, _f: boolean, _j: RenderJob): void { /* no-op */ }
  polygon(_pts: Point[], _filled: boolean, _job: RenderJob): void { /* no-op */ }
  bezier(_pts: Point[], _filled: boolean, _job: RenderJob): void { /* no-op */ }
  polyline(_pts: Point[], _job: RenderJob): void { /* no-op */ }

  /** Emit one hot spot: `<area>` (cmapx) or a plain `keyword url coords` line. */
  private emitShape(shape: MapShape, pts: Point[], a: AnchorCtx, job: RenderJob): void {
    const buf: string[] = [];
    if (this.isCmapx) mapOutputCmapx(shape, pts, a, true, buf);
    else mapOutputImap(shape, pts, a.url, buf);
    job.write(buf.join(''));
  }

  /** Whole-edge spline outline(s).
   * @see lib/common/emit.c:emit_begin_edge (2851-2872) / emit_end_edge */
  private emitEdgeOutline(e: Edge, obj: ObjState, ctx: MapCtx, job: RenderJob): void {
    const spl = e.info.spl;
    const wholeEdge = obj.url !== null || obj.explicitTooltip;
    if (spl === undefined || !this.mapPolygon || !wholeEdge) return;
    const w2 = fmax(obj.penWidth / 2, 2);
    const anchor = anchorOf(obj.url, obj.tooltip, obj.target, obj.id);
    for (const poly of computeEdgeSplineMaps(spl, w2, ctx)) {
      this.emitShape(MapShape.Polygon, poly, anchor, job);
    }
  }
}

/** @see plugin/core/gvrender_core_map.c FORMAT_IMAP */
export class ImapRenderer extends MapRendererBase {
  readonly type = 'imap';
  protected readonly isCmapx = false;
  protected readonly mapPolygon = true;
}

/** @see plugin/core/gvrender_core_map.c FORMAT_IMAP (no-polygon device) */
export class ImapNpRenderer extends MapRendererBase {
  readonly type = 'imap-np';
  protected readonly isCmapx = false;
  protected readonly mapPolygon = false;
}

/** @see plugin/core/gvrender_core_map.c FORMAT_CMAPX */
export class CmapxRenderer extends MapRendererBase {
  readonly type = 'cmapx';
  protected readonly isCmapx = true;
  protected readonly mapPolygon = true;
}

/** @see plugin/core/gvrender_core_map.c FORMAT_CMAPX (no-polygon device) */
export class CmapxNpRenderer extends MapRendererBase {
  readonly type = 'cmapx-np';
  protected readonly isCmapx = true;
  protected readonly mapPolygon = false;
}

// ---------------------------------------------------------------------------
// Factory functions
// ---------------------------------------------------------------------------

/** @see plugin/core/gvrender_core_dot.c FORMAT_PLAIN */
export function createPlainRenderer(): RendererPlugin { return new PlainRenderer(); }

/** @see plugin/core/gvrender_core_dot.c FORMAT_PLAIN_EXT */
export function createPlainExtRenderer(): RendererPlugin { return new PlainExtRenderer(); }

/** @see plugin/core/gvrender_core_map.c FORMAT_IMAP */
export function createImapRenderer(): RendererPlugin { return new ImapRenderer(); }

/** @see plugin/core/gvrender_core_map.c FORMAT_IMAP (no polygon) */
export function createImapNpRenderer(): RendererPlugin { return new ImapNpRenderer(); }

/** @see plugin/core/gvrender_core_map.c FORMAT_CMAPX */
export function createCmapxRenderer(): RendererPlugin { return new CmapxRenderer(); }

/** @see plugin/core/gvrender_core_map.c FORMAT_CMAPX (no polygon) */
export function createCmapxNpRenderer(): RendererPlugin { return new CmapxNpRenderer(); }

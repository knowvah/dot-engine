// SPDX-License-Identifier: EPL-2.0

/**
 * Device render loop (point transform: device-transform.ts; label emission:
 * device-labels.ts).
 *
 * Ports gvrender_ptf, gvrender_begin_graph, and gvrender_end_graph from
 * lib/gvc/gvrender.c.  render() is the top-level entry point; it lives here
 * (not on GvcContext) to avoid a circular import.
 *
 * @see lib/gvc/gvrender.c
 * @see lib/gvc/gvdevice.c
 */

import { POINTS_PER_INCH } from '../model/geom.js';
import { lateDouble } from '../common/nodeinit.js';
import { flushPending } from '../common/agerr.js';
import { labelAligned } from './edge-labels.js';
import { parseDrawingSize, jobViewport, parseLandscape, parseGraphPad, parseGraphMargin, canvasOriginOf, DEFAULT_GRAPH_PAD } from './viewport.js';
import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import type { RendererPlugin } from './context.js';
import { GvcContext, PenType } from './context.js';
import { invalidArgType } from '../errors.js';
import { resolveEdgeAnchor, resolveObjAnchor, beginAnchorIf } from './anchor.js';
import type { ShapeDesc, TextlabelT } from '../common/types.js';
import { type LayerInfo, parseLayers } from '../common/layers.js';
import { RenderJob, clustersLast, createObjState, ObjType, EmitState, type ObjState } from './job.js';
import { labelTextOf, resolveNodeMapData } from './node-map-data.js';
import { walkNodesAndEdges, clusterShown } from './emit-walk.js';
import { initBb } from '../common/emit-bb.js';
import { firstLayer, nextLayer, numPhysicalLayers, validLayer } from './first-layer.js';
import { polyInit } from '../common/poly-init.js';
import { seedHtmlAnchor, setHtmlObjImgscale } from '../common/htmltable-emit-rules.js';
import { nodeAttr } from '../common/poly-init.js';
import {
  parseStyleFlags,
  resolvePenColor,
  resolvePenType,
  resolvePenWidth,
  styleHasInvisibleAlias,
  styleTokens,
} from '../common/style-resolve.js';
import { isPointNode } from '../common/node-shape.js';
import {
  resolveRenderColor, resolveFillColorName, edgeFillName, withColorScheme, reportEdgeColors, reportColorNames, backgroundColors,
  setRendererKnownColors,
} from '../render/color-resolve.js';
import { emitRoundedBezier } from '../common/poly-shapes.js';
import { applyClusterObjState, clusterAttr, clusterStyle, clusterPeripheries, isStripedCluster, renderStripedClusterBox, beginClusterAnchor } from './device-cluster.js';
import { transformPoint } from './device-transform.js';
import { deviceClip, emitXdot, setBackgroundFill } from './emit-xdot.js';
import { gvrenderSetStyle, edgeStyleResets } from './gvrender-set-style.js';
import { renderOneLabel, renderNodeXLabel, renderClusterLabel, reportEdgeLabelColors } from './device-labels.js';
export { transformPoint, applyRotation, applyScale, buildPoint } from './device-transform.js';
export { renderOneLabel, renderNodeXLabel, renderClusterLabel } from './device-labels.js';
import { svgNodeId, svgEdgeId, svgClusterId, svgGraphId, drawingIdOf } from '../render/svg-id.js';
import { nodeInBox, emitNodeComments, emitEdgeComments } from './emit-gates.js';

// ---------------------------------------------------------------------------
// AD-1 (image-api): `inlineImages` on RenderJob via module augmentation
//
// Declared here (not in job.ts), beside render() which sets it; svg.ts
// usershape() reads it. Purely additive: an unset field reads `undefined`,
// which is falsy, so any RenderJob built without going through this render()
// (tests, other call sites) keeps today's raw-src passthrough unchanged.
// @see src/render/public.ts:RenderOptions.inlineImages
// @see src/gvc/image-resolver.ts
// ---------------------------------------------------------------------------
declare module './job.js' {
  interface RenderJob {
    /** When true, usershape() inlines resolved image bytes as a data: URI. */
    inlineImages?: boolean;
  }
}

// ---------------------------------------------------------------------------
// Node/Edge walk helpers
// ---------------------------------------------------------------------------

/** Inner body of renderNode, inside the push/pop try block. initObjMapData
 * runs before the html anchor seed copies the node's url/tooltip/target.
 * @see lib/common/emit.c:emit_begin_node:1633 */
function emitNodeBody(n: Node, renderer: RendererPlugin, job: RenderJob, obj: ObjState): void {
  const id = svgNodeId(n, job);
  resolveNodeMapData(n, id, obj);
  seedHtmlAnchor(() => id, labelTextOf(n.info.label), job);
  setHtmlObjImgscale(nodeAttr(n, n.root, 'imagescale'));
  // C sets the node's colorscheme at the tail of emit_begin_node and restores
  // it at the head of emit_end_node, so the window spans codefn AND the xlabel
  // — not just the color block. Bare scheme indices in the node's LABEL (e.g.
  // `fontcolor=3` under `colorscheme=rdbu5`) resolve inside this window; with
  // the window scoped to the fill/pen block they fell back to black.
  // @see lib/common/emit.c:1781/1789 · emit_node:1826-1831
  withColorScheme(nodeAttr(n, n.root, 'colorscheme'), () => {
    renderer.beginNode(n, job);
    const shape = n.info.shape as ShapeDesc | undefined;
    if (shape?.fns?.codefn) shape.fns.codefn(job, n);
    renderNodeXLabel(n, renderer, job);
    renderer.endNode(n, job);
  });
}

/**
 * Render a single node if not already rendered.
 * push_obj_state before emit_begin_node; pop_obj_state in emit_end_node.
 * @see lib/common/emit.c:emit_node
 * @see lib/common/emit.c:emit_begin_node:1654
 * @see lib/common/emit.c:emit_end_node:1794
 */
export function renderNode(n: Node, renderer: RendererPlugin, job: RenderJob, done: Set<Node>): void {
  if (done.has(n)) return;
  done.add(n);
  // "and is in page/view" gate. @see lib/common/emit.c:1808 node_in_box
  if (!nodeInBox(n, job)) return;
  emitNodeComments(n, renderer, job); // before the invis shortcircuit, as C
  // Shortcircuit invisible nodes: C omits the whole node before emit_begin_node.
  // C reads late_string(n, N_style, ""), i.e. agxget — which resolves the
  // node's DECLARATION-SCOPE default, so `{ node [style=invis] p q }` hides p
  // and q. Reading n.attrs directly sees only a style set on the node itself
  // and drew every subgraph-scoped invisible node (switch.gv: 16 of them).
  // @see lib/common/emit.c:emit_node (style "invis" return)
  const nodeStyle = nodeAttr(n, n.root, 'style');
  if (parseStyleFlags(nodeStyle).invis) return;
  // The "invisible" alias also suppresses drawing (gvrender_set_style →
  // PEN_NONE) for shapes that pass their raw style through — but NOT the point
  // shape, whose gencode overrides style with an exact-"invis" whitelist. C
  // proceeds past emit_node here and skips only the draw ops (pen-none); the
  // early return produces the same xdot (node present, no draw ops).
  // @see lib/gvc/gvrender.c:497 · lib/common/shapes.c:point_gencode
  if (!isPointNode(n) && styleHasInvisibleAlias(nodeStyle)) return;
  const obj = createObjState(ObjType.Node);
  obj.emitState = EmitState.NDraw;
  job.pushObj(obj);
  try {
    emitNodeBody(n, renderer, job, obj);
  } finally {
    job.popObj();
  }
}

/**
 * Set the edge pen color/type/width on job.obj from the edge's attrs — mirrors
 * emit_edge_graphics. (AD1: style flows through job.obj, not ad-hoc renderer reads.)
 */
function setEdgePen(e: Edge, job: RenderJob, styles: readonly string[]): void {
  if (job.obj === null) return;
  const obj = job.obj;
  const flags = parseStyleFlags(e.attrs.get('style'));
  obj.penColor = withColorScheme(e.attrs.get('colorscheme'),
    () => resolveRenderColor(resolvePenColor(e.attrs.get('color')), false));
  obj.pen = resolvePenType(flags);
  obj.penWidth = resolvePenWidth(flags, e.attrs.get('penwidth'));
  // Raw style tokens for xdot's `S` ops (e.g. explicit style="solid"); SVG
  // reads only obj.pen, so this is xdot-only. @see gvrender_core_dot.c xdot_style
  obj.rawStyle = [...styles];
  // emit_begin_edge: `if (styles && ED_spl(e)) gvrender_set_style` (emit.c:2726);
  // emit_edge_graphics resolves colours only with a spline too (emit.c:2366).
  if (e.info.spl === undefined) return;
  gvrenderSetStyle(obj.rawStyle);
  // After the style warnings: gvrender_set_fillcolor; arrowheads fill with it.
  const fill = edgeFillName(e.attrs.get('color') ?? '', e.attrs.get('fillcolor'));
  if (fill !== undefined) {
    obj.fillColor = withColorScheme(e.attrs.get('colorscheme'),
      () => resolveFillColorName(fill.name, fill.report));
  }
}

/** Render a single edge: push_obj_state before beginEdge, pop after endEdge.
 * @see lib/common/emit.c:emit_edge ; emit_begin_edge:2715 ; emit_end_edge:3028 */
export function renderEdge(e: Edge, renderer: RendererPlugin, job: RenderJob): void {
  emitEdgeComments(e, renderer, job); // before the invis shortcircuit, as C
  // Shortcircuit invisible edges: C omits the whole edge (no group/title/path)
  // before emit_begin_edge. @see lib/common/emit.c:emit_edge (style "invis" return)
  // The "invisible" alias likewise suppresses all edge draw ops via PEN_NONE
  // (edges never use the point-shape whitelist). @see lib/gvc/gvrender.c:497
  // emit_edge parses the style once (reporting its faults); the rest reuse the list.
  // @see lib/common/emit.c:2013 emit_edge
  const edgeStyle = e.attrs.get('style');
  const styles = styleTokens(edgeStyle);
  if (parseStyleFlags(edgeStyle).invis || styleHasInvisibleAlias(edgeStyle)) return;
  // push_obj_state in emit_begin_edge (line 2715)
  const obj = createObjState(ObjType.Edge);
  obj.emitState = EmitState.EDraw;
  obj.labelEdgeAligned = labelAligned(e);
  job.pushObj(obj);
  setEdgePen(e, job, styles);
  try {
    // emit_begin_edge: initObjMapData (url/tooltip/target/id into obj) runs before
    // any label, so the html anchor seed copies them. @see lib/common/emit.c:emit_begin_edge
    const id = svgEdgeId(e, job);
    resolveEdgeAnchor(e, id, obj);
    seedHtmlAnchor(() => id, labelTextOf(e.info.label), job);
    // Activate the edge's colorscheme around the whole emission so label
    // textspans resolve numeric color indices (e.g. fontcolor=2) against it,
    // mirroring C's setColorScheme window in emit_edge.
    // @see lib/common/emit.c:emit_edge (begin/end color context)
    withColorScheme(e.attrs.get('colorscheme'), () => {
      renderer.beginEdge(e, job);
      // emit_edge_graphics, then emit_end_edge's labels: C resolves these names
      // here whatever the renderer draws (the non-drawing ones included).
      reportEdgeColors(e);
      // arrow_gen resets the style; C sets the edge's styles again after each
      // flagged bezier of a multi-bezier spline. @see emit.c:2047, :2677
      for (let i = edgeStyleResets(e, styles); i > 0; i--) gvrenderSetStyle(styles);
      reportEdgeLabelColors(e);
      renderer.endEdge(e, job);
    });
  } finally {
    // pop_obj_state in emit_end_edge (line 3028)
    job.popObj();
  }
}

/**
 * Emit root-graph label (GD_label) if present and placed.
 * Must run before clusters and nodes (emit_page order: background, then label,
 * then emit_view which contains clusters+nodes+edges).
 * @see lib/common/emit.c:emit_page (3656-3657)
 */
export function renderGraphLabel(g: Graph, renderer: RendererPlugin, job: RenderJob): void {
  // @see lib/common/emit.c:emit_begin_graph / getObjId (graph being emitted → graph<AGSEQ>)
  seedHtmlAnchor(() => svgGraphId(g, job), labelTextOf(g.info.label), job);
  renderOneLabel(g.info.label as TextlabelT | undefined, renderer, job, false);
}

// ---------------------------------------------------------------------------
// renderGraph — @see lib/gvc/gvrender.c:gvrender_begin_graph / end_graph
// ---------------------------------------------------------------------------

/**
 * Draw a cluster boundary: a rounded bezier `<path>` when `style=rounded`,
 * else the sharp `<polygon>`. Rounded mirrors emit.c's round_corners AF order
 * LL,(UR.x,LL.y),UR,(LL.x,UR.y); sharp keeps gvrender_box's order.
 * @see lib/common/emit.c:3877-3892 / lib/gvc/gvrender.c:gvrender_box
 */
function renderClusterBox(
  sg: Graph, filled: boolean, renderer: RendererPlugin, job: RenderJob,
): void {
  const { ll, ur } = sg.info.bb!;
  if (isStripedCluster(sg)) {
    renderStripedClusterBox(sg, renderer, job);
    return;
  }
  if (parseStyleFlags(clusterStyle(sg)).rounded) {
    const af = [{ x: ll.x, y: ll.y }, { x: ur.x, y: ll.y }, { x: ur.x, y: ur.y }, { x: ll.x, y: ur.y }];
    emitRoundedBezier(af, filled, { renderer, job });
    return;
  }
  const rawPts = [{ x: ll.x, y: ll.y }, { x: ll.x, y: ur.y }, { x: ur.x, y: ur.y }, { x: ur.x, y: ll.y }];
  renderer.polygon(rawPts.map(p => transformPoint(p, job)), filled, job);
}

/**
 * The body of emit_clusters between setColorScheme and its restore.
 * @see lib/common/emit.c:3800-3943 emit_clusters
 */
function drawClusterInScheme(sg: Graph, renderer: RendererPlugin, job: RenderJob): void {
  // Resolve and wire cluster fill/pen into job.obj before the polygon.
  // emit_clusters:3805-3874 — must happen before gvrender_box.
  const filled = applyClusterObjState(sg, job);
  // Cluster id is clust<AGSEQ seq> (getObjId); obj.id feeds emitGradientDefs
  // the "clustN_l_0" gradient prefix. seq is stable on the subgraph, so the
  // begin/assign order below is no longer load-bearing.
  // @see lib/common/emit.c:209 getObjId (AGRAPH/cluster: pfx="clust")
  // emit_begin_cluster: initObjMapData before gvrender_begin_cluster, and so
  // before the html anchor seed copies the cluster's url/tooltip/target.
  // @see lib/common/emit.c:3711-3713
  const clusterId = svgClusterId(sg, job);
  const label = labelTextOf(sg.info.label);
  if (job.obj !== null) resolveObjAnchor(sg, label, clusterId, job.obj);
  renderer.beginCluster?.(sg, job);
  seedHtmlAnchor(() => clusterId, label, job);
  // Drawing devices open the anchor around the box + label; the map device
  // (EMIT_CLUSTERS_LAST) opens it after the label, so the cluster's <area>
  // follows its label's cell areas. @see emit.c:3743, 3861
  const late = clustersLast(job);
  const anchored = !late && beginClusterAnchor(sg, renderer, job);
  // C draws the boundary box only when peripheries != 0, or (peripheries == 0
  // and the cluster is filled). peripheries=0 + unfilled emits nothing.
  // style=invis sets PEN_NONE and gvrender_polygon skips the whole box
  // (fill included); the group/title still emit.
  // @see lib/common/emit.c:3907-3917, lib/gvc/gvrender.c:543
  if ((clusterPeripheries(sg) !== 0 || filled || isStripedCluster(sg)) && job.obj?.pen !== PenType.None) {
    renderClusterBox(sg, filled, renderer, job);
  }
  renderClusterLabel(sg, renderer, job);
  if (anchored || (late && beginClusterAnchor(sg, renderer, job))) renderer.endAnchor?.(job);
  renderer.endCluster?.(sg, job);
}

/**
 * Render one cluster: box, label, endCluster, then recurse into sub-clusters.
 * push_obj_state in emit_begin_cluster (3762); pop in emit_end_cluster (3774).
 * Sub-cluster recursion follows emit_end_cluster (line 3940-3941) — the pop
 * completes before recursing; sub-clusters are separate pushes on a clean stack.
 * @see lib/common/emit.c:emit_clusters:3777
 */
function renderOneCluster(sg: Graph, renderer: RendererPlugin, job: RenderJob, info?: LayerInfo): void {
  // EMIT_CLUSTERS_LAST (map device): sub-clusters first, so an inner cluster's
  // <area> precedes its parent's. @see lib/common/emit.c:emit_clusters (3795 vs 3940)
  const last = clustersLast(job);
  if (last) renderClusters(sg, renderer, job, info);
  // push_obj_state in emit_begin_cluster (line 3762), before beginCluster
  const obj = createObjState(ObjType.Cluster);
  obj.emitState = EmitState.CDraw;
  job.pushObj(obj);
  try {
    // C opens setColorScheme right after emit_begin_cluster and restores it after
    // emit_label(EMIT_CLABEL): the window spans fill, pen, box and label.
    // @see lib/common/emit.c:3800 / :3943 emit_clusters
    withColorScheme(clusterAttr(sg, 'colorscheme'), () => drawClusterInScheme(sg, renderer, job));
  } finally {
    job.popObj(); // pop_obj_state in emit_end_cluster, before the recursion
  }
  // C recurses AFTER emit_end_cluster (line 3940-3941): sub-clusters are drawn
  // with the parent already popped — each has its own independent push/pop.
  // The map device recursed first (child-first), above.
  if (!last) renderClusters(sg, renderer, job, info);
}

/**
 * Render cluster boundary polygons and labels, depth-first.
 * Corner order matches C's gvrender_box: LL, (LL.x,UR.y), UR, (UR.x,LL.y).
 * @see lib/gvc/gvrender.c:gvrender_box
 * @see lib/common/emit.c:emit_clusters
 */
export function renderClusters(g: Graph, renderer: RendererPlugin, job: RenderJob, info?: LayerInfo): void {
  const nClust = g.info.n_cluster ?? 0;
  const clust = g.info.clust;
  if (nClust === 0 || !clust) return;
  for (let c = 0; c < nClust; c++) {
    const sg = clust[c];
    if (sg && clusterShown(info, job, sg)) renderOneCluster(sg, renderer, job, info);
  }
}

/**
 * Primary render loop: beginGraph → graph-label → clusters → nodes → edges → endGraph,
 * in C's emit_page order (emit_background, GD_label, then emit_view). The root
 * obj is pushed as emit_begin_graph does, before beginGraph.
 * @see lib/gvc/gvrender.c:gvrender_begin_graph ; gvrender_end_graph
 * @see lib/common/emit.c:emit_begin_graph ; emit_page (3655-3660)
 */
export function renderGraph(g: Graph, job: RenderJob, renderer: RendererPlugin): string {
  const obj = createObjState(ObjType.RootGraph);
  obj.emitState = EmitState.GDraw;
  job.pushObj(obj);
  try {
    const info = parseLayers(g);
    // emit_graph sets job->layerNum = 0 before emit_begin_graph.
    job.layerNum = 0;
    job.layerIDs = info.layerIDs;
    // emit_begin_graph: initObjMapData before gvrender_begin_graph. @see emit.c:3529
    resolveObjAnchor(g, labelTextOf(g.info.label), svgGraphId(g, job), obj);
    renderer.beginGraph(g, job);
    const cur = firstLayer(job, info, renderer.beginLayer !== undefined);
    for (; validLayer(job); nextLayer(job, cur)) {
      const layered = numPhysicalLayers(job, info) > 1;
      // gvrender_begin_layer/end_layer are no-ops without a plugin callback.
      if (layered) renderer.beginLayer?.(info.layerIDs[job.layerNum]!, job);
      renderPage(g, obj, renderer, job, info);
      if (layered) renderer.endLayer?.(job);
    }
    renderer.endGraph(g, job);
  } finally {
    // pop_obj_state in emit_end_graph (line 3586), after endGraph
    job.popObj();
  }
  return job.output.join('');
}

/** One page (per layer): graph group, background+label (in the graph anchor, which
 * closes before emit_view), clusters, nodes/edges.
 * @see lib/common/emit.c:emit_page (3651-3660) */
function renderPage(g: Graph, obj: ObjState, renderer: RendererPlugin, job: RenderJob, info: LayerInfo): void {
  // NotFirstPage: the page's id is the layer prefix + the graph's, restored
  // after gvrender_end_page. `obj` is the root obj renderGraph pushed. C's
  // "layer" stands in for a NULL obj->id. @see lib/common/emit.c:emit_page (3555-3562, 3607)
  const saveId = obj.id;
  // Code review: the page id swap covers only layerNum > 1, while C's
  // NotFirstPage also covers pagination. Revisit if multi-page output
  // (page/size splitting) is ever ported.
  if (job.layerNum > 1) obj.id = job.idLayerPrefix() + (saveId ?? 'layer');
  // The restore sits in a finally so a throwing hook cannot leave the page id
  // on the root obj (C has no throw path here).
  try {
    renderer.beginPage?.(g, job);
    const anchored = beginAnchorIf(renderer, job);
    // emit_page opens the graph's colorscheme around the background and label.
    withColorScheme(g.attrs.get('colorscheme'), () => {
      // Code review: 'svg' stands for GVDEVICE_DOES_TRUECOLOR. Revisit when another
      // truecolor device is ported.
      const background = backgroundColors(g.attrs.get('bgcolor'), renderer.type === 'svg');
      reportColorNames(background);
      setBackgroundFill(obj, background);
      renderer.pageBackground?.(g, job);
      emitXdot(g, renderer, job); // the end of emit_background
      // emit root-graph label before clusters/nodes @see lib/common/emit.c:emit_page
      renderGraphLabel(g, renderer, job);
    });
    if (anchored) renderer.endAnchor?.(job);
    // emit_view: clusters are drawn BEFORE nodes/edges normally, but the map
    // device (EMIT_CLUSTERS_LAST) emits their <area> AFTER, so a node/edge area
    // precedes its enclosing cluster's. @see lib/common/emit.c:emit_view (3513-3565)
    const last = clustersLast(job);
    if (!last) renderClusters(g, renderer, job, info);
    walkNodesAndEdges(g, renderer, job, info);
    if (last) renderClusters(g, renderer, job, info);
    renderer.endPage?.(g, job);
  } finally {
    obj.id = saveId;
  }
}

// ---------------------------------------------------------------------------
// render — top-level convenience
// ---------------------------------------------------------------------------

/** A job for `format` carrying the context's image hooks. */
function newRenderJob(ctx: GvcContext, format: string, inlineImages: boolean): RenderJob {
  const job = new RenderJob(format, ctx.textMeasurer);
  job.inlineImages = inlineImages;
  if (ctx.imageResolver !== undefined) job.imageResolver = ctx.imageResolver;
  if (ctx.imageSizer !== undefined) job.imageSizer = ctx.imageSizer;
  return job;
}

/**
 * Select renderer, create job, initialise bb from graph, then render.
 *
 * @param inlineImages - AD-1 (additive, default false): when true, the SVG
 *   renderer's usershape() consults the registered image resolver
 *   (`setImageResolver`) and inlines a `data:` URI on a hit instead of the
 *   raw src passthrough. Unset/false reproduces byte-identical pre-AD-1
 *   output. @see src/render/public.ts:RenderOptions.inlineImages
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `ctx` is not a GvcContext, `g`
 *   is not an object, or `format` is not a string
 * @throws TypeError `ERR_INVALID_ARG_VALUE` if no renderer is registered for format
 * @see lib/gvc/gvrender.c:gvrender_select · lib/common/emit.c:gvRenderJobs
 */
export function render(ctx: GvcContext, g: Graph, format: string, inlineImages = false): string {
  if (!(ctx instanceof GvcContext)) throw invalidArgType('ctx', 'GvcContext', ctx);
  if (typeof g !== 'object' || g === null) throw invalidArgType('g', 'object', g);
  const renderer = ctx.bestRenderer(format);
  const job = newRenderJob(ctx, format, inlineImages);
  initBb(g); // spl->bb for edge_in_box, before init_gvc. @see lib/common/emit.c:4216
  // gvc->bb = GD_bb(g) verbatim -- no recompute fallback. Every layout engine
  // sets g.info.bb itself before render() runs; when a layout phase aborts
  // before that point (an overlong aux edge: dot_position returns before
  // set_aspect), C leaves GD_bb at its zero default and the degenerate box
  // propagates into the clip below, excluding every node via node_in_box -- do
  // not paper over that with a recompute, it is the mechanism that produces C's
  // near-empty output.
  // @see lib/common/emit.c:3272 init_gvc (gvc->bb = GD_bb(g))
  job.bb = g.info.bb;
  // init_job_pad: job.pad from `pad=`, else the render device's default pad,
  // before the size= fit, which uses the padded bb (emit.c:4289-4291).
  // @see lib/common/emit.c:3241-3251 (attr read); :3290-3304 (fallback)
  job.pad = parseGraphPad(g.attrs.get('pad'), renderer.defaultPad ?? DEFAULT_GRAPH_PAD);
  // init_job_margin, right after init_job_pad (emit.c:4290-4291). margin does
  // not feed the size= fit (only pad does); emitSvgTag/svgBeginPage use it after
  // Z is known, as C resolves it before init_job_viewport and uses it after.
  // @see lib/common/emit.c:3229-3239 (attr read); :3309-3331 (fallback)
  job.margin = parseGraphMargin(g.attrs.get('margin'));
  // init_job_viewport: fit the drawing into size= via a zoom Z carried by the
  // SVG group transform (D1: parse here, not graph_init). Correction to D3: only the trailing `!` on size= sets the *filled* flag
  // that init_job_viewport reads (input.c:694 GD_drawing->filled =
  // getdoubles2ptf). `ratio=fill` instead sets ratio_kind=R_FILL (setRatio),
  // which reshapes the *layout* (out of scope, D3) and does NOT feed
  // init_job_viewport — so it is not OR-ed into filled here (doing so upscales
  // ~31x where the oracle reshapes to ~1x). ratio=fill graphs therefore diverge
  // on node positions, the deferred ratio-aspect-layout mission.
  //
  // Deviation from D4's stated mechanism: the brief assumed transformPoint
  // short-circuits on GVRENDER_DOES_TRANSFORM for SVG, leaving job.zoom free to
  // scale coordinates. In this port that flag is never set, so transformPoint
  // (the shared raster ptf path — do not touch) applies job.zoom*devscale to
  // every coordinate. To keep SVG coords full-size (D4's intent) WITHOUT
  // altering the ptf path, carry Z in job.scale instead — which is exactly what
  // C's SVG group emits (svg_begin_page prints job->scale.x/y = zoom*dpi/72),
  // not job->zoom. job.scale is read only by the SVG group/dims.
  const { zoom: z, view } = jobViewport(g, job.bb, parseDrawingSize(g.attrs.get('size')), job.pad);
  job.view = view; // init_job_viewport: the size= fit, then viewport=
  job.clip = deviceClip(g, job); // @see lib/common/emit.c:1550-1564 setup_page
  // init_job_dpi (emit.c:3333): GD_drawing->dpi = late_double(dpi, resolution, 0)
  // (input.c:713). When >0 it becomes job->dpi; otherwise the SVG device's
  // default_dpi = 72 (gvrender_core_svg.c:814) applies. init_job_viewport then
  // sets job->scale = zoom * dpi / POINTS_PER_INCH (emit.c:3680), and job->width
  // = ROUND((pageSize+2*margin) * dpi/72) (emit.c:1249) — both carried here via
  // job.scale, so a graph with dpi=96 scales the whole SVG group + dims by
  // 96/72 = 1.333 exactly as native (e.g. 2619_1/2619_2). Absent the attribute
  // dpi=72 makes this a no-op, leaving every other corpus byte unchanged.
  const drawingDpi = lateDouble(
    g.attrs.get('dpi'),
    lateDouble(g.attrs.get('resolution'), 0, 0),
    0,
  );
  const jobDpi = drawingDpi > 0 ? drawingDpi : POINTS_PER_INCH;
  job.dpi = { x: jobDpi, y: jobDpi };
  const dpiScale = jobDpi / POINTS_PER_INCH;
  job.scale = { x: z * dpiScale, y: z * dpiScale };
  // init_job_viewport: job->rotation = gvc->rotation (= 90 for landscape, set in
  // emit_graph from GD_drawing->landscape). Emit-only: drives the SVG group
  // transform + dim swap (T2), never layout/routing (ADR-1; ptf guard: ADR-2).
  // @see lib/common/emit.c:3260 (gvc->rotation=90); :3390 (job->rotation)
  job.rotation = parseLandscape(g) ? 90 : 0;
  job.canvasOrigin = canvasOriginOf(g, view, job.margin, job.rotation !== 0);
  job.renderer = renderer;
  job.drawingId = drawingIdOf(g); // GD_drawing(g)->id. @see lib/common/input.c:graph_init
  setRendererKnownColors(renderer.type === 'svg'); // svg_knowncolors; others have none
  for (const n of g.nodes.values()) polyInit(n, g, job.measurer);
  const output = renderGraph(g, job, renderer);
  flushPending(); // a warning without a line end that nothing followed
  return output;
}

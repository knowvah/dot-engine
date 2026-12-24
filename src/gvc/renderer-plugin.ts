// SPDX-License-Identifier: EPL-2.0

/**
 * The renderer plugin contract: what `GvcContext.register` takes for an output
 * format, and what the emit code in `device.ts` calls. Types only. Split from
 * context.ts to keep that file under the size cap; re-exported there.
 *
 * @see lib/gvc/gvplugin_render.h:gvrender_engine_s
 */

import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import type { Point, Box } from '../model/geom.js';
import type { TextSpan } from '../common/emit-types.js';
import type { TextlabelT } from '../common/types.js';
import type { LabelType } from './context.js';
import type { RenderJob } from './job.js';

/**
 * Fused equivalent of gvplugin_installed_t + gvrender_engine_s vtable.
 *
 * AD-2 collapses the two-step install/load into one self-contained object.
 * Plugins are registered with GvcContext.register() and selected by
 * bestRenderer() using the capability negotiation order from gvplugin_install.
 *
 * A plugin writes its output with `job.write`; `renderWithContext` returns what
 * was written.
 *
 * The drawing methods get graph coordinates: points, y up. A renderer that sets
 * `job.devscale` in `beginGraph`, as the svg renderer does to flip y, gets the
 * points of the shape methods scaled by it; `textspan` positions stay y up. The
 * pen, the fill and the style to draw with are in `job.obj`; a text span has its
 * own color (`span.fontColor`, where null means black).
 *
 * The strings a method receives (text, names, comments, urls, tooltips, image
 * names) come from the DOT source and are not escaped for any output format. A
 * plugin must escape them for the format it writes, and must treat a url as
 * untrusted.
 *
 * @see lib/gvc/gvplugin_render.h:gvrender_engine_s
 * @see lib/gvc/gvplugin.c:gvplugin_install
 */
export interface RendererPlugin {
  /** Format name, e.g. "svg", "dot:core". Type prefix (before `:`) is the sort key. */
  readonly type: string;
  /** Capability quality — higher wins when multiple plugins match the same format. */
  readonly quality: number;
  /**
   * The pad around the drawing, in graph units (points), when the graph sets no
   * `pad=`. A renderer that omits it gets `DEFAULT_GRAPH_PAD`, as C's output
   * languages that are not render plugins do.
   * @see lib/gvc/gvcjob.h gvrender_features_t.default_pad
   * @see lib/common/emit.c:3290-3304 init_job_pad
   */
  readonly defaultPad?: number;

  /**
   * Lifecycle (emit_graph): renderGraph pushes the root obj and resolves its
   * map data (url, tooltip, target, id) before beginGraph; then per layer
   * beginPage..endPage (the map device writes its header and root area
   * there). Each node, edge and cluster obj is resolved before its begin hook.
   * @see lib/common/emit.c:emit_graph ; emit_begin_graph ; emit_page
   */
  beginGraph(g: Graph, job: RenderJob): void;
  /**
   * Called once, after the last page.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.end_graph
   */
  endGraph(g: Graph, job: RenderJob): void;
  /** Per-layer group (only called when numLayers > 1). @see svg_begin_layer */
  beginLayer?(name: string, job: RenderJob): void;
  /**
   * Closes the group {@link beginLayer} opened.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.end_layer
   */
  endLayer?(job: RenderJob): void;
  /** Per-page content (graph group + background); split from beginGraph so it
   * can be re-emitted per layer. @see svg_begin_page */
  beginPage?(g: Graph, job: RenderJob): void;
  /** Page background polygon; split from beginPage so the page loop can wrap
   * it (and the graph label) in the graph anchor. @see emit_page */
  pageBackground?(g: Graph, job: RenderJob): void;
  /**
   * Called after the page's clusters, nodes and edges.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.end_page
   */
  endPage?(g: Graph, job: RenderJob): void;
  /**
   * Called before the node's shape and labels are drawn.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.begin_node
   */
  beginNode(n: Node, job: RenderJob): void;
  /**
   * Called after the node's shape and labels are drawn.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.end_node
   */
  endNode(n: Node, job: RenderJob): void;
  /**
   * Called before `endEdge`, with nothing in between: unlike a node's shape, the
   * edge's spline and arrowheads are drawn by the renderer itself, in this
   * method or in `endEdge`.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.begin_edge
   */
  beginEdge(e: Edge, job: RenderJob): void;
  /**
   * Called right after {@link beginEdge}. The edge's labels are due here, and no
   * other code emits them. The built-in renderers call the internal
   * `renderEdgeLabels` (src/gvc/edge-labels.ts), which makes the `textspan`,
   * `mapLabel`, `attachmentPolyline` and anchor calls for them and advances the
   * html-cell anchor id counter, as C's emit_end_edge does for every renderer.
   * No entry exports that function, so a plugin outside the package gets none of
   * those calls for an edge: it draws the labels itself, from `e.info.label`,
   * `xlabel`, `head_label` and `tail_label`.
   * @see lib/common/emit.c:emit_end_edge
   */
  endEdge(e: Edge, job: RenderJob): void;
  /**
   * Draws one line of label text. `pos` is its anchor in points, y up: the
   * left end, middle or right end of the text, as `span.just` says. Add
   * `span.yoffset_centerline` to `pos.y` for the baseline. Not called for an
   * empty line, nor while the pen of `job.obj` is none.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.textspan
   */
  textspan(pos: Point, span: TextSpan, job: RenderJob): void;
  /**
   * Draws an ellipse: centre and semi-axes, in points, y up.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.ellipse
   */
  ellipse(center: Point, rx: number, ry: number, filled: boolean, job: RenderJob): void;
  /**
   * Draws a closed polygon through `pts`, in points, y up.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.polygon
   */
  polygon(pts: Point[], filled: boolean, job: RenderJob): void;
  /**
   * Draws a piecewise cubic Bézier curve, in points, y up. `pts` holds the start
   * point, then three points for each piece: two control points and its end.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.beziercurve
   */
  bezier(pts: Point[], filled: boolean, job: RenderJob): void;
  /**
   * Draws an open line through `pts`, in points, y up.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.polyline
   */
  polyline(pts: Point[], job: RenderJob): void;
  /** Edge-label attachment line (decorate=true): default line style, pen =
   *  label fontcolor — NOT the edge's style. @see lib/common/emit.c:emit_attachment */
  attachmentPolyline?(pts: Point[], pencolor: string, job: RenderJob): void;
  /**
   * Receives the name of each node and edge (`a->b`, or `a--b` in an undirected
   * graph), then its `comment` attribute, before the object's begin hook. An
   * invisible object gets these calls too, but no begin hook. Never empty.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.comment
   */
  comment?(text: string, job: RenderJob): void;
  /**
   * Opens a link around what is drawn until {@link endAnchor}: for the graph, a
   * cluster, a node, an edge label or an html cell. The link around a whole edge
   * is the renderer's to open, from `job.obj`, since it draws the edge itself.
   * Called as `renderer.beginAnchor?.(…)`: a missing method is C's NULL engine
   * slot.
   * @see lib/gvc/gvrender.c:gvrender_begin_anchor
   */
  beginAnchor?(href: string, tooltip: string, target: string, id: string, job: RenderJob): void;
  /** @see lib/gvc/gvrender.c:gvrender_end_anchor (same dispatch) */
  endAnchor?(job: RenderJob): void;
  /**
   * Set the pending hot-spot rectangle (graph-coordinate box) for the anchor
   * about to open, mirroring C's `emit_map_rect(job, b)` call inside
   * `initAnchor`. The map renderer records it as `obj.urlMapPts`; other
   * renderers no-op. @see lib/common/emit.c:640 emit_map_rect
   */
  emitMapRect?(box: Box, job: RenderJob): void;
  /**
   * Set the pending hot spot to a placed label's rectangle (pos ± dimen/2)
   * before an edge label's anchor opens, mirroring C's `map_label`. The map
   * renderer records it as `obj.urlMapPts`; other renderers no-op.
   * @see lib/common/emit.c:map_label
   */
  mapLabel?(lab: TextlabelT, job: RenderJob): void;
  /**
   * C's hook before a label. No code in this port calls it.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.begin_label
   */
  beginLabel?(type: LabelType, job: RenderJob): void;
  /**
   * C's hook after a label. No code in this port calls it.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.end_label
   */
  endLabel?(job: RenderJob): void;
  /**
   * Called before the cluster's box and label are drawn.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.begin_cluster
   */
  beginCluster?(sg: Graph, job: RenderJob): void;
  /**
   * Called after the cluster's box and label are drawn.
   * @see lib/gvc/gvplugin_render.h:gvrender_engine_s.end_cluster
   */
  endCluster?(sg: Graph, job: RenderJob): void;
  /**
   * Draw a user image filling box b (graph coordinates, as C's
   * loadimage plugins receive it). Renderers without image support
   * omit this — C formats without a loadimage plugin skip the shape.
   * @see lib/gvc/gvrender.c:gvrender_usershape
   * @see plugin/core/gvloadimage_core.c:core_loadimage_svg
   */
  usershape?(src: string, b: Box, job: RenderJob): void;
}

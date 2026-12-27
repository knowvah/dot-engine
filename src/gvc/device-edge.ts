// SPDX-License-Identifier: EPL-2.0

/**
 * The edge half of the device render loop: emit_begin_edge, the reports of
 * emit_edge_graphics, and emit_end_edge's labels. Split from device.ts to keep
 * that file under the size cap; re-exported there.
 *
 * @see lib/common/emit.c:emit_edge
 */

import type { Edge } from '../model/edge.js';
import type { RendererPlugin } from './context.js';
import { createObjState, EmitState, ObjType, type RenderJob } from './job.js';
import { labelAligned, renderEdgeLabels } from './edge-labels.js';
import { resolveEdgeAnchor } from './anchor.js';
import { edgeDrawsMath } from '../common/math-label.js';
import { labelTextOf } from './node-map-data.js';
import { seedHtmlAnchor } from '../common/htmltable-emit-rules.js';
import { parseStyleFlags, resolvePenColor, resolvePenWidth, styleTokens } from '../common/style-resolve.js';
import {
  edgeFillName, reportEdgeColors, resolveFillColorName, resolveRenderColor, withColorScheme,
} from '../render/color-resolve.js';
import { edgeStyleResets, gvrenderSetStyle, resetPenAfterArrows } from './gvrender-set-style.js';
import { reportEdgeLabelColors } from './device-labels.js';
import { svgEdgeId } from '../render/svg-id.js';
import { emitEdgeComments } from './emit-gates.js';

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
  obj.pen = flags.pen;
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

/** Render a single edge: push_obj_state before beginEdge, pop after endEdge. The
 * renderer draws the spline and arrowheads in beginEdge; the labels follow here,
 * for every renderer, as emit_end_edge emits them before gvrender_end_edge.
 * Code review: the caller must gate on edge_in_box (emit-walk.ts:edgeShown), as
 * the labels are sent whatever the renderer's own gate says. Revisit if renderEdge
 * gets a caller outside emit-walk.ts.
 * @see lib/common/emit.c:emit_edge ; emit_begin_edge:2715 ; emit_end_edge:3028 */
export function renderEdge(e: Edge, renderer: RendererPlugin, job: RenderJob): void {
  emitEdgeComments(e, renderer, job); // before the invis shortcircuit, as C
  // Shortcircuit invisible edges: C omits the whole edge (no group/title/path)
  // before emit_begin_edge. @see lib/common/emit.c:emit_edge (style "invis" return)
  // `invisible` is not `invis`: its group, arrowheads and their labels remain.
  // emit_edge parses the style once (reporting its faults); the rest reuse the list.
  // @see lib/common/emit.c:2013 emit_edge
  const edgeStyle = e.attrs.get('style');
  const styles = styleTokens(edgeStyle);
  if (parseStyleFlags(edgeStyle).invis) return;
  // push_obj_state in emit_begin_edge (line 2715)
  const obj = createObjState(ObjType.Edge);
  obj.emitState = EmitState.EDraw;
  // A drawing cannot follow a <textPath>, so math stays upright (ADR-0011).
  obj.labelEdgeAligned = labelAligned(e) && !edgeDrawsMath(e);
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
      // The names emit_edge_graphics and emit_end_edge's labels resolve, in C's
      // order whatever the renderer draws (the non-drawing ones included). Before
      // beginEdge: svg and xdot draw there and resolve in their own order, and
      // emit_once prints a name's warning at its first resolve only.
      reportEdgeColors(e);
      // arrow_gen resets the style; C sets the edge's styles again after each
      // flagged bezier of a multi-bezier spline. @see emit.c:2047, :2677
      for (let i = edgeStyleResets(e, styles); i > 0; i--) gvrenderSetStyle(styles);
      reportEdgeLabelColors(e);
      renderer.beginEdge(e, job);
      resetPenAfterArrows(e, job);
      renderEdgeLabels(e, renderer, job);
      renderer.endEdge(e, job);
    });
  } finally {
    // pop_obj_state in emit_end_edge (line 3028)
    job.popObj();
  }
}

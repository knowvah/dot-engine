// SPDX-License-Identifier: EPL-2.0

/**
 * Public API for structured xdot draw-op access.
 *
 * Lays out a Graph, renders it to the xdot format, parses the xdot
 * attribute strings back into typed XdotOp values, and returns a flat
 * op stream the caller can feed to any drawing backend (canvas, WebGL,
 * PDF, native UI) without touching SVG.
 *
 * This wrapper is a thin, faithful exposure of whatever the xdot renderer
 * emits — it adds no draw ops of its own.
 *
 * The stream is in paint order: the graph's background and label, then each
 * drawn cluster's frame and label (a cluster before the clusters inside it),
 * then nodes, then edges.
 *
 * @see lib/xdot/xdot.h
 * @see plugin/core/gvrender_core_dot.c (FORMAT_XDOT)
 */

import type { XdotOp } from '../xdot/types.js';
import { Graph } from '../model/graph.js';
import { localGraphAttrs } from '../model/cgraph-ops.js';
import { parseRendered } from '../parser/index.js';
import { render as gvcRender } from '../gvc/device.js';
import { createDefaultContext } from '../gvc/default-context.js';
import { parseXDot } from '../xdot/index.js';
import type { EngineName } from '../gvc/context.js';
import { invalidArgType, rethrowAtBoundary } from '../errors.js';
import { resetRenderState } from '../common/render-state.js';

/**
 * `Xdot` — the parsed result of one xdot attribute stream: `ops` (the
 * decoded draw-op array) plus `flags` (parse status bits).
 *
 * `XdotOp` — a single decoded xdot drawing operation, discriminated by its
 * `kind` field (e.g. `filled_ellipse`, `filled_polygon`, `filled_bezier`,
 * `polyline`, `text`, `fill_color`, `pen_color`, `grad_fill_color`,
 * `grad_pen_color`, `font`, `style`, `image`, `fontchar`). Each variant
 * carries one payload property named for its shape (`ellipse`, `polygon`,
 * `bezier`, `polyline`, `text`, `color`, `gradColor`, `font`, `style`,
 * `image`, `fontchar`) — narrow on `kind` in a switch to access it safely.
 *
 * `XdotColor` — a resolved xdot fill/pen color: `{ type: 'none', clr }` for
 * a solid color, or a linear/radial gradient (`{ type: 'linear', ling }` /
 * `{ type: 'radial', ring }`).
 *
 * @see lib/xdot/xdot.h:xdot
 * @see lib/xdot/xdot.h:xdot_op (`_xdot_op`)
 * @see lib/xdot/xdot.h:xdot_color
 */
export type { Xdot, XdotOp, XdotColor } from '../xdot/index.js';
/** The payloads of {@link XdotOp} and {@link XdotColor}. @see lib/xdot/xdot.h */
export type {
  XdotRect, XdotPolyline, XdotText, XdotFont, XdotImage, XdotLinearGrad, XdotRadialGrad,
  XdotPoint, XdotAlign, XdotColorStop,
} from '../xdot/index.js';

/** Options for {@link getDrawOps}. */
export interface DrawOpsOptions {
  /** Layout engine to use. Defaults to `'dot'`. */
  engine?: EngineName;
}

/** Default layout engine used by {@link getDrawOps}. */
export const DEFAULT_DRAW_ENGINE: EngineName = 'dot';

/**
 * xdot attribute keys that carry draw-op streams.
 * @see plugin/core/gvrender_core_dot.c xdot_obj_attr_names
 */
const XDOT_DRAW_ATTRS = [
  '_draw_', '_ldraw_', '_hdraw_', '_tdraw_', '_hldraw_', '_tldraw_',
] as const;

/** Reject a bad `g` / `opts` before any work starts. */
function checkDrawOpsArgs(g: unknown, opts: unknown): void {
  if (typeof g !== 'object' || g === null) {
    throw invalidArgType('g', 'object', g);
  }
  if (opts !== undefined && (typeof opts !== 'object' || opts === null)) {
    throw invalidArgType('opts', 'object or undefined', opts);
  }
}

/**
 * Append XdotOps found in `attrs` for each xdot draw key into `out`. A draw
 * stream that does not parse (`parseXDot` gives null: no op in it) is left
 * out; it is not an error.
 */
function appendAttrsOps(attrs: Map<string, string>, out: XdotOp[]): void {
  for (const key of XDOT_DRAW_ATTRS) {
    const val = attrs.get(key);
    if (val === undefined) continue;
    const parsed = parseXDot(val);
    if (parsed !== null) out.push(...parsed.ops);
  }
}

/**
 * Append the ops of the draw attributes `sg` declares itself, then those of
 * its subgraphs, depth-first in text order.
 *
 * Order: C draws a cluster, then the clusters inside it. The xdot text writes
 * subgraphs in creation order, which is the order `GD_clust` holds them in.
 * A subgraph that is not drawn (a non-cluster, or a cluster the engine does
 * not draw) is still walked, since a cluster inside it may be drawn.
 *
 * Own attributes only: the re-parsed subgraph also holds every graph
 * attribute it inherits, the root's `_draw_` and `_ldraw_` among them (the
 * root's `graph [...]` statement is a declaration default). The renderer
 * wrote a draw attribute into a subgraph's own `graph [...]` statement only
 * for a cluster it drew, and `write_dict` prints only local symbols, so an
 * inherited value (one with no local symbol, which `localGraphAttrs` leaves
 * out) is the parent's value seen again, not this subgraph's.
 *
 * @see lib/common/emit.c:emit_clusters
 * @see lib/cgraph/write.c:write_dict
 */
function appendSubgraphOps(sg: Graph, out: XdotOp[]): void {
  appendAttrsOps(localGraphAttrs(sg), out);
  for (const child of sg.subgraphs.values()) appendSubgraphOps(child, out);
}

/**
 * All draw ops of the re-parsed xdot graph, in paint order: the root's
 * background (`_draw_`) and label (`_ldraw_`), the clusters, the nodes, the
 * edges.
 * @see lib/common/emit.c:emit_page (background, then graph label)
 * @see lib/common/emit.c:emit_view (clusters before nodes and edges)
 */
function collectGraphOps(xdotGraph: Graph): XdotOp[] {
  const ops: XdotOp[] = [];
  appendAttrsOps(xdotGraph.attrs, ops);
  for (const sg of xdotGraph.subgraphs.values()) appendSubgraphOps(sg, ops);
  for (const n of xdotGraph.nodes.values()) appendAttrsOps(n.attrs, ops);
  for (const e of xdotGraph.edges) appendAttrsOps(e.attrs, ops);
  return ops;
}

function layoutAndRenderXdot(g: Graph, engine: EngineName): string {
  const ctx = createDefaultContext();
  try {
    ctx.layout(g, engine);
    const src = gvcRender(ctx, g, 'xdot');
    ctx.freeLayout(g, engine);
    return src;
  } catch (err: unknown) {
    return rethrowAtBoundary(err);
  }
}

/**
 * Lay out `g`, render to xdot, parse every draw-attribute stream, and
 * return all ops as a flat `XdotOp[]` in paint order (graph → clusters, outer
 * before inner → nodes → edges).
 *
 * Consumers discriminate on the `kind` field of the `XdotOp` union —
 * no string parsing required. A draw attribute whose stream holds no op the
 * xdot parser recognises is left out of the result; it is not an error.
 *
 * @param g    - A Graph from `parse()` or the builder API.
 * @param opts - Optional: `{ engine }` overrides the default `'dot'`.
 * @returns Flat typed draw-op array covering the full graph.
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `g` is not an object or `opts`
 *   is neither undefined nor an object
 * @throws TypeError `ERR_INVALID_ARG_VALUE` if `opts.engine` is not registered
 * @throws RenderError `RENDER_ERROR`, `UNKNOWN_LAYOUT` or `UNSUPPORTED_FEATURE`
 *   if layout or rendering fails
 * @throws ParseError if the xdot output cannot be re-parsed (a dot-engine bug)
 * @throws InternalError `INTERNAL_ERROR` on any other dot-engine bug
 *
 * @example
 * ```ts
 * import { parse } from '@knowvah/dot-engine';
 * import { getDrawOps } from '@knowvah/dot-engine/render';
 *
 * const g = parse('digraph { a -> b; }');
 * for (const op of getDrawOps(g)) {
 *   switch (op.kind) {
 *     case 'filled_ellipse':
 *     case 'unfilled_ellipse':
 *       drawEllipse(op.ellipse);
 *       break;
 *     case 'text':
 *       drawText(op.text);
 *       break;
 *     // ...handle the remaining XdotOp kinds
 *   }
 * }
 * ```
 *
 * @see lib/xdot/xdot.h
 * @see lib/gvc/gvc.h:gvRender
 */
export function getDrawOps(g: Graph, opts?: DrawOpsOptions): XdotOp[] {
  checkDrawOpsArgs(g, opts);
  resetRenderState(); // AD-4: one render = one native process
  const engine = opts?.engine ?? DEFAULT_DRAW_ENGINE;
  return collectGraphOps(parseRendered(layoutAndRenderXdot(g, engine)));
}

// SPDX-License-Identifier: EPL-2.0

/**
 * The attribute half of attach_attrs_and_arrows and the xdot writer (part-9
 * AD-12). C writes layout results into the graph's attributes, then agwrite
 * prints them and the next layout reads them. The `stored...` functions compute
 * those values; the serializer lays them over the attributes at output, and
 * `attachAttrs` sets them after the text is written (json depends on that order).
 *
 * Symbols are not declared: C's safe_dcl gives a symbol an empty default, which
 * write.c never prints and every reader treats as unset, as the port treats a
 * missing key.
 *
 * @see lib/common/output.c:254 attach_attrs_and_arrows
 * @see plugin/core/gvrender_core_dot.c:427 xdot_end_graph
 */

import type { Edge } from '../../model/edge.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import { ownAttrs } from '../../model/lazy-attrs.js';
import type { FieldT, ShapeDesc, TextlabelT } from '../../common/types.js';
import { appendRecordRects, edgeAttrsAttached, edgePosRaw, nodePosRaw } from './attrs.js';
import { gfmt2, gfmt5, lpStr } from './xdot-ops.js';
import type { XdotDraws } from './types.js';
import { agxsetGraph } from '../../model/cgraph-ops.js';

const POINTS_PER_INCH = 72;

/** What one xdot render drew. */
export interface XdotRun {
  /** The draw strings of one object, or undefined for an object drawn with none. */
  drawsOf(obj: Node | Edge | Graph): XdotDraws | undefined;
  /** The clusters xdot_end_cluster ran for. */
  readonly clusters: readonly Graph[];
  /** The `xdotversion` it wrote. */
  readonly version: string;
}

/** The three strings attach_attrs writes on every node. */
export interface NodeLayoutAttrs {
  readonly pos: string;
  readonly height: string;
  readonly width: string;
}

/**
 * A laid-out node's `pos`, `height` and `width` as attach_attrs prints them:
 * `%.5g` of ND_coord (every coordinate when `odim >= 3`), PS2INCH(ND_ht) and
 * PS2INCH(ND_lw + ND_rw). Pure: the write-back and json0, which has no xdot
 * render to read them from, both take their values here.
 * @see lib/common/output.c:296-309
 */
export function nodeLayoutAttrs(n: Node): NodeLayoutAttrs {
  const info = n.info;
  return {
    pos: nodePosRaw(n),
    height: gfmt5(info.ht / POINTS_PER_INCH),
    width: gfmt5((info.lw + info.rw) / POINTS_PER_INCH),
  };
}

/** XdotDraws field by the attribute it is stored in. */
export const DRAW_ATTRS: ReadonlyArray<readonly [name: string, field: keyof XdotDraws]> = [
  ['_draw_', 'draw'], ['_ldraw_', 'ldraw'], ['_hdraw_', 'hdraw'],
  ['_tdraw_', 'tdraw'], ['_hldraw_', 'hldraw'], ['_tldraw_', 'tldraw'],
];

/**
 * A node's or edge's non-empty draw strings. An empty buffer stores nothing, so
 * an object this render did not draw (outside the clip, invisible, or outside a
 * subgraph render) keeps what an earlier render or the input stored.
 * @see plugin/core/gvrender_core_dot.c:xdot_end_node, xdot_end_edge
 */
function addDraws(obj: Node | Edge, run: XdotRun | undefined, values: Map<string, string>): void {
  const draws = run?.drawsOf(obj);
  if (draws === undefined) return;
  for (const [name, field] of DRAW_ATTRS) if (draws[field]) values.set(name, draws[field]);
}

/**
 * The attributes a render stores on a node before agwrite runs: its position
 * and size, `xlp` once the exterior label was placed, `rects` for the shape
 * named exactly `record` (not `Mrecord`, not an html table), and the draw
 * strings. Where a gate fails the node keeps its own value: patchwork makes
 * every shape a box, so a record's old `rects` comes back out.
 * @see lib/common/output.c:attach_attrs_and_arrows
 */
export function storedNodeAttrs(n: Node, run: XdotRun | undefined): Map<string, string> {
  const { info } = n;
  const { pos, height, width } = nodeLayoutAttrs(n);
  const values = new Map([['pos', pos], ['height', height], ['width', width]]);
  const xlabel = info.xlabel as TextlabelT | undefined;
  if (xlabel?.set) values.set('xlp', lpStr(xlabel.pos));
  if ((info.shape as ShapeDesc | undefined)?.name === 'record') {
    const rects: string[] = [];
    appendRecordRects(n, info.shape_info as FieldT, rects);
    values.set('rects', rects.join(' '));
  }
  addDraws(n, run, values);
  return values;
}

/**
 * The attributes a render stores on an edge before agwrite runs: `pos` and the
 * label points of an edge that has a spline, and the draw strings. An `xlp`
 * needs a placed label; the other points only a label. An edge that was not
 * routed (patchwork routes none) keeps the values a previous run wrote.
 * @see lib/common/output.c:attach_attrs_and_arrows
 */
export function storedEdgeAttrs(e: Edge, run: XdotRun | undefined): Map<string, string> {
  const values = new Map<string, string>();
  const pos = edgeAttrsAttached(e) ? edgePosRaw(e) : null;
  if (pos !== null) {
    const { label, xlabel, head_label: head, tail_label: tail } = e.info;
    values.set('pos', pos);
    if (label) values.set('lp', lpStr(label.pos));
    if (xlabel?.set) values.set('xlp', lpStr(xlabel.pos));
    if (head) values.set('head_lp', lpStr(head.pos));
    if (tail) values.set('tail_lp', lpStr(tail.pos));
  }
  addDraws(e, run, values);
  return values;
}

/** Set an object's stored values. @see lib/cgraph/attr.c:agset, agset_, agset_text, agxset_text */
function attachObj(obj: Node | Edge, values: Map<string, string>): void {
  if (values.size === 0) return;
  const attrs = ownAttrs(obj);
  for (const [name, value] of values) attrs.set(name, value);
}

/** GD_clust(g)[1..GD_n_cluster(g)]. */
function clustersOf(g: Graph): Graph[] {
  return (g.info.clust ?? []).slice(0, g.info.n_cluster ?? 0).filter(Boolean);
}

/** The values a render stores on each graph, by attribute name. */
export type StoredGraphAttrs = ReadonlyMap<Graph, ReadonlyMap<string, string>>;

/** `bb`, and the label triple when the label has text. @see lib/common/output.c:rec_attach_bb */
function bbAttrs(g: Graph): Map<string, string> {
  const { ll, ur } = g.info.bb;
  const values = new Map([['bb', `${lpStr(ll)},${lpStr(ur)}`]]);
  const label = g.info.label as TextlabelT | undefined;
  if (label && label.text.length > 0) {
    values.set('lp', lpStr(label.pos));
    values.set('lwidth', gfmt2(label.dimen.x / POINTS_PER_INCH));
    values.set('lheight', gfmt2(label.dimen.y / POINTS_PER_INCH));
  }
  return values;
}

/**
 * What xdot_end_graph and xdot_end_cluster store: the render root's `_draw_`
 * from a non-empty buffer and its `xdotversion`; a cluster's `_draw_` from any
 * buffer, for the clusters this render ran for (clust_in_layer may skip some);
 * `_ldraw_` from any buffer wherever GD_label is, which is when the renderer
 * recorded one.
 * @see plugin/core/gvrender_core_dot.c:xdot_end_graph, xdot_end_cluster
 */
function addXdotGraphAttrs(top: Graph, run: XdotRun, out: Map<Graph, Map<string, string>>): void {
  const valuesOf = (g: Graph): Map<string, string> => {
    let values = out.get(g);
    if (values === undefined) out.set(g, (values = new Map()));
    return values;
  };
  const root = run.drawsOf(top);
  if (root?.draw) valuesOf(top).set('_draw_', root.draw);
  if (root?.ldraw !== undefined) valuesOf(top).set('_ldraw_', root.ldraw);
  valuesOf(top).set('xdotversion', run.version);
  for (const sg of run.clusters) {
    const d = run.drawsOf(sg);
    valuesOf(sg).set('_draw_', d?.draw ?? '');
    if (d?.ldraw !== undefined) valuesOf(sg).set('_ldraw_', d.ldraw);
  }
}

/**
 * The graph attributes a render of `top` stores before agwrite runs:
 * rec_attach_bb's on `top` and, through GD_clust, on every cluster the layout
 * made; then, for xdot (`run`), the draw strings. The writer lays them over the
 * graphs' own values and the write-back sets them.
 * @see lib/common/output.c:rec_attach_bb
 */
export function storedGraphAttrs(top: Graph, run: XdotRun | undefined): Map<Graph, Map<string, string>> {
  const out = new Map<Graph, Map<string, string>>();
  const walk = (g: Graph): void => {
    out.set(g, bbAttrs(g));
    clustersOf(g).forEach(walk);
  };
  walk(top);
  if (run !== undefined) addXdotGraphAttrs(top, run, out);
  return out;
}

/** Set what {@link storedGraphAttrs} computed, as `agxset` does. */
function attachGraphs(stored: StoredGraphAttrs): void {
  for (const [g, values] of stored) {
    for (const [name, value] of values) agxsetGraph(g, name, value);
  }
}

/**
 * Store a render's results in the attributes, where the next layout and render
 * read them: `attach_attrs`, then for the xdot writer (`run`) the draw strings
 * and `xdotversion`. `stored` is what the writer already computed for the graphs
 * (`DotWriterBase.stored`); a caller that wrote no text leaves it out.
 * @see lib/common/output.c:attach_attrs
 * @see plugin/core/gvrender_core_dot.c:xdot_end_graph
 */
export function attachAttrs(g: Graph, run?: XdotRun, stored: StoredGraphAttrs = storedGraphAttrs(g, run)): void {
  // Code review: the writer already computed these node and edge values and dropped them. Revisit if
  // the write-back shows up in a profile.
  for (const n of g.nodes.values()) attachObj(n, storedNodeAttrs(n, run));
  for (const e of g.edges) attachObj(e, storedEdgeAttrs(e, run));
  attachGraphs(stored);
}

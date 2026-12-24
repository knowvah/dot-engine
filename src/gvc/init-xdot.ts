// SPDX-License-Identifier: EPL-2.0

/**
 * The graph's own draw ops: `_background`, or else the `_draw_` an earlier xdot
 * render wrote, parsed when a layout starts. emit-xdot.ts replays them.
 *
 * @see lib/common/emit.c:69 init_xdot
 * @see lib/common/input.c:784
 */

import { agerr, agwarningf } from '../common/agerr.js';
import type { Graph } from '../model/graph.js';
import { agNameOf } from '../model/cgraph-ops.js';
import { parseXDot } from '../xdot/index.js';
import type { TextSpan } from '../common/emit-types.js';
import type { Box } from '../model/geom.js';
import type { Xdot, XdotOp } from '../xdot/types.js';

/** GD_drawing(g)->xdots: set per layout, read by the render after it. */
const xdotsByGraph = new WeakMap<Graph, Xdot>();

/** What xdotBB adds to an op. @see lib/common/render.h:exdot_op */
export interface XdotExtent {
  bb: Box;
  /** Only a text op has one. */
  span?: TextSpan;
}

/** The extents of the ops of `xdotsByGraph`, for a graph that xdotBB has measured. */
const extentsByGraph = new WeakMap<Graph, ReadonlyMap<XdotOp, XdotExtent>>();

/** @see lib/common/emit.c:69 init_xdot */
export function initXdot(g: Graph): void {
  xdotsByGraph.delete(g);
  extentsByGraph.delete(g);
  const p = g.attrs?.get('_background') || g.attrs?.get('_draw_');
  if (!p) return;
  const xd = parseXDot(p);
  if (xd === null) {
    agwarningf(`Could not parse "_background" attribute in graph ${agNameOf(g)}`);
    agerr('prev', `  "${p}"`);
    return;
  }
  xdotsByGraph.set(g, xd);
}

/** The draw ops of the last layout of `g`. */
export function graphXdots(g: Graph): Xdot | undefined {
  return xdotsByGraph.get(g);
}

/** @see lib/common/emit.c:xdotBB */
export function setXdotExtents(g: Graph, extents: ReadonlyMap<XdotOp, XdotExtent>): void {
  extentsByGraph.set(g, extents);
}

/** What xdotBB measured in the last layout of `g`, which only a nop engine asks for. */
export function xdotExtents(g: Graph): ReadonlyMap<XdotOp, XdotExtent> | undefined {
  return extentsByGraph.get(g);
}

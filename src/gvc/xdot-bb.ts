// SPDX-License-Identifier: EPL-2.0

/**
 * The boxes of a graph's own draw ops. Only the nop engines ask for them.
 *
 * @see lib/common/emit.c:xdotBB
 */

import { DEFAULT_FONTNAME, DEFAULT_FONTSIZE } from '../common/make-label.js';
import { fmax, fmin } from '../common/libm-fminmax.js';
import { layoutMeasurer } from '../common/nodeinit.js';
import { HTML_BF, HTML_IF, type TextSpan } from '../common/emit-types.js';
import type { Box, Point } from '../model/geom.js';
import type { Graph } from '../model/graph.js';
import type { XdotOp, XdotPoint, XdotText } from '../xdot/types.js';
import { graphXdots, setXdotExtents, type XdotExtent } from './init-xdot.js';

/** The flag bits of a text font. @see lib/common/textspan.h:GV_TEXTFONT_FLAGS_WIDTH */
const FONT_FLAGS_MASK = 0x7f;

const JUST = { left: 'l', center: 'n', right: 'r' } as const;

/** The font that the ops so far have set. */
interface Font {
  size: number;
  name: string;
  flags: number;
}

/**
 * An op may have no points ("P 0"). C reads the first one anyway, from an empty
 * allocation, which holds zeros.
 * @see lib/common/emit.c:ptsBB
 */
function ptsBB(pts: readonly XdotPoint[]): Box {
  const first = pts[0] ?? { x: 0, y: 0 };
  const bb = { ll: { x: first.x, y: first.y }, ur: { x: first.x, y: first.y } };
  for (const { x, y } of pts) {
    if (x < bb.ll.x) bb.ll.x = x;
    else if (x > bb.ur.x) bb.ur.x = x;
    if (y < bb.ll.y) bb.ll.y = y;
    else if (y > bb.ur.y) bb.ur.y = y;
  }
  return bb;
}

/** @see lib/common/emit.c:xdotBB (xd_text), textspan_size */
function textSpan(g: Graph, { text, align }: XdotText, font: Font): TextSpan {
  const size = layoutMeasurer(g)?.measure(text, font.name, font.size, {
    bold: (font.flags & HTML_BF) !== 0, italic: (font.flags & HTML_IF) !== 0,
  }) ?? { w: 0, h: 0 };
  return {
    str: text, fontName: font.name, fontSize: font.size, fontColor: null, fontFlags: font.flags,
    yoffset_layout: size.yoffsetLayout ?? font.size,
    yoffset_centerline: size.yoffsetCenterline ?? 0.05 * font.size,
    size: { x: size.w, y: size.h }, just: JUST[align],
  };
}

/** @see lib/common/emit.c:textBB */
function textBB({ x, y }: XdotText, span: TextSpan): Box {
  const { x: w, y: h } = span.size;
  const top = y + span.yoffset_layout;
  const left = { l: x, n: x - w / 2, r: x - w }[span.just];
  const right = { l: x + w, n: x + w / 2, r: x }[span.just];
  return { ll: { x: left, y: top - h }, ur: { x: right, y: top } };
}

/** The extent of a drawing op, or null for one that only changes the state. */
function opExtent(g: Graph, op: XdotOp, font: Font): XdotExtent | null {
  switch (op.kind) {
    case 'filled_ellipse':
    case 'unfilled_ellipse': {
      const { x, y, w, h } = op.ellipse;
      return { bb: { ll: { x: x - w, y: y - h }, ur: { x: x + w, y: y + h } } };
    }
    case 'filled_polygon':
    case 'unfilled_polygon':
      return { bb: ptsBB(op.polygon.pts) };
    case 'filled_bezier':
    case 'unfilled_bezier':
      return { bb: ptsBB(op.bezier.pts) };
    case 'polyline':
      return { bb: ptsBB(op.polyline.pts) };
    case 'text': {
      const span = textSpan(g, op.text, font);
      return { bb: textBB(op.text, span), span };
    }
    default:
      return null;
  }
}

/** @see lib/common/emit.c:expandBB */
function expandBB(bb: Box, p: Point): void {
  bb.ur.x = fmax(bb.ur.x, p.x);
  bb.ll.x = fmin(bb.ll.x, p.x);
  bb.ur.y = fmax(bb.ur.y, p.y);
  bb.ll.y = fmin(bb.ll.y, p.y);
}

/** What xdotBB starts from: the graph's box, unless it has no size. */
function startBox({ ll, ur }: Box): Box {
  if (ll.x !== ur.x || ll.y !== ur.y) return { ll: { ...ll }, ur: { ...ur } };
  const { MAX_VALUE } = Number;
  return { ll: { x: MAX_VALUE, y: MAX_VALUE }, ur: { x: -MAX_VALUE, y: -MAX_VALUE } };
}

/**
 * The graph's box, grown around its draw ops. Keeps each op's own box, and the
 * span of a text, for emitXdot.
 * @see lib/common/emit.c:xdotBB
 */
export function xdotBB(g: Graph): Box {
  const xd = graphXdots(g);
  if (xd === undefined) return g.info.bb;
  const bb = startBox(g.info.bb);
  const font: Font = { size: DEFAULT_FONTSIZE, name: DEFAULT_FONTNAME, flags: 0 };
  const extents = new Map<XdotOp, XdotExtent>();
  for (const op of xd.ops) {
    if (op.kind === 'font') Object.assign(font, op.font);
    if (op.kind === 'fontchar') font.flags = op.fontchar & FONT_FLAGS_MASK;
    const extent = opExtent(g, op, font);
    if (extent === null) continue;
    extents.set(op, extent);
    expandBB(bb, extent.bb.ll);
    expandBB(bb, extent.bb.ur);
  }
  setXdotExtents(g, extents);
  return bb;
}

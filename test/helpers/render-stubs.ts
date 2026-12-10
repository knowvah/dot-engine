// SPDX-License-Identifier: EPL-2.0
//
// Typed stand-ins for unit tests that drive render hooks by hand: a complete
// TextlabelT and a RendererPlugin whose required hooks are no-ops, so a test
// states only the fields it reads, without a partial-object cast.

import type { TextlabelT } from '../../src/common/types.js';
import type { RendererPlugin } from '../../src/gvc/context.js';

/** A plain-text label with `text`, unplaced and zero-sized. */
export function stubTextlabel(text: string): TextlabelT {
  return {
    text, fontname: 'Times-Roman', fontcolor: 'black', charset: 0, fontsize: 14,
    dimen: { x: 0, y: 0 }, space: { x: 0, y: 0 }, pos: { x: 0, y: 0 },
    u: { kind: 'txt', span: [], nspans: 0 }, valign: 'c'.charCodeAt(0), set: false, html: false,
  };
}

/** A renderer whose required hooks do nothing, plus the optional `hooks`. */
export function stubRenderer(hooks: Partial<RendererPlugin> = {}): RendererPlugin {
  const noop = (): void => {};
  return {
    type: 'stub', quality: 0,
    beginGraph: noop, endGraph: noop, beginNode: noop, endNode: noop,
    beginEdge: noop, endEdge: noop, textspan: noop, ellipse: noop,
    polygon: noop, bezier: noop, polyline: noop,
    ...hooks,
  };
}

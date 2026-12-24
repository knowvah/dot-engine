// SPDX-License-Identifier: EPL-2.0

/**
 * The xdot version a render writes: the graph's own `xdotversion`, if it is
 * above 1.0.
 *
 * @see plugin/core/gvrender_core_dot.c:xdot_begin_graph
 */

import type { Graph } from '../../model/graph.js';
import { agerrPartial } from '../../common/agerr.js';


const USHRT_MAX = 0xffff;
/** Older versions have no text flags (`t`). */
const FIRST_WITH_TEXT_FLAGS = 15;
/** Older versions fill with the first colour of a gradient. */
const FIRST_WITH_GRADIENTS = 14;
/** The text flags of 1.5, 1.6 and 1.7. @see plugin/core/gvrender_core_dot.c:flag_masks */
const FLAG_MASKS = [0x1f, 0x3f, 0x7f];

export interface XdotVersion {
  /** As the graph writes it, and as the output repeats it. */
  readonly text: string;
  /** The text flags the version knows, or null when it writes none. */
  readonly flagMask: number | null;
  readonly gradients: boolean;
}

/** Its digits read as one number, whatever is between them. @see versionStr2Version */
function versionNumber(text: string): number {
  let us = 0;
  for (const c of text) {
    if (c < '0' || c > '9') continue;
    const digit = Number(c);
    if (us > Math.trunc((USHRT_MAX - digit) / 10)) {
      agerrPartial('warning', `xdot version "${text}" too long`); // no line end, as in C
      break;
    }
    us = us * 10 + digit;
  }
  return us;
}

/** What a graph without a version of its own gets. @see plugin/core/gvrender_core_dot.c:XDOTVERSION */
export const LATEST_XDOT: XdotVersion = { text: '1.7', flagMask: 0x7f, gradients: true };

export function xdotVersionOf(g: Graph): XdotVersion {
  const text = g.attrs.get('xdotversion') ?? g.root.attrs.get('xdotversion') ?? '';
  const version = versionNumber(text);
  if (version <= 10) return LATEST_XDOT;
  return {
    text,
    flagMask: FLAG_MASKS[version - FIRST_WITH_TEXT_FLAGS] ?? null,
    gradients: version >= FIRST_WITH_GRADIENTS,
  };
}

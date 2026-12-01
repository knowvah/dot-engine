// SPDX-License-Identifier: EPL-2.0
// Shared helper for tests that pin getDrawOps to native xdot draw strings.

import { parseXDot } from '../../src/xdot/index.js';
import type { XdotOp } from '../../src/xdot/index.js';

/**
 * The ops of each native draw string (a `_draw_`-family attribute value
 * copied from native `-Txdot` output), concatenated in the order given.
 * Throws when a string does not parse, so a bad fixture string cannot pass
 * as an empty expectation.
 */
export function nativeOps(...draws: string[]): XdotOp[] {
  const out: XdotOp[] = [];
  for (const d of draws) {
    const parsed = parseXDot(d);
    if (parsed === null) throw new Error(`native draw string did not parse: ${d}`);
    out.push(...parsed.ops);
  }
  return out;
}

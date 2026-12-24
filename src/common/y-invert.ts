// SPDX-License-Identifier: EPL-2.0

/**
 * The C global `Y_invert` (`dot -y`): the positions written to dot, xdot, json
 * and plain output count y from the top. The SVG and image map formats do so
 * anyway, and do not change.
 *
 * A render sets it for as long as it writes, so no later one sees it.
 *
 * @see lib/common/globals.h:Y_invert
 * @see lib/common/input.c:dotneato_args_initialize (`-y`)
 */

import type { Box } from '../model/geom.js';

/** The sum of the drawing's lowest and highest y, or null without `-y`. */
const state: { yOff: number | null } = { yOff: null };

/** Runs `fn`, which writes y upside down within `bb`. @see lib/common/output.c:setYInvert */
export function withYInvert<T>(bb: Box, fn: () => T): T {
  const before = state.yOff;
  state.yOff = bb.ur.y + bb.ll.y;
  try {
    return fn();
  } finally {
    state.yOff = before;
  }
}

/** The y to write for `y`. @see lib/common/output.c:yDir */
export function yDir(y: number): number {
  return state.yOff === null ? y : state.yOff - y;
}

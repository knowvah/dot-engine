// SPDX-License-Identifier: EPL-2.0
/**
 * C's `late_int`, in a file without layout imports so that style and render
 * code can read an int attribute without loading `nodeinit.ts`.
 */

import { INT_MAX } from './arith.js';

/**
 * An int attribute: `defaultValue` when it is missing, empty, holds no number
 * or is above INT_MAX, and never below `minimum`. The three failure exits
 * return the default without the clamp. A value below LONG_MIN saturates in
 * C's strtol, which the clamp makes `minimum` here too.
 * @see lib/common/utils.c:late_int
 */
export function lateInt(
  s: string | undefined,
  defaultValue: number,
  minimum: number,
): number {
  if (s === undefined || s === '') return defaultValue;
  const rv = parseInt(s, 10);
  if (Number.isNaN(rv) || rv > INT_MAX) return defaultValue;
  return rv < minimum ? minimum : rv;
}

// SPDX-License-Identifier: EPL-2.0
/**
 * C's `sscanf` reads of several doubles, each as strtod reads it: joined by a
 * literal `,` (which, unlike `%lf`, skips no whitespace before it), or by
 * nothing.
 *
 * As in C, `inf`, `nan` and an overflowing number are values, not failures: a
 * caller that cannot take them has to say so itself.
 */

import { scanStrtod } from '../xdot/strtod.js';

/**
 * sscanf's `%lf` conversions joined by the literal `,`, from the start of `s`:
 * the values read, in order, and the offset after the last one. A conversion
 * that fails ends the scan, as sscanf returns at the first mismatch.
 * @see lib/common/emit.c:init_job_viewport (the three sscanf formats)
 */
export function scanCommaDoubles(s: string, max: number): { vals: number[]; pos: number } {
  const vals: number[] = [];
  let pos = 0;
  while (vals.length < max) {
    if (vals.length > 0) {
      if (s[pos] !== ',') break;
      pos++;
    }
    const r = scanStrtod(s, pos);
    if (r === null) break;
    vals.push(r.val);
    pos = r.pos;
  }
  return { vals, pos };
}

/**
 * sscanf's `"%lf%lf..."`: up to `max` doubles from the start of `s`, each after
 * any white space. A conversion that fails ends the scan.
 * @see lib/common/colxlate.c:colorxlate (the hsv sscanf)
 */
export function scanDoubles(s: string, max: number): number[] {
  const vals: number[] = [];
  let pos = 0;
  while (vals.length < max) {
    const r = scanStrtod(s, pos);
    if (r === null) break;
    vals.push(r.val);
    pos = r.pos;
  }
  return vals;
}

/**
 * libc's `atof(s)`: the number at the start of `s`, 0 when there is none.
 * @see lib/neatogen/stuff.c:scan_graph_mode (the Damping and defaultdist reads)
 */
export function atof(s: string): number {
  return scanStrtod(s, 0)?.val ?? 0;
}

/**
 * The attribute value `p` as `sscanf(p, "%lf")` reads it; `dflt` when the
 * attribute is missing or holds no number.
 * @see lib/common/input.c:getdouble
 */
export function getDouble(p: string | undefined, dflt: number): number {
  return (p === undefined ? null : scanStrtod(p, 0))?.val ?? dflt;
}

/**
 * A double attribute: `dflt` when it is missing, empty or holds no number, and
 * never below `minimum`. A NaN passes the bound, as C's `rv < minimum` is false.
 * @see lib/common/utils.c:late_double
 */
export function lateDouble(p: string | undefined, dflt: number, minimum: number): number {
  const r = p === undefined ? null : scanStrtod(p, 0);
  if (r === null) return dflt;
  return r.val < minimum ? minimum : r.val;
}

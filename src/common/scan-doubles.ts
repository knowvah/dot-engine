// SPDX-License-Identifier: EPL-2.0
/**
 * C's `sscanf(s, "%lf,%lf…")`: doubles as strtod reads them, joined by a
 * literal `,` (which, unlike `%lf`, skips no whitespace before it).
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

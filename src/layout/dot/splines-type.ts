// SPDX-License-Identifier: EPL-2.0
/**
 * The `splines` attribute value → edge type, with C's warning for an unknown
 * value. Split from splines.ts (file-size limit, #318 review).
 * @see lib/common/utils.c:edgeType
 */
import { agwarningf } from '../../common/agerr.js';
import {
  EDGETYPE_COMPOUND, EDGETYPE_CURVED, EDGETYPE_LINE, EDGETYPE_NONE, EDGETYPE_ORTHO,
  EDGETYPE_PLINE, EDGETYPE_SPLINE,
} from './splines.js';

/**
 * Named string → edge type, for the `splines` attribute. A `Map`, so only
 * C's names match: a plain object would also find inherited keys
 * (`constructor`, `__proto__`) and skip the warning.
 * @see lib/common/utils.c:edgeType
 */
const SPLINES_TYPE_MAP: ReadonlyMap<string, number> = new Map([
  ['curved', EDGETYPE_CURVED], ['compound', EDGETYPE_COMPOUND], ['false', EDGETYPE_LINE],
  ['line', EDGETYPE_LINE], ['none', EDGETYPE_NONE], ['no', EDGETYPE_LINE], ['ortho', EDGETYPE_ORTHO],
  ['polyline', EDGETYPE_PLINE], ['spline', EDGETYPE_SPLINE], ['true', EDGETYPE_SPLINE],
  ['yes', EDGETYPE_SPLINE],
]);

/**
 * Map a `splines` attribute value to an edge type. `0`/`false`/`line`/`no` →
 * LINE; a leading digit 1-9 / `true`/`yes`/`spline` → SPLINE; named values per
 * the map; anything else warns (C's text) and gives defaultValue.
 * @see lib/common/utils.c:edgeType
 */
export function edgeTypeFromString(s: string, defaultValue: number): number {
  if (s === '') return defaultValue;
  if (s[0] === '0') return EDGETYPE_LINE;
  if (s[0] >= '1' && s[0] <= '9') return EDGETYPE_SPLINE;
  const mapped = SPLINES_TYPE_MAP.get(s.toLowerCase());
  if (mapped !== undefined) return mapped;
  agwarningf(`Unknown "splines" value: "${s}" - ignored`);
  return defaultValue;
}

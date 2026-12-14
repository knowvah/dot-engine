// SPDX-License-Identifier: EPL-2.0

/**
 * Node/edge separation factors — expand_t, parseFactor, sepFactor,
 * esepFactor from neatogen's adjust.c.
 *
 * @see lib/neatogen/adjust.c (15.0.0)
 * @see lib/neatogen/adjust.h (15.0.0)
 */

import { fmax, fmin } from '../../common/libm-fminmax.js';
import { scanCommaDoubles } from '../../common/scan-doubles.js';
import type { Graph } from '../../model/graph.js';
import { aggetGraph } from '../fdp/fdp-model.js';

/** @see lib/neatogen/adjust.h:expand_t */
export interface ExpandT {
  x: number;
  y: number;
  /** Margins are absolute additions (points) rather than scale factors. */
  doAdd: boolean;
}

/** Default esep/sep ratio. @see lib/neatogen/adjust.c:SEPFACT */
export const SEPFACT = 0.8;
/** Default margin in points. @see lib/neatogen/adjust.h:DFLT_MARGIN */
export const DFLT_MARGIN = 4;

/**
 * Convert a "sep" attribute string into an ExpandT.
 * "+x,y" becomes {x, y, doAdd:true}; "x,y" becomes
 * {1 + x/sepfact, 1 + y/sepfact, doAdd:false}.
 * Returns null on parse failure (C returns 0).
 *
 * @see lib/neatogen/adjust.c:parseFactor
 */
export function parseFactor(
  s: string,
  sepfact: number,
  dflt: number,
): ExpandT | null {
  let str = s.trimStart();
  let doAdd = false;
  if (str.startsWith('+')) {
    str = str.slice(1);
    doAdd = true;
  }
  // C tests sscanf's result for zero, so EOF (an empty rest) also passes there, with
  // x and y uninitialised; the port takes the failure path. docs/known-divergences.md
  const [x, y = x] = scanCommaDoubles(str, 2).vals;
  if (x === undefined) return null;
  if (doAdd) return parseAddFactor(x, y, sepfact, dflt);
  return { x: 1.0 + x / sepfact, y: 1.0 + y / sepfact, doAdd: false };
}

/** The doAdd clamping branches of parseFactor. @see adjust.c:1021-1036 */
function parseAddFactor(
  x: number,
  y: number,
  sepfact: number,
  dflt: number,
): ExpandT {
  if (sepfact > 1) {
    return { x: fmin(dflt, x / sepfact), y: fmin(dflt, y / sepfact), doAdd: true };
  }
  if (sepfact < 1) {
    return { x: fmax(dflt, x / sepfact), y: fmax(dflt, y / sepfact), doAdd: true };
  }
  return { x, y, doAdd: true };
}

/**
 * Node separation for overlap adjustment: "sep" attr, then "esep"
 * scaled by 1/SEPFACT, then +4pt.
 * @see lib/neatogen/adjust.c:sepFactor
 */
export function sepFactor(g: Graph): ExpandT {
  const sep = aggetGraph(g, 'sep');
  if (sep !== undefined) {
    const pm = parseFactor(sep, 1.0, 0);
    if (pm !== null) return pm;
  }
  const esep = aggetGraph(g, 'esep');
  if (esep !== undefined) {
    const pm = parseFactor(esep, SEPFACT, DFLT_MARGIN);
    if (pm !== null) return pm;
  }
  return { x: DFLT_MARGIN, y: DFLT_MARGIN, doAdd: true };
}

/**
 * Edge separation for spline routing: smaller than sepFactor so the
 * spline code does not see overlaps the adjust pass left tight.
 * @see lib/neatogen/adjust.c:esepFactor
 */
export function esepFactor(g: Graph): ExpandT {
  const esep = aggetGraph(g, 'esep');
  if (esep !== undefined) {
    const pm = parseFactor(esep, 1.0, 0);
    if (pm !== null) return pm;
  }
  const sep = aggetGraph(g, 'sep');
  if (sep !== undefined) {
    const pm = parseFactor(sep, 1.0 / SEPFACT, SEPFACT * DFLT_MARGIN);
    if (pm !== null) return pm;
  }
  return { x: SEPFACT * DFLT_MARGIN, y: SEPFACT * DFLT_MARGIN, doAdd: true };
}

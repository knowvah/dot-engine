// SPDX-License-Identifier: EPL-2.0
/**
 * neatosplines.c's messages about routing: spline_edges_'s warning when the node
 * obstacles overlap and routing falls back to straight line edges (#318, #245),
 * and makeSpline's error.
 */
import { agerrorf, agwarningf } from '../../common/agerr.js';
import { agNamesOf } from '../../model/cgraph-ops.js';
import type { Edge } from '../../model/edge.js';
import { printfFixed } from '../../util/printf-round.js';
import type { ExpandT } from './sep-factor.js';

/**
 * The ortho text names no margin; the others print `pmargin` with `%.02f`.
 * @see lib/neatogen/neatosplines.c:spline_edges_
 */
export function warnIllegal(pmargin: ExpandT, ortho: boolean): void {
  if (ortho) {
    agwarningf('the bounding boxes of some nodes touch - falling back to straight line edges');
  } else {
    const x = printfFixed(pmargin.x, 2);
    const y = printfFixed(pmargin.y, 2);
    agwarningf(`some nodes with margin (${x},${y}) touch - falling back to straight line edges`);
  }
}

/** No route joins the ends of `e`. @see lib/neatogen/neatosplines.c:makeSpline */
export function errorNoSpline(e: Edge): void {
  const [tail, head] = agNamesOf(e.tail, e.head);
  agerrorf(`makeSpline: failed to make spline edge (${tail},${head})`);
}

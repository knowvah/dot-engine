// SPDX-License-Identifier: EPL-2.0
/**
 * spline_edges_'s warning when the node obstacles overlap and routing falls
 * back to straight line edges (#318, #245).
 */
import { agwarningf } from '../../common/agerr.js';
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

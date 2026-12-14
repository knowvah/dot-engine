// SPDX-License-Identifier: EPL-2.0
/**
 * ns.c's error reports for `init_rank` and `update`, split from ns.ts
 * (file-size limit, #318 review). C's text; control flow stays with the
 * callers.
 * @see lib/common/ns.c
 */
import type { Graph } from '../../model/graph.js';
import { agerr, agerrorf } from '../../common/agerr.js';
import { dotNodeName } from './fastgr.js';

/**
 * C's `trouble in init_rank` and one AGPREV line per node left with a
 * non-zero priority, in `GD_nlist` order. Control flow is unchanged.
 * @see lib/common/ns.c:init_rank
 */
export function reportInitRankTrouble(g: Graph): void {
  agerrorf('trouble in init_rank');
  for (let v = g.info.nlist; v; v = v.info.next) {
    const p = v.info.priority ?? 0;
    if (p !== 0) agerr('prev', `\t${dotNodeName(v)} ${p}`);
  }
}

/**
 * `update`'s error when the two `treeupdate` walks meet different LCAs; C's
 * `update` then returns 2.
 * @see lib/common/ns.c:update
 */
export function reportMismatchedLca(): number {
  agerrorf('update: mismatched lca in treeupdates');
  return 2;
}

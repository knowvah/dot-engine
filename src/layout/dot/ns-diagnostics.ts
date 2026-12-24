// SPDX-License-Identifier: EPL-2.0
/**
 * ns.c's error reports for `init_rank` and `update`, split from ns.ts
 * (file-size limit, #318 review). C's text; control flow stays with the
 * callers.
 * @see lib/common/ns.c
 */
import type { Graph } from '../../model/graph.js';
import { agerr, agerrLineOn, agerrorf } from '../../common/agerr.js';
import { RenderError } from '../../errors.js';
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

/** 2^64 and `sizeof(int)`, for the size C prints. */
const SIZE_T_RANGE = 1n << 64n;
const SIZEOF_INT = 4;

/**
 * `gv_calloc`'s failure for TB_balance's table of ranks. A rank range past
 * INT_MAX wraps to a negative `Maxrank`, and `(size_t)Maxrank + 1` is then a
 * size near 2^64. C prints this line, without `Error: `, and exits.
 * @see lib/util/alloc.h:gv_calloc
 * @see lib/common/ns.c:TB_balance
 */
export function rankTableOverflow(maxrank: number): RenderError {
  const count = SIZE_T_RANGE + BigInt(maxrank + 1);
  agerrLineOn('error', `integer overflow when trying to allocate ${count} * ${SIZEOF_INT} bytes`);
  return new RenderError(
    'The ranks of this graph span more than the 32-bit integer limit; lower the minlen attribute values.',
    'RENDER_ERROR',
  );
}

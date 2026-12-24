// SPDX-License-Identifier: EPL-2.0
/**
 * ns.c's `init_rank`: the topological BFS that seeds ranks, and its
 * `trouble in init_rank` report. Split from ns.ts (file-size limit, #318
 * review).
 * @see lib/common/ns.c:init_rank
 */
import type { Node } from '../../model/node.js';
import type { NsCtx } from './ns-core.js';
import { reportInitRankTrouble } from './ns-diagnostics.js';

/** The in-edge half of init_rank's loop body. @see lib/common/ns.c:init_rank */
export function initRankIn(v: Node): void {
  v.info.rank = 0;
  const inp = v.info.in;
  if (!inp) return;
  for (let i = 0; i < inp.size; i++) {
    const e = inp.list[i];
    const r = ((e.tail.info.rank ?? 0) + (e.info.minlen ?? 1)) | 0;
    if (r > (v.info.rank ?? 0)) v.info.rank = r;
  }
}

/** The out-edge half of init_rank's loop body. @see lib/common/ns.c:init_rank */
export function initRankOut(v: Node, q: Node[]): void {
  const out = v.info.out;
  if (!out) return;
  for (let i = 0; i < out.size; i++) {
    const e = out.list[i];
    const hp = (e.head.info.priority ?? 0) - 1;
    e.head.info.priority = hp;
    if (hp <= 0) q.push(e.head);
  }
}

/** @see lib/common/ns.c:init_rank */
export function initRank(ctx: NsCtx): void {
  const q: Node[] = [];
  for (let n = ctx.g.info.nlist; n; n = n.info.next) {
    if ((n.info.priority ?? 0) === 0) q.push(n);
  }
  let ctr = 0;
  while (q.length > 0) { const v = q.shift()!; ctr++; initRankIn(v); initRankOut(v, q); }
  if (ctr !== ctx.nNodes) reportInitRankTrouble(ctx.g);
}

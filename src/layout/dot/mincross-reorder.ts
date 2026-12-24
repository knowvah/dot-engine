// SPDX-License-Identifier: EPL-2.0

/**
 * The median sort of mincross: `reorder` and its helpers.
 *
 * Ported with two upstream speed changes that the maintainer ruled on #375
 * count as implemented: stop at the first pass that exchanges nothing
 * (graphviz!5213), and work out the result of the remaining `reverse` passes
 * instead of running them (knowvah/graphviz!3). Neither changes a layout.
 *
 * The C is the fork's `ef7eb456d:lib/dotgen/mincross.c`. Of the functions named
 * in the `@see` tags below, graphviz 16.1.3 has only `reorder`, with all of this
 * in one loop. One line differs from the fork on purpose: what marks a rank
 * invalid (see `reorderChain`).
 *
 * @see lib/dotgen/mincross.c
 */

import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { RankEntry } from '../../model/rankEntry.js';
import { rankGet, type ChainScratch, type MincrossContext } from './mincross-utils.js';
import { exchange, isClusterSkeletonVnode, left2right } from './mincross-cross.js';

type ReorderResult = { rp: number; muststay: boolean };

/**
 * The C inlines this: the `while` that skips nodes without a median value.
 * @see lib/dotgen/mincross.c:reorder_bubble
 */
export function reorderFindLp(vlist: Node[], lp: number, ep: number): number {
  // Advance past nodes that cannot be compared, i.e. while (mval ?? -1) < 0.
  // Perf: read node.info.mval once per step.
  while (lp < ep) {
    const mv = vlist[lp]!.info.mval;
    if (mv !== undefined && mv >= 0) break;
    lp++;
  }
  return lp;
}

/**
 * Reused output for findComparable, so that a comparison allocates nothing. Its
 * two callers, reorderInner and reorderChains, read `rp` and `muststay` before
 * the next call, so a shared scratch object is safe.
 * @see lib/dotgen/mincross.c:find_comparable (C returns `rp` and sets `*muststay`)
 */
const REORDER_RP: ReorderResult = { rp: 0, muststay: false };

/**
 * Find the node `reorder` compares with `vlist[lp]`, which has a median value.
 * `rp` is `ep` if there is none; `muststay` is set if `vlist[lp]` must stay
 * left of the returned node.
 * @see lib/dotgen/mincross.c:find_comparable
 */
// Code review: findComparable returns the shared REORDER_RP object, valid only
// until the next call. Revisit if a caller ever holds two results.
export function findComparable(g: Graph, vlist: Node[], lp: number, ep: number): ReorderResult {
  const lpNode = vlist[lp]!; // loop-invariant across the rp scan — hoisted
  let sawclust = false;
  for (let rp = lp + 1; rp < ep; rp++) {
    const w = vlist[rp]!;
    const wInfo = w.info;
    if (sawclust && wInfo.clust) continue;
    if (left2right(g, lpNode, w) !== 0) { REORDER_RP.rp = rp; REORDER_RP.muststay = true; return REORDER_RP; }
    const wm = wInfo.mval;
    if (wm !== undefined && wm >= 0) { REORDER_RP.rp = rp; REORDER_RP.muststay = false; return REORDER_RP; }
    if (wInfo.clust) sawclust = true;
  }
  REORDER_RP.rp = ep; REORDER_RP.muststay = false;
  return REORDER_RP;
}

/**
 * One pass of the bubble sort; returns whether it exchanged anything.
 * @see lib/dotgen/mincross.c:reorder_bubble
 */
export function reorderInner(
  ctx: MincrossContext,
  g: Graph,
  vlist: Node[],
  win: { start: number; ep: number },
  reverse: boolean,
): boolean {
  let changed = false;
  const ep = win.ep;
  let lp = win.start;
  while (lp < ep) {
    lp = reorderFindLp(vlist, lp, ep);
    if (lp >= ep) break;
    const res = findComparable(g, vlist, lp, ep);
    const rp = res.rp; // capture before any later call mutates the shared scratch
    if (rp >= ep) break;
    if (!res.muststay) {
      // Perf: read each node and its mval once. Both have a median: lp from
      // reorderFindLp, rp from findComparable, which found no `muststay`.
      const lpNode = vlist[lp]!;
      const rpNode = vlist[rp]!;
      const p1 = lpNode.info.mval!;
      const p2 = rpNode.info.mval!;
      // chainPass must exchange on the same condition
      if (p1 > p2 || (p1 >= p2 && reverse)) { exchange(ctx, lpNode, rpNode); changed = true; }
    }
    lp = rp;
  }
  return changed;
}

/**
 * Absolute window [start, start+n) for a rank — faithful to C reading the
 * already-offset GD_rank(g)[r].v window pointer. @see lib/dotgen/mincross.c:reorder
 */
function reorderWindow(re: RankEntry): { start: number; n: number } {
  return { start: re.vStart ?? 0, n: re.n };
}

/**
 * Mark rank `r` and the rank above it as needing their crossings recounted.
 * @see lib/dotgen/mincross.c:invalidate_rank
 */
export function invalidateRank(ctx: MincrossContext, r: number): void {
  const rootRank = ctx.root.info.rank!;
  rootRank[r].valid = false;
  if (r > 0) rootRank[r - 1].valid = false;
}

/**
 * C's `ND_mval(v) >= 0`. That an unset median counts as -1 is the port's
 * convention (the C zeroes the field). `medians` sets the median of every node
 * of a rank before `mincrossStep` reorders it, so a layout never gets here with
 * an unset one.
 * @see lib/common/types.h:ND_mval
 */
function hasMedian(v: Node): boolean {
  return (v.info.mval ?? -1) >= 0;
}

/**
 * Do `reorder`'s passes over rank `r` always compare the same positions?
 *
 * Nodes without a median value never move. With `ReMincross`, `left2right` is
 * true exactly for nodes in different clusters, so nodes are only exchanged
 * within a cluster and each position keeps its cluster. Otherwise `left2right`
 * must be false for every pair and no `sawclust` skip may happen, because nodes
 * of different clusters can then trade places.
 * @see lib/dotgen/mincross.c:reorder_is_positional
 */
export function reorderIsPositional(ctx: MincrossContext, g: Graph, r: number): boolean {
  const rk = g.info.rank![r];
  if (rk.flat) return false;
  // Code review: this reads ctx.reMincross while left2right reads the
  // module-level reMincross; mincross.ts sets both together. Revisit if either
  // flag is ever set on its own, or left2right is changed to read ctx.
  if (ctx.reMincross) return true;
  let clust: Graph | undefined;
  for (let i = 0; i < rk.n; i++) {
    const v = rankGet(rk, i);
    if (!v.info.clust) continue;
    if (!hasMedian(v)) return false;
    if (isClusterSkeletonVnode(v)) continue;
    if (clust && clust !== v.info.clust) return false;
    clust = v.info.clust;
  }
  return true;
}

/**
 * Make room for a rank of `n` nodes. The scratch space lives on the context and
 * goes with it, so the C's `chain_scratch_free` has no port.
 * @see lib/dotgen/mincross.c:chain_scratch_reserve
 */
export function chainScratchReserve(ctx: MincrossContext, n: number): ChainScratch {
  const s = ctx.chainScratch;
  if (s && n <= s.capacity) return s;
  return ctx.chainScratch = {
    capacity: n,
    slots: new Int32Array(n),
    nodes: new Array<Node>(n),
    mvals: new Float64Array(n),
    orders: new Int32Array(n),
    exchanged: false,
  };
}

/**
 * Do one of `reorder`'s passes over the chain of the first `m` nodes of `s`.
 * Returns true if the chain was already sorted by median value, and sets
 * `s.exchanged` if the pass exchanged a pair.
 * @see lib/dotgen/mincross.c:chain_pass
 */
export function chainPass(s: ChainScratch, m: number, reverse: boolean): boolean {
  const { nodes, mvals } = s;
  let sorted = true;
  for (let i = 1; i < m; i++) {
    const p1 = mvals[i - 1]!;
    const p2 = mvals[i]!;
    // reorderInner must exchange on the same condition
    if (p1 > p2 || (p1 >= p2 && reverse)) {
      const n1 = nodes[i - 1]!;
      nodes[i - 1] = nodes[i]!;
      nodes[i] = n1;
      mvals[i - 1] = p2;
      mvals[i] = p1;
      s.exchanged = true;
      if (p1 > p2) sorted = false;
    }
  }
  return sorted;
}

/**
 * Write the sorted chain back to rank `r`, each run of equal medians rotated by
 * `turns` places: what `turns` more `reverse` passes would do to it.
 * @see lib/dotgen/mincross.c:reorder_chain (its last loop)
 */
function writeChain(ctx: MincrossContext, r: number, m: number, turns: number): void {
  const { nodes, mvals, orders } = ctx.chainScratch!;
  const rootV = ctx.root.info.rank![r].v;
  for (let start = 0, end: number; start < m; start = end) {
    for (end = start + 1; end < m; end++) {
      if (mvals[end] !== mvals[start]) break;
    }
    const len = end - start;
    const shift = turns % len;
    for (let i = 0; i < len; i++) {
      const v = nodes[start + (i + shift) % len]!;
      const order = orders[start + i]!;
      v.info.order = order;
      rootV[order] = v;
    }
  }
}

/**
 * Put the chain at positions `slots[0..m)` of rank `r` in the order that
 * `reorder`'s passes, one per node of the rank, leave it.
 *
 * Once the chain is sorted, a pass without `reverse` changes nothing. A pass
 * with `reverse` moves the first node of each run of equal values to the end of
 * its run, so the remaining passes just rotate each run.
 *
 * Returns true if any pass exchanged a pair. This is a deliberate deviation:
 * the C returns whether a node ended somewhere else. With `reverse`, the
 * rotation can bring every run back to its start (two tied nodes alone on a
 * rank); `reorder_bubble` then marks the rank invalid, and #375 requires the
 * `valid` flags to equal those of the bubble sort.
 * @see lib/dotgen/mincross.c:reorder_chain
 */
export function reorderChain(ctx: MincrossContext, g: Graph, r: number, m: number, reverse: boolean): boolean {
  if (m < 2) return false;
  // Code review: reorderChain and writeChain rely on reorderChains having
  // called chainScratchReserve. Revisit if reorderChain gets another caller.
  const s = ctx.chainScratch!;
  const rk = g.info.rank![r];
  for (let i = 0; i < m; i++) {
    const v = rk.v[s.slots[i]!]!;
    s.nodes[i] = v;
    // Code review: every slot must hold a node with a defined mval and order;
    // undefined would be stored as NaN or 0. Revisit if chain membership in
    // reorderChains changes.
    s.mvals[i] = v.info.mval!;
    s.orders[i] = v.info.order!;
  }
  s.exchanged = false;

  // a chain is sorted after at most `m - 1` passes, so this cannot underflow
  let passesLeft = rk.n - 1;
  while (!chainPass(s, m, reverse)) passesLeft--;

  writeChain(ctx, r, m, reverse ? passesLeft : 0);
  return s.exchanged;
}

/**
 * `reorder` for a rank where `reorderIsPositional` holds.
 *
 * Each pass compares the same pairs of positions, so the positions form chains
 * that are sorted independently. Walking the rank once finds them.
 * @see lib/dotgen/mincross.c:reorder_chains
 */
export function reorderChains(ctx: MincrossContext, g: Graph, r: number, reverse: boolean): void {
  const rk = g.info.rank![r];
  const { start, n } = reorderWindow(rk);
  const ep = start + n;
  const { slots } = chainScratchReserve(ctx, n);
  let m = 0;
  let changed = false;
  for (let lp = start; lp < ep;) {
    lp = reorderFindLp(rk.v, lp, ep);
    if (lp >= ep) break;
    const { rp, muststay } = findComparable(g, rk.v, lp, ep);
    if (rp >= ep) break;
    if (muststay) {
      if (reorderChain(ctx, g, r, m, reverse)) changed = true;
      m = 0;
    } else {
      if (m === 0) slots[m++] = lp;
      slots[m++] = rp;
    }
    lp = rp;
  }
  if (reorderChain(ctx, g, r, m, reverse)) changed = true;
  if (changed) invalidateRank(ctx, r);
}

/**
 * Order rank `r` by median value with bubble sort passes.
 *
 * A node is compared with the next node that has a median value, unless
 * `left2right` keeps them in order; nodes without one stay where they are.
 * `reverse` also exchanges equal values. The C's pass is `reorderInner`.
 * @see lib/dotgen/mincross.c:reorder_bubble
 */
export function reorderBubble(ctx: MincrossContext, g: Graph, r: number, reverse: boolean, hasfixed: boolean): void {
  const rk = g.info.rank![r];
  const { start, n } = reorderWindow(rk);
  let ep = start + n;
  let changed = false;
  for (let nelt = n - 1; nelt >= 0; nelt--) {
    // a pass that exchanges nothing leaves the rank as it was, so every
    // later pass would exchange nothing too
    if (!reorderInner(ctx, g, rk.v, { start, ep }, reverse)) break;
    changed = true;
    if (!hasfixed && !reverse) ep--;
  }
  if (changed) invalidateRank(ctx, r);
}

/**
 * Order rank `r` by median value, as `reorderBubble` does.
 * @see lib/dotgen/mincross.c:reorder
 */
export function reorder(ctx: MincrossContext, g: Graph, r: number, reverse: boolean, hasfixed: boolean): void {
  if (!ctx.root.info.rank || !g.info.rank) return;
  if (reorderIsPositional(ctx, g, r)) {
    reorderChains(ctx, g, r, reverse);
  } else {
    reorderBubble(ctx, g, r, reverse, hasfixed);
  }
}

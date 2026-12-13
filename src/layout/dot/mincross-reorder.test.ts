// SPDX-License-Identifier: EPL-2.0

/**
 * One test per branch of the functions of mincross-reorder.ts that the two
 * speed changes added (issue #375). The equivalence with the old sort is in
 * mincross-reorder-equiv.test.ts.
 *
 * @see lib/dotgen/mincross.c:reorder
 */

import { describe, it, expect, afterEach } from 'vitest';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import type { RankEntry } from '../../model/rankEntry.js';
import { VIRTUAL } from './fastgr.js';
import { CLUSTER } from './rank.js';
import { setReMincross } from './mincross-cross.js';
import { matrixSet, newMatrix, type MincrossContext } from './mincross-utils.js';
import {
  chainPass, chainScratchReserve, invalidateRank, reorder, reorderBubble,
  reorderChain, reorderChains, reorderIsPositional,
} from './mincross-reorder.js';

function rankEntry(v: Node[]): RankEntry {
  return {
    n: v.length, v, an: v.length, av: v, ht1: 0, ht2: 0, pht1: 0, pht2: 0,
    candidate: false, valid: true, cache_nc: 0,
  };
}

interface Fixture { ctx: MincrossContext; g: Graph; nodes: Node[]; ranks: RankEntry[] }

/** A root graph whose rank 1 holds one node per median, between two others. */
function makeRank(mvals: (number | undefined)[]): Fixture {
  const g = new Graph('g', 'directed');
  const nodes = mvals.map((mval, i) => {
    const n = new Node(i, `n${i}`, g);
    n.info.rank = 1; n.info.order = i; n.info.mval = mval;
    return n;
  });
  const ranks = [rankEntry([]), rankEntry([...nodes]), rankEntry([])];
  g.info.rank = ranks;
  const ctx: MincrossContext = {
    root: g, globalMinRank: 0, globalMaxRank: 2, teList: [], tiList: [],
    reMincross: false, minQuit: 8, maxIter: 24,
  };
  return { ctx, g, nodes, ranks };
}

/** C has one ReMincross; the port's twins must agree (decision AD-4). */
function setRemincrossTwins(f: Fixture): void {
  f.ctx.reMincross = true;
  setReMincross(true);
}

const CLUSTER_A = new Graph('clusterA', 'directed');
const CLUSTER_B = new Graph('clusterB', 'directed');

/** Give the rank a flat matrix with one cell: node `i` stays left of `j`. */
function addFlat(f: Fixture, i: number, j: number): void {
  const n = f.nodes.length;
  f.nodes.forEach((v, low) => { v.info.low = low; });
  f.ranks[1]!.flat = newMatrix(n, n);
  matrixSet(f.ranks[1]!.flat!, i, j);
}

const names = (rk: RankEntry): string => rk.v.map((v) => v.name).join(' ');
const flags = (f: Fixture): boolean[] => f.ranks.map((rk) => rk.valid);

/** Count reads of one node's median, so the passes made can be counted. */
function countMvalReads(n: Node): () => number {
  const mval = n.info.mval;
  let reads = 0;
  Object.defineProperty(n.info, 'mval', { configurable: true, get: () => { reads++; return mval; } });
  return () => reads;
}

afterEach(() => setReMincross(false));

describe('invalidateRank', () => {
  it('marks rank r and the one above it', () => {
    const f = makeRank([0]);
    invalidateRank(f.ctx, 2);
    expect(flags(f)).toEqual([true, false, false]);
  });

  it('marks only rank 0 for r = 0', () => {
    const f = makeRank([0]);
    invalidateRank(f.ctx, 0);
    expect(flags(f)).toEqual([false, true, true]);
  });
});

describe('reorderBubble: stops at a pass that exchanges nothing', () => {
  /** A pass reads the first node's median twice: to find it and to compare it. */
  const READS_PER_PASS = 2;

  it('makes one pass over a sorted rank and leaves it valid', () => {
    const f = makeRank([0, 1, 2, 3, 4, 5]);
    const reads = countMvalReads(f.nodes[0]!);
    reorderBubble(f.ctx, f.g, 1, false, true);
    expect(reads()).toBe(READS_PER_PASS);
    expect(names(f.ranks[1]!)).toBe('n0 n1 n2 n3 n4 n5');
    expect(flags(f)).toEqual([true, true, true]);
  });

  it('makes one more pass after the last exchange', () => {
    const f = makeRank([0, 2, 1, 3, 4, 5]);
    const reads = countMvalReads(f.nodes[0]!);
    reorderBubble(f.ctx, f.g, 1, false, true);
    expect(reads()).toBe(2 * READS_PER_PASS);
    expect(names(f.ranks[1]!)).toBe('n0 n2 n1 n3 n4 n5');
    expect(flags(f)).toEqual([false, false, true]);
  });
});

describe('reorderIsPositional', () => {
  it('is false for a rank with a flat matrix, even with remincross', () => {
    const f = makeRank([0, 1]);
    addFlat(f, 0, 1);
    setRemincrossTwins(f);
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(false);
  });

  it('is true with remincross and no matrix, whatever the clusters', () => {
    const f = makeRank([0, undefined]);
    f.nodes[0]!.info.clust = CLUSTER_A;
    f.nodes[1]!.info.clust = CLUSTER_B;
    setRemincrossTwins(f);
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(true);
  });

  it('is true without clusters, also for nodes without a median', () => {
    const f = makeRank([2, undefined, -1, 0]);
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(true);
  });

  it.each([-1, undefined])('is false for a clustered node with median %s', (mval) => {
    const f = makeRank([0, mval]);
    f.nodes[1]!.info.clust = CLUSTER_A;
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(false);
  });

  it('is true for nodes of one cluster and false for nodes of two', () => {
    const f = makeRank([0, 1, 2]);
    f.nodes[0]!.info.clust = CLUSTER_A;
    f.nodes[2]!.info.clust = CLUSTER_A;
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(true);
    f.nodes[2]!.info.clust = CLUSTER_B;
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(false);
  });

  it('ignores the cluster of a skeleton vnode', () => {
    const f = makeRank([0, 1]);
    f.nodes[0]!.info.clust = CLUSTER_A;
    f.nodes[1]!.info.clust = CLUSTER_B;
    f.nodes[1]!.info.ranktype = CLUSTER;
    f.nodes[1]!.info.node_type = VIRTUAL;
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(true);
  });

  it('reads the window at vStart only', () => {
    // n0 alone would make the rank not positional: a cluster, but no median
    const f = makeRank([-1, 1]);
    f.nodes[0]!.info.clust = CLUSTER_A;
    f.nodes[1]!.info.clust = CLUSTER_B;
    f.ranks[1]!.n = 1;
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(false);
    f.ranks[1]!.vStart = 1;
    expect(reorderIsPositional(f.ctx, f.g, 1)).toBe(true);
  });
});

describe('chainScratchReserve', () => {
  it('grows for a wider rank and keeps its arrays for a narrower one', () => {
    const wide = makeRank([3, 2, 1, 0]);
    reorder(wide.ctx, wide.g, 1, false, false);
    const four = wide.ctx.chainScratch!;
    expect(four.capacity).toBe(4);
    expect(chainScratchReserve(wide.ctx, 2)).toBe(four);
    expect(chainScratchReserve(wide.ctx, 4)).toBe(four);
    const five = chainScratchReserve(wide.ctx, 5);
    expect([five.capacity, five.slots.length, five.nodes.length, five.mvals.length, five.orders.length])
      .toEqual([5, 5, 5, 5, 5]);
    expect(wide.ctx.chainScratch).toBe(five);
  });
});

describe('chainPass', () => {
  function load(mvals: number[]): { f: Fixture; pass: (reverse: boolean) => [boolean, boolean, string] } {
    const f = makeRank(mvals);
    const s = chainScratchReserve(f.ctx, mvals.length);
    f.nodes.forEach((v, i) => { s.nodes[i] = v; s.mvals[i] = v.info.mval!; });
    return {
      f,
      pass: (reverse) => {
        s.exchanged = false;
        const sorted = chainPass(s, mvals.length, reverse);
        return [sorted, s.exchanged, s.nodes.map((v) => `${v.name}:${v.info.mval}`).join(' ')];
      },
    };
  }

  it('moves a greater value right and reports the chain unsorted', () => {
    const { pass } = load([2, 0, 1]);
    expect(pass(false)).toEqual([false, true, 'n1:0 n2:1 n0:2']);
    expect(pass(false)).toEqual([true, false, 'n1:0 n2:1 n0:2']);
  });

  it('leaves equal values alone without reverse', () => {
    expect(load([1, 1]).pass(false)).toEqual([true, false, 'n0:1 n1:1']);
  });

  it('rotates equal values with reverse, and reports the chain sorted', () => {
    expect(load([1, 1, 1]).pass(true)).toEqual([true, true, 'n1:1 n2:1 n0:1']);
  });
});

describe('reorderChain', () => {
  it('does nothing for a chain of fewer than two nodes', () => {
    const f = makeRank([1, 0]);
    chainScratchReserve(f.ctx, 2).slots.set([0, 1]);
    const reads = countMvalReads(f.nodes[0]!);
    expect(reorderChain(f.ctx, f.g, 1, 0, true)).toBe(false);
    expect(reorderChain(f.ctx, f.g, 1, 1, true)).toBe(false);
    expect(reads()).toBe(0); // it returns before it loads the chain
    expect(names(f.ranks[1]!)).toBe('n0 n1');
  });

  it('rotates each run by the passes of the whole rank, not of the chain', () => {
    // chain n0 n1 n2 of a rank of 5: 4 passes left, 4 % 3 = 1 turn more
    const f = makeRank([1, 1, 1, -1, -1]);
    chainScratchReserve(f.ctx, 5).slots.set([0, 1, 2]);
    expect(reorderChain(f.ctx, f.g, 1, 3, true)).toBe(true);
    expect(names(f.ranks[1]!)).toBe('n2 n0 n1 n3 n4');
    expect(f.nodes.map((v) => v.info.order)).toEqual([1, 2, 0, 3, 4]);
  });
});

describe('reorderChains', () => {
  it('sorts around nodes without a median, which stay in place', () => {
    const f = makeRank([-1, 3, undefined, 2, 1, -1]);
    reorderChains(f.ctx, f.g, 1, false);
    expect(names(f.ranks[1]!)).toBe('n0 n4 n2 n3 n1 n5');
    expect(flags(f)).toEqual([false, false, true]);
  });

  it('leaves a rank without medians, and a sorted one, valid', () => {
    for (const mvals of [[-1, undefined], [0, 1]]) {
      const f = makeRank(mvals);
      reorderChains(f.ctx, f.g, 1, true);
      expect(names(f.ranks[1]!)).toBe('n0 n1');
      expect(flags(f)).toEqual([true, true, true]);
    }
  });

  it('starts a new chain at a pair that must stay in order', () => {
    const f = makeRank([3, 2, 1, 0]);
    f.nodes[0]!.info.clust = CLUSTER_A;
    f.nodes[1]!.info.clust = CLUSTER_A;
    f.nodes[2]!.info.clust = CLUSTER_B;
    f.nodes[3]!.info.clust = CLUSTER_B;
    setRemincrossTwins(f);
    reorderChains(f.ctx, f.g, 1, false);
    expect(names(f.ranks[1]!)).toBe('n1 n0 n3 n2');
    expect(flags(f)).toEqual([false, false, true]);
  });

  it('keeps an exchange of an earlier chain when the last one is sorted', () => {
    const f = makeRank([3, 2, 0, 1]);
    f.nodes[2]!.info.clust = CLUSTER_A;
    f.nodes[3]!.info.clust = CLUSTER_A;
    setRemincrossTwins(f);
    reorderChains(f.ctx, f.g, 1, false);
    expect(names(f.ranks[1]!)).toBe('n1 n0 n2 n3');
    expect(flags(f)).toEqual([false, false, true]);
  });

  it('marks the rank invalid when the rotation returns to the start', () => {
    // two ties: each of the two passes exchanges them (decision AD-2)
    const two = makeRank([1, 1]);
    reorderChains(two.ctx, two.g, 1, true);
    expect(names(two.ranks[1]!)).toBe('n0 n1');
    expect(flags(two)).toEqual([false, false, true]);
    // three ties: three passes, one rotation each
    const three = makeRank([1, 1, 1]);
    reorderChains(three.ctx, three.g, 1, true);
    expect(names(three.ranks[1]!)).toBe('n0 n1 n2');
    expect(flags(three)).toEqual([false, false, true]);
  });
});

describe('reorder: picks the path', () => {
  it('sorts by chains when the positions are fixed', () => {
    const f = makeRank([1, 0]);
    reorder(f.ctx, f.g, 1, false, false);
    expect(names(f.ranks[1]!)).toBe('n1 n0');
    expect(f.ctx.chainScratch?.capacity).toBe(2);
  });

  it('sorts by passes when there is a flat matrix, and obeys it', () => {
    const f = makeRank([2, 1, 0]);
    addFlat(f, 0, 1);
    reorder(f.ctx, f.g, 1, false, false);
    // n0 stays left of n1; n2 passes n1 and, on the next pass, n0
    expect(names(f.ranks[1]!)).toBe('n2 n0 n1');
    expect(f.ctx.chainScratch).toBeUndefined();
  });
});

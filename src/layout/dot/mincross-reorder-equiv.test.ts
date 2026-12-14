// SPDX-License-Identifier: EPL-2.0

/**
 * Equivalence of `reorder` with the bubble sort it replaced (issue #375).
 *
 * The reference below is a verbatim copy of the port's `reorder` before the two
 * speed changes: one pass per node of the rank, always. It is kept here, not in
 * `src`, because nothing else may call it (decision AD-5).
 *
 * @see lib/dotgen/mincross.c:reorder
 */

import { describe, it, expect, afterEach } from 'vitest';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { AdjMatrix, RankEntry } from '../../model/rankEntry.js';
import { VIRTUAL, NORMAL } from './fastgr.js';
import { CLUSTER } from './rank.js';
import { exchange, left2right, setReMincross } from './mincross-cross.js';
import { matrixSet, newMatrix, type MincrossContext } from './mincross-utils.js';
import { reorder as newReorder, reorderIsPositional } from './mincross-reorder.js';

// ---------------------------------------------------------------------------
// Reference: the old sort, verbatim from de388a82
// ---------------------------------------------------------------------------

type ReorderResult = { rp: number; muststay: boolean };

function reorderFindLp(vlist: Node[], lp: number, ep: number): number {
  // Advance past nodes that cannot be compared, i.e. while (mval ?? -1) < 0.
  // Perf: read node.info.mval once per step (the original ternary read the
  // property chain twice). Behaviour-identical — this is the hottest loop in
  // the port (~1.6e9 iters on 2108); the read count, not the logic, changed.
  while (lp < ep) {
    const mv = vlist[lp]!.info.mval;
    if (mv !== undefined && mv >= 0) break;
    lp++;
  }
  return lp;
}

/**
 * Reused output for reorderFindRp. The result is consumed synchronously by the
 * single caller (and by tests) before the next call, so a shared scratch object
 * is safe and removes ~1.6e9 short-lived allocations on large ranks (2108).
 * @see lib/dotgen/mincross.c:reorder (C returns `rp`/`muststay` via locals)
 */
const REORDER_RP: ReorderResult = { rp: 0, muststay: false };

function reorderFindRp(g: Graph, vlist: Node[], lp: number, ep: number): ReorderResult {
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

function reorderInner(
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
    const res = reorderFindRp(g, vlist, lp, ep);
    const rp = res.rp; // capture before any later call mutates the shared scratch
    if (rp >= ep) break;
    if (!res.muststay) {
      // Perf: read each node and its mval once (was four property-chain reads).
      const lpNode = vlist[lp]!;
      const rpNode = vlist[rp]!;
      const m1 = lpNode.info.mval;
      const m2 = rpNode.info.mval;
      const p1 = m1 !== undefined ? m1 : -1;
      const p2 = m2 !== undefined ? m2 : -1;
      if (p1 > p2 || (p1 >= p2 && reverse)) { exchange(ctx, lpNode, rpNode); changed = true; }
    }
    lp = rp;
  }
  return changed;
}

/**
 * Absolute window [start, start+n) for a rank — faithful to C reading the
 * already-offset GD_rank(g)[r].v window pointer. @see mincross.c:reorder
 */
function reorderWindow(re: RankEntry): { start: number; n: number } {
  return { start: re.vStart ?? 0, n: re.n };
}

/** @see lib/dotgen/mincross.c:reorder */
function reorder(ctx: MincrossContext, g: Graph, r: number, reverse: boolean, hasfixed: boolean): void {
  const rootRank = ctx.root.info.rank;
  if (!rootRank) return;
  const rk = g.info.rank;
  if (!rk) return;
  const vlist = rk[r].v;
  const { start, n } = reorderWindow(rk[r]);
  let ep = start + n;
  let changed = false;
  for (let nelt = n - 1; nelt >= 0; nelt--) {
    if (reorderInner(ctx, g, vlist, { start, ep }, reverse)) changed = true;
    if (!hasfixed && !reverse) ep--;
  }
  if (changed) {
    rootRank[r].valid = false;
    if (r > 0) rootRank[r - 1].valid = false;
  }
}

// ---------------------------------------------------------------------------
// Generator
// ---------------------------------------------------------------------------

interface NodeSpec { mval: number | undefined; clust: number; skeleton: boolean }

interface RankSpec {
  r: number;
  vStart: number;
  n: number;
  nodes: NodeSpec[];
  /** Cells of the flat matrix, by window index; undefined for no matrix. */
  flat: [number, number][] | undefined;
  flip: boolean;
  hasfixed: boolean;
}

interface Setting { reverse: boolean; remincross: boolean }

/** Seeded linear congruential generator, so a failure can be repeated. */
function makeRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    return (state >>> 8) / 2 ** 24;
  };
}

const MAX_NODES = 12;

function makeNodeSpecs(rnd: () => number, total: number): NodeSpec[] {
  const below = (k: number): number => Math.floor(rnd() * k);
  const distinct = 1 + below(5);
  const pNoMedian = rnd() * 0.6;
  const clusters = below(4);
  const pCluster = clusters === 0 ? 0 : rnd();
  return Array.from({ length: total }, () => {
    const none = rnd() < 0.5 ? -1 : undefined;
    return {
      mval: rnd() < pNoMedian ? none : below(distinct) / 2,
      clust: rnd() < pCluster ? below(clusters) : -1,
      skeleton: rnd() < 0.2,
    };
  });
}

function makeFlat(rnd: () => number, n: number): [number, number][] {
  const cells: [number, number][] = [];
  const density = rnd() * 0.4;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) if (i !== j && rnd() < density) cells.push([i, j]);
  }
  return cells;
}

function makeRankSpec(rnd: () => number): RankSpec {
  const total = 1 + Math.floor(rnd() * MAX_NODES);
  const vStart = rnd() < 0.5 ? 0 : Math.floor(rnd() * total);
  const n = 1 + Math.floor(rnd() * (total - vStart));
  return {
    r: rnd() < 0.3 ? 0 : 1,
    vStart,
    n,
    nodes: makeNodeSpecs(rnd, total),
    flat: rnd() < 1 / 3 ? makeFlat(rnd, n) : undefined,
    flip: rnd() < 0.5,
    hasfixed: rnd() < 0.5,
  };
}

// ---------------------------------------------------------------------------
// Building and comparing
// ---------------------------------------------------------------------------

/** Stand-ins for the spec's clusters: the sort only compares identities. */
const CLUSTERS = [0, 1, 2].map((i) => ({ name: `cluster${i}` }) as unknown as Graph);

interface Built { ctx: MincrossContext; g: Graph; nodes: Node[]; ranks: RankEntry[] }

function buildNode(spec: NodeSpec, i: number, s: RankSpec): Node {
  return {
    id: i,
    info: {
      rank: s.r,
      order: i,
      low: i - s.vStart,
      mval: spec.mval,
      clust: spec.clust < 0 ? undefined : CLUSTERS[spec.clust],
      ranktype: spec.skeleton ? CLUSTER : 0,
      node_type: spec.skeleton ? VIRTUAL : NORMAL,
    },
  } as unknown as Node;
}

function rankEntry(v: Node[], vStart: number, n: number, flat?: AdjMatrix): RankEntry {
  return {
    n, v, an: v.length, av: v, ht1: 0, ht2: 0, pht1: 0, pht2: 0,
    candidate: false, valid: true, cache_nc: 0, vStart, flat,
  };
}

/** A root graph, and a subgraph whose rank is a window on the root's. */
function build(s: RankSpec, remincross: boolean): Built {
  const nodes = s.nodes.map((spec, i) => buildNode(spec, i, s));
  const v = [...nodes];
  const flat = s.flat && newMatrix(s.n, s.n);
  for (const [i, j] of s.flat ?? []) matrixSet(flat!, i, j);
  const ranks = [rankEntry([], 0, 0), rankEntry([], 0, 0)];
  ranks[s.r] = rankEntry(v, 0, v.length);
  const gRanks = [rankEntry([], 0, 0), rankEntry([], 0, 0)];
  gRanks[s.r] = rankEntry(v, s.vStart, s.n, flat);
  const root = { info: { rank: ranks } } as unknown as Graph;
  const g = { info: { rank: gRanks, flip: s.flip } } as unknown as Graph;
  const ctx: MincrossContext = {
    root, globalMinRank: 0, globalMaxRank: 1, teList: [], tiList: [],
    reMincross: remincross, minQuit: 8, maxIter: 24,
  };
  setReMincross(remincross);
  return { ctx, g, nodes, ranks };
}

/** What `reorder` may change: the root's list, every order, the two flags. */
function outcome(b: Built, r: number): string {
  const ids = (b.ranks[r]!.v).map((v) => v.id).join(' ');
  const orders = b.nodes.map((v) => v.info.order).join(' ');
  return `nodes [${ids}] orders [${orders}] valid ${b.ranks.map((rk) => rk.valid).join(' ')}`;
}

interface Tally {
  ranks: number;
  firstDifference: object | null;
  /** Ranks sorted by passes. */
  bubble: number;
  /** Ranks sorted by chains. */
  chain: number;
  /** Chain ranks with remincross and nodes of two or more clusters. */
  chainClusters: number;
  /** Chain ranks where a run of equal medians was rotated after the sort. */
  rotated: number;
  /** Chain ranks that were exchanged back into their first order. */
  returned: number;
}

/**
 * Did the last step rotate a run? The scratch space still holds each sorted
 * chain as it was before the rotation, with the orders it was written to.
 */
function wasRotated(b: Built, r: number): boolean {
  const { nodes, orders } = b.ctx.chainScratch!;
  return nodes.some((v, i) => b.ranks[r]!.v[orders[i]!] !== v);
}

function countClusters(s: RankSpec): number {
  const window = s.nodes.slice(s.vStart, s.vStart + s.n);
  return new Set(window.map((n) => n.clust).filter((c) => c >= 0)).size;
}

/** Count the paths that the new sort took over `b`, built from `s`. */
function countPaths(tally: Tally, s: RankSpec, b: Built, positional: boolean): void {
  if (!positional) { tally.bubble++; return; }
  tally.chain++;
  if (b.ctx.reMincross && countClusters(s) >= 2) tally.chainClusters++;
  if (wasRotated(b, s.r)) tally.rotated++;
  const inPlace = b.nodes.every((v, i) => v.info.order === i);
  if (inPlace && !b.ranks[s.r]!.valid) tally.returned++;
}

const RANKS_PER_SETTING = 20000;

function compareSorts({ reverse, remincross }: Setting): Tally {
  const rnd = makeRandom(375);
  const tally: Tally = {
    ranks: 0, firstDifference: null,
    bubble: 0, chain: 0, chainClusters: 0, rotated: 0, returned: 0,
  };
  for (; tally.ranks < RANKS_PER_SETTING; tally.ranks++) {
    const spec = makeRankSpec(rnd);
    const a = build(spec, remincross);
    const b = build(spec, remincross);
    reorder(a.ctx, a.g, spec.r, reverse, spec.hasfixed);
    const positional = reorderIsPositional(b.ctx, b.g, spec.r);
    newReorder(b.ctx, b.g, spec.r, reverse, spec.hasfixed);
    countPaths(tally, spec, b, positional);
    const want = outcome(a, spec.r);
    const got = outcome(b, spec.r);
    if (got !== want) {
      tally.firstDifference = { spec, reverse, remincross, want, got };
      break;
    }
  }
  return tally;
}

const SETTINGS: Setting[] = [
  { reverse: false, remincross: false },
  { reverse: false, remincross: true },
  { reverse: true, remincross: false },
  { reverse: true, remincross: true },
];

afterEach(() => setReMincross(false));

describe('reorder equals the old bubble sort', () => {
  /** Fewer than this many ranks on a path would not test it. */
  const ENOUGH = 100;

  it.each(SETTINGS)('reverse $reverse, remincross $remincross', (setting) => {
    const tally = compareSorts(setting);
    expect(tally).toMatchObject({ ranks: RANKS_PER_SETTING, firstDifference: null });
    expect(tally.bubble).toBeGreaterThanOrEqual(ENOUGH);
    expect(tally.chain).toBeGreaterThanOrEqual(ENOUGH);
    if (setting.remincross) expect(tally.chainClusters).toBeGreaterThanOrEqual(ENOUGH);
    if (setting.reverse) {
      expect(tally.rotated).toBeGreaterThanOrEqual(ENOUGH);
      expect(tally.returned).toBeGreaterThanOrEqual(ENOUGH);
    } else {
      expect([tally.rotated, tally.returned]).toEqual([0, 0]);
    }
  });
});

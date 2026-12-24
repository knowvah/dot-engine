// SPDX-License-Identifier: EPL-2.0

/**
 * Build-phase helpers for the mincross algorithm: rank allocation and filling,
 * BFS rank installation, and edge-ordering setup. Flat-edge cycle breaking and
 * flat reorder live in ./mincross-flat.js and are re-exported here.
 * @see lib/dotgen/mincross.c
 */

import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { Edge } from '../../model/edge.js';
import type { RankEntry } from '../../model/rankEntry.js';
import {
  FLATORDER,
  newVirtualEdge, flatEdge, findFlatEdge, dotNodeName,
} from './fastgr.js';
import {
  MincrossContext, dotRoot, rankGet,
} from './mincross-utils.js';
import { transpose, ncross, exchange } from './mincross-cross.js';
import { CLUSTER, isACluster } from './rank.js';
import { installCluster, expandCluster, markLowclusters } from './cluster.js';
import { agnode, agNamesOf, agsubg, agsubnode, agGraphAttr, agNameOf } from '../../model/cgraph-ops.js';
import { nodesInSeq } from './decomp.js';
import { NORMAL } from './ns-core.js';
import { nodeAttr } from '../../common/attr-get.js';
import { agerrorf } from '../../common/agerr.js';

// betweenclust — @see lib/dotgen/mincross.c:betweenclust
export function betweenclust(e: Edge): boolean {
  let cur: Edge = e;
  while (cur.info.to_orig !== undefined) cur = cur.info.to_orig;
  return cur.tail.info.clust !== cur.head.info.clust;
}

// Flat-edge cycle breaking and flat reorder live in ./mincross-flat.js.
// Re-exported here so existing importers of './mincross-build.js' resolve.
export {
  flatRevFindRev, flatRev,
  flatSearchOstack, flatSearchNormal, flatSearchEdge, flatSearch,
  flatBreakcyclesRank, flatBreakcycles,
  constrainingFlatEdge, countConstraining, postorder,
  flatReorderBuildTemprank, flatReorderFixEdges, flatReorderRank, flatReorder,
} from './mincross-flat.js';
import { registerRenderState } from '../../common/render-state.js';

// allocate_ranks — @see lib/dotgen/mincross.c:allocate_ranks
export function makeEmptyRank(): RankEntry {
  const rt: RankEntry = { n: 0, v: [], an: 0, av: [], ht1: 0, ht2: 0, pht1: 0, pht2: 0, candidate: false, valid: false, cache_nc: 0, flat: undefined, vStart: 0 };
  return rt;
}

export function allocateRanksCount(g: Graph, cn: number[]): void {
  // Must iterate REAL graph edges (agfstout/agnxtout in C), not fast-graph
  // virtual edges (n.info.out). Virtual edges are 1-rank-spanning by
  // construction, so they contribute nothing to intermediate-rank counts.
  // Real edges carry the original tail→head rank span (e.g. minlen=2 makes
  // A.rank=0, B.rank=2 → intermediate rank 1 needs a slot).
  // Per-node rank tally, then per-edge intermediate-rank spans. The edge pass
  // is a pure count, independent of per-node edge order, so iterate g.edges once
  // (O(N+E)) rather than n.outEdges(g) per node (O(N·E)). Self-loops have
  // lo==hi and contribute nothing — matching the original outEdges walk.
  for (const n of g.nodes.values()) {
    const r = n.info.rank !== undefined ? n.info.rank : 0;
    cn[r]++;
  }
  for (const e of g.edges) {
    let lo = e.tail.info.rank !== undefined ? e.tail.info.rank : 0;
    let hi = e.head.info.rank !== undefined ? e.head.info.rank : 0;
    if (lo > hi) { const tmp = lo; lo = hi; hi = tmp; }
    for (let r2 = lo + 1; r2 < hi; r2++) cn[r2]++;
  }
}

export function allocateRanks(g: Graph): void {
  const mx = g.info.maxrank !== undefined ? g.info.maxrank : 0;
  const mn = g.info.minrank !== undefined ? g.info.minrank : 0;
  const cn = new Array<number>(mx + 2).fill(0);
  allocateRanksCount(g, cn);
  const rt: RankEntry[] = [];
  for (let r = 0; r <= mx + 1; r++) rt.push(makeEmptyRank());
  for (let r = mn; r <= mx; r++) {
    const sz = cn[r] + 1;
    rt[r].an = sz;
    rt[r].n = sz;
    rt[r].v = new Array<Node>(sz).fill(null as unknown as Node);
    rt[r].av = rt[r].v;
  }
  g.info.rank = rt;
}

// fillRanks — @see lib/dotgen/mincross.c:fillRanks (1013), realFillRanks (976)
//
// Inserts placeholder ("fill") nodes into ranks left empty by clustered
// layout, so cross-cluster ranks reconcile. NEW_RANK-gated; never runs on
// default graphs. AD-3: synthetic node names `__fill_<rank>_<seq>`.

/**
 * Monotonic fill-node sequence counter, reset at the top of every
 * `fillRanks` invocation so each `__fill_<rank>_<seq>` name is globally
 * unique within a single fill pass (two clusters needing the same rank get
 * distinct names rather than colliding/deduping by name).
 */
let fillSeq = 0;
registerRenderState(() => { fillSeq = 0; });

/**
 * Create a placeholder fill node in the `_new_rank` subgraph at `rank`.
 * Mirrors the body of the C `agnode(sg, NULL, 1)` block (mincross.c:999-1006):
 * synthesize the node, make it a member of `sg`, and initialize the layout
 * fields. AD-3 mandates the synthetic name `__fill_<rank>_<seq>`; `seq`
 * guarantees global uniqueness.
 *
 * @see lib/dotgen/mincross.c:999
 */
function makeFillNode(sg: Graph, rank: number, seq: number): Node {
  // create=true => non-null; AD-3 synthetic (named, not anonymous) node.
  const n = agnode(sg, `__fill_${rank}_${seq}`, true)!;
  // T1's agnode registers in root.nodes only; explicitly add to _new_rank so
  // removeFill (T4) — which iterates the _new_rank subgraph — can find it.
  agsubnode(sg, n, true);
  // C's record is zeroed, and 0 is NORMAL: dot_compute_bb counts a fill node.
  n.info.node_type = NORMAL;
  n.info.rank = rank;
  n.info.lw = 0.5;
  n.info.rw = 0.5;
  n.info.ht = 1;
  n.info.UF_size = 1;
  n.info.in = { list: [], size: 0 };
  n.info.out = { list: [], size: 0 };
  return n;
}

/** Mark ranks occupied by a node of `g` or spanned by its out-edges.
 * @see lib/dotgen/mincross.c:986 (bitarray_clear + node/edge marking loop) */
function markOccupiedRanks(g: Graph, ranks: boolean[]): void {
  ranks.fill(false); // bitarray_clear
  for (const n of g.nodes.values()) {
    const nr = n.info.rank ?? 0;
    ranks[nr] = true;
    for (const e of n.outEdges(g)) {
      const hr = e.head.info.rank ?? 0;
      for (let i = nr + 1; i <= hr; i++) ranks[i] = true;
    }
  }
}

/** For each empty rank of `g`, create a placeholder, lazily creating the
 * `_new_rank` subgraph on the first gap. @see lib/dotgen/mincross.c:994 */
function fillEmptyRanks(g: Graph, ranks: boolean[], sg: Graph | null): Graph | null {
  const mn = g.info.minrank ?? 0;
  const mx = g.info.maxrank ?? 0;
  for (let i = mn; i <= mx; i++) {
    if (ranks[i]) continue;
    if (!sg) sg = agsubg(g.root, '_new_rank', true)!;
    const n = makeFillNode(sg, i, fillSeq++);
    agsubnode(g, n, true); // add to cluster g (and ancestors up to root)
  }
  return sg;
}

/**
 * Recursive cluster walk: fill empty ranks in `g` and its sub-clusters with
 * placeholder nodes; returns the `_new_rank` subgraph (lazily created).
 *
 * DEVIATION (clust indexing): the C loop is `c=1..n_cluster` over the 1-based
 * `GD_clust(g)[c]`. This port's `g.info.clust` is 0-indexed (populated at
 * `clust[nc-1]` in rank.ts), so we read `clust[c-1]` for the same cluster.
 *
 * @see lib/dotgen/mincross.c:976
 */
export function realFillRanks(
  g: Graph,
  ranks: boolean[],
  sg: Graph | null,
): Graph | null {
  const nClust = g.info.n_cluster ?? 0;
  const clust = g.info.clust;
  for (let c = 1; c <= nClust; c++) {
    sg = realFillRanks(clust![c - 1], ranks, sg);
  }
  if (dotRoot(g) === g) return sg;
  markOccupiedRanks(g, ranks);
  return fillEmptyRanks(g, ranks, sg);
}
/** @see lib/dotgen/mincross.c:fillRanks (1013) */
export function fillRanks(g: Graph): void {
  fillSeq = 0;
  const rnksSz = (g.info.maxrank ?? 0) + 2;
  const rnks = new Array<boolean>(rnksSz).fill(false);
  realFillRanks(g, rnks, null);
}

// install_in_rank / enqueue_neighbors — @see lib/dotgen/mincross.c

/** Check that rank r is within the graph's rank range. */
export function rankInRange(g: Graph, r: number): boolean {
  const mn = g.info.minrank !== undefined ? g.info.minrank : 0;
  const mx = g.info.maxrank !== undefined ? g.info.maxrank : 0;
  return r >= mn && r <= mx;
}

/**
 * `__LINE__` of install_in_rank's four errors in graphviz 16.1.2's
 * `lib/dotgen/mincross.c` (#318 AD-7: literal values; they move with the C).
 */
// Code review: INSTALL_IN_RANK_LINE hard-codes mincross.c __LINE__ values
// and silently goes stale if the oracle C is re-baselined. Revisit if
// ORACLE_VERSION or lib/dotgen/mincross.c changes.
const INSTALL_IN_RANK_LINE = { an: 1141, order: 1162, range: 1167, alloc: 1173 } as const;

/**
 * Place node n into its rank slot: C's `v[i] = n; ND_order(n) = i; n++`, with
 * `i = GD_rank(g)[r].n`. The port stores ND_order absolute: vStart (C's
 * `GD_rank(g)[r].v - av` pointer offset across components) plus `i`.
 * Returns the absolute index. The caller has checked `an > 0`.
 */
export function placeInRankSlot(g: Graph, n: Node, r: number): number {
  const rk = g.info.rank![r];
  const i = (rk.vStart ?? 0) + rk.n;
  rk.v[i] = n;
  n.info.order = i;
  rk.n++;
  return i;
}

/** install_in_rank's error, `line <__LINE__>: <text>`. */
function installError(line: number, text: string): number {
  agerrorf(`install_in_rank, line ${line}: ${text}`);
  return -1;
}

/**
 * Install a node at the current right end of its rank; C's four checks in
 * C's order, each with its error.
 * @see lib/dotgen/mincross.c:install_in_rank
 */
export function installInRank(ctx: MincrossContext, g: Graph, n: Node): number {
  const L = INSTALL_IN_RANK_LINE;
  const r = n.info.rank !== undefined ? n.info.rank : 0;
  const rk = g.info.rank![r];
  const i = rk.n; // C's window-relative ND_order(n)
  const name = dotNodeName(n);
  if (rk.an <= 0) {
    // A virtual node's `%0` goes through the static buffer too.
    const [graph, node] = agNamesOf(g, { name, root: n.root });
    return installError(L.an, `${graph} ${node} rank ${r} i = ${i} an = 0`);
  }
  const abs = placeInRankSlot(g, n, r);
  const rootAn = ctx.root.info.rank![r].an;
  if (i > rootAn) {
    return installError(L.order, `ND_order(${name}) [${i}] > GD_rank(Root)[${r}].an [${rootAn}]`);
  }
  if (!rankInRange(g, r)) {
    const mn = g.info.minrank ?? 0;
    const mx = g.info.maxrank ?? 0;
    return installError(L.range, `rank ${r} not in rank range [${mn},${mx}]`);
  }
  // C: GD_rank(g)[r].v + ND_order(n) > GD_rank(g)[r].av + GD_rank(Root)[r].an
  if (abs > rootAn) {
    return installError(
      L.alloc,
      `GD_rank(g)[${r}].v + ND_order(${name}) [${i}] > GD_rank(g)[${r}].av + GD_rank(Root)[${r}].an [${rootAn}]`,
    );
  }
  return 0;
}

export function enqueueNeighbors(q: Node[], n0: Node, pass: number): void {
  const edges = pass === 0 ? n0.info.out : n0.info.in;
  if (!edges) return;
  for (let i = 0; i < edges.size; i++) {
    const e = edges.list[i];
    const nb = pass === 0 ? e.head : e.tail;
    if (!nb.info.mark) { nb.info.mark = 1; q.push(nb); }
  }
}

export { installCluster };

// build_ranks — @see lib/dotgen/mincross.c:build_ranks
export function buildRanksFlip(ctx: MincrossContext, g: Graph, mn: number, mx: number): void {
  const rank = g.info.rank;
  const rootRank = ctx.root.info.rank;
  if (!rank || !rootRank) return;
  for (let i = mn; i <= mx; i++) {
    rootRank[i].valid = false;
    const rk = rank[i];
    if (!g.info.flip || rk.n <= 0) continue;
    // C reverses each rank via exchange() (mincross.c:1293-1300), which indexes
    // by absolute ND_order and is multiset-preserving. A manual 0-based reverse
    // assigning order=j corrupts (duplicates) orders in windowed passes
    // (vStart>0: RL/flip + multi-component), so mirror C's exchange() exactly.
    const last = rk.n - 1;
    for (let j = 0; j <= last >> 1; j++) {
      exchange(ctx, rankGet(rk, j), rankGet(rk, last - j));
    }
  }
}

export function buildRanksBfs(ctx: MincrossContext, g: Graph, pass: number, startNode: Node): number {
  const q: Node[] = [startNode];
  startNode.info.mark = 1;
  while (q.length > 0) {
    const n0 = q.shift()!;
    if ((n0.info.ranktype !== undefined ? n0.info.ranktype : 0) !== CLUSTER) {
      if (installInRank(ctx, g, n0) !== 0) return -1;
      enqueueNeighbors(q, n0, pass);
    } else {
      const rc = installCluster(g, n0, pass, q);
      if (rc !== 0) return rc;
    }
  }
  return 0;
}

/**
 * The node build_ranks starts its source scan from: the head of the root's
 * nlist, or the tail of a cluster's (C walks a cluster's nlist backward to
 * keep input node order). A cluster with an empty nlist has no start node;
 * graphviz 16.1.2 added that test (upstream d4bffbb00, gitlab 2762), where
 * 16.1.1 read ND_next(NULL).
 * @see lib/dotgen/mincross.c:build_ranks
 */
export function buildRanksFindStart(g: Graph): Node | undefined {
  if (g === g.root) return g.info.nlist;
  let ns: Node | undefined = g.info.nlist;
  while (ns !== undefined && ns.info.next !== undefined) ns = ns.info.next;
  return ns;
}

export function buildRanksSources(ctx: MincrossContext, g: Graph, pass: number, ns: Node | undefined): number {
  const walkBackwards = g !== g.root;
  for (let n = ns; n !== undefined; n = walkBackwards ? n.info.prev : n.info.next) {
    const edges = pass === 0 ? n.info.in : n.info.out;
    if (edges !== undefined && edges.size > 0) continue;
    if (!n.info.mark) {
      const rc = buildRanksBfs(ctx, g, pass, n);
      if (rc !== 0) return rc;
    }
  }
  return 0;
}

export function buildRanks(ctx: MincrossContext, g: Graph, pass: number): number {
  const rank = g.info.rank;
  if (!rank) return -1;
  const mn = g.info.minrank !== undefined ? g.info.minrank : 0;
  const mx = g.info.maxrank !== undefined ? g.info.maxrank : 0;
  for (let n: Node | undefined = g.info.nlist; n !== undefined; n = n.info.next) n.info.mark = 0;
  for (let i = mn; i <= mx; i++) rank[i].n = 0;
  const rc = buildRanksSources(ctx, g, pass, buildRanksFindStart(g));
  if (rc !== 0) return rc;
  buildRanksFlip(ctx, g, mn, mx);
  if (g === dotRoot(g) && ncross(ctx) > 0) transpose(ctx, g, false);
  return 0;
}

// do_ordering — @see lib/dotgen/mincross.c:do_ordering_node
export function doOrderingAddFlatEdges(g: Graph, sortlist: Edge[], outflag: boolean): void {
  for (let i = 1; i < sortlist.length; i++) {
    const e = sortlist[i - 1];
    const f = sortlist[i];
    const u = outflag ? e.head : e.tail;
    const v = outflag ? f.head : f.tail;
    if (findFlatEdge(u, v)) return;
    const fe = newVirtualEdge(u, v, null);
    fe.info.edge_type = FLATORDER;
    flatEdge(g, fe);
  }
}

export function doOrderingNode(ctx: MincrossContext, g: Graph, n: Node, outflag: boolean): void {
  if (n.info.clust) return;
  const edges = outflag ? n.info.out : n.info.in;
  if (!edges) return;
  const sortlist: Edge[] = [];
  for (let i = 0; i < edges.size; i++) {
    const e = edges.list[i];
    if (!betweenclust(e)) sortlist.push(e);
  }
  if (sortlist.length <= 1) return;
  ctx.teList = sortlist;
  // @see lib/dotgen/mincross.c:do_ordering_node — qsort by edgeidcmpf (AGSEQ).
  // Virtual edges carry AGSEQ(orig) (set in newVirtualEdge, mirroring C's
  // new_virtual_edge), so this orders by the original DOT-declaration order.
  sortlist.sort((a, b) => a.seq - b.seq);
  doOrderingAddFlatEdges(g, sortlist, outflag);
}

/**
 * Order the nodes that carry `ordering`. C reads
 * `late_string(n, N_ordering, NULL)`, which is agxget: the node's own value,
 * else the `node [...]` default the node was created under ({@link nodeAttr}).
 * @see lib/dotgen/mincross.c:do_ordering_for_nodes (489)
 */
export function doOrderingForNodes(ctx: MincrossContext, g: Graph): void {
  for (const n of nodesInSeq(g)) {
    const ordering = nodeAttr(n, g, 'ordering');
    if (ordering === 'out') doOrderingNode(ctx, g, n, true);
    else if (ordering === 'in') doOrderingNode(ctx, g, n, false);
    else if (ordering !== undefined && ordering !== '') {
      agerrorf(`ordering '${ordering}' not recognized for node '${agNameOf(n)}'.`);
    }
  }
}

export function doOrdering(ctx: MincrossContext, g: Graph, outflag: boolean): void {
  for (const n of nodesInSeq(g)) doOrderingNode(ctx, g, n, outflag);
}

export function orderedEdges(ctx: MincrossContext, g: Graph): void {
  // @see lib/dotgen/mincross.c:ordered_edges (514). C reads
  // `late_string(g, G_ordering, NULL)`, which is non-NULL (incl "") iff
  // "ordering" is declared graph-wide. Because a subgraph-scoped `ordering=out`
  // declares the attribute graph-wide with an empty default, the ROOT's value is
  // "" → C takes the if-branch (matches neither "out"/"in"), does nothing, and
  // does NOT recurse into subgraphs. So C silently ignores subgraph-scoped
  // ordering; only a root-level (or cluster's own) "out"/"in" is applied.
  // agGraphAttr reproduces the load-bearing "" vs undefined distinction.
  // Any other non-empty value is an error (525), and still does not recurse.
  const ordering = agGraphAttr(g, 'ordering');
  if (ordering !== undefined) {
    if (ordering === 'out') doOrdering(ctx, g, true);
    else if (ordering === 'in') doOrdering(ctx, g, false);
    else if (ordering !== '') agerrorf(`ordering '${ordering}' not recognized.`);
    return;
  }
  for (const subg of g.subgraphs.values()) {
    if (!isACluster(subg)) orderedEdges(ctx, subg);
  }
  doOrderingForNodes(ctx, g);
}

export { class2 } from './classify.js';
export { expandCluster, markLowclusters };

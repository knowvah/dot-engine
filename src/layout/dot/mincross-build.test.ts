// SPDX-License-Identifier: EPL-2.0

/**
 * Tests for fillRanks / realFillRanks — the NEW_RANK placeholder-rank pass —
 * and for the node build_ranks starts its source scan from.
 * @see lib/dotgen/mincross.c:fillRanks (1013), realFillRanks (976), build_ranks
 */

import { describe, it, expect } from 'vitest';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { agnode, agsubg, agsubnode } from '../../model/cgraph-ops.js';
import type { MincrossContext } from './mincross-utils.js';
import { buildRanks, buildRanksFindStart, fillRanks, makeEmptyRank } from './mincross-build.js';

/** Add a cluster to `root` whose member nodes occupy `clusterRanks`. */
function addCluster(root: Graph, name: string, clusterRanks: number[]): Graph {
  const cluster = agsubg(root, name, true)!;
  cluster.info.minrank = 0;
  cluster.info.maxrank = 2;
  for (const r of clusterRanks) {
    const n = agnode(cluster, `${name}_n${r}`, true)!;
    agsubnode(cluster, n, true);
    n.info.rank = r;
  }
  return cluster;
}

/** Build a root + clusters with rank range [0,2] and wired n_cluster/clust. */
function buildGraph(clusterRanks: number[][]): { root: Graph; clusters: Graph[] } {
  const root = new Graph('root', 'directed');
  const clusters = clusterRanks.map((ranks, i) =>
    addCluster(root, `cluster_${i}`, ranks),
  );
  root.info.minrank = 0;
  root.info.maxrank = 2;
  root.info.n_cluster = clusters.length;
  root.info.clust = clusters; // 0-indexed: clust[0] is C's clust[1]
  return { root, clusters };
}

it('inserts one placeholder into a single empty rank', () => {
  // Cluster occupies ranks {0, 2}; rank 1 is empty.
  const { root, clusters } = buildGraph([[0, 2]]);
  const cluster = clusters[0];

  fillRanks(root);

  const sg = agsubg(root, '_new_rank', false);
  expect(sg).not.toBeNull();

  const placeholders = [...sg!.nodes.values()];
  expect(placeholders).toHaveLength(1);

  const fill = placeholders[0];
  expect(fill.info.rank).toBe(1);
  expect(fill.info.lw).toBe(0.5);
  expect(fill.info.rw).toBe(0.5);
  expect(fill.info.ht).toBe(1);
  expect(fill.info.UF_size).toBe(1);
  expect(fill.info.in).toEqual({ list: [], size: 0 });
  expect(fill.info.out).toEqual({ list: [], size: 0 });

  // Member of _new_rank, the cluster, and root.
  expect(sg!.nodes.get(fill.name)).toBe(fill);
  expect(cluster.nodes.get(fill.name)).toBe(fill);
  expect(root.nodes.get(fill.name)).toBe(fill);
});

it('creates no _new_rank subgraph when there are no rank gaps', () => {
  const { root, clusters } = buildGraph([[0, 1, 2]]);
  const before = clusters[0].nodes.size;

  fillRanks(root);

  expect(agsubg(root, '_new_rank', false)).toBeNull();
  expect(clusters[0].nodes.size).toBe(before);
});

it('creates two distinct placeholders for two clusters sharing a gap rank', () => {
  // Two clusters each occupy {0, 2} → both have a gap at rank 1.
  const { root, clusters } = buildGraph([[0, 2], [0, 2]]);
  const [a, b] = clusters;

  fillRanks(root);

  const sg = agsubg(root, '_new_rank', false);
  expect(sg).not.toBeNull();

  const fills = [...sg!.nodes.values()];
  expect(fills).toHaveLength(2);
  expect(fills.every((n) => n.info.rank === 1)).toBe(true);

  const names = new Set(fills.map((n) => n.name));
  expect(names.size).toBe(2); // distinct names via seq uniqueness

  // One placeholder lands in each cluster.
  const inA = fills.filter((n) => a.nodes.get(n.name) === n);
  const inB = fills.filter((n) => b.nodes.get(n.name) === n);
  expect(inA).toHaveLength(1);
  expect(inB).toHaveLength(1);
  expect(inA[0]).not.toBe(inB[0]);
});

// ---------------------------------------------------------------------------
// buildRanksFindStart  @see lib/dotgen/mincross.c:build_ranks (start node)
// ---------------------------------------------------------------------------

describe('buildRanksFindStart', () => {
  /** Link new nodes named `names` into one nlist (ND_next / ND_prev), in order. */
  function chain(g: Graph, names: string[]): Node[] {
    const nodes = names.map((name, i) => new Node(i, name, g));
    for (let i = 1; i < nodes.length; i++) {
      nodes[i - 1].info.next = nodes[i];
      nodes[i].info.prev = nodes[i - 1];
    }
    return nodes;
  }

  interface RootAndCluster { root: Graph; rootList: Node[]; sub: Graph; subList: Node[] }

  /**
   * A root whose nlist is r0 -> r1, and a cluster of it whose own nlist holds
   * `members`. As in C, the cluster's list is its own chain: a node is on one
   * nlist at a time, so nothing links it to the root's.
   */
  function rootAndCluster(members: string[]): RootAndCluster {
    const root = new Graph('root', 'directed');
    const rootList = chain(root, ['r0', 'r1']);
    root.info.nlist = rootList[0];
    const sub = new Graph('cluster_0', 'directed');
    sub.root = root;
    const subList = chain(sub, members);
    sub.info.nlist = subList[0];
    return { root, rootList, sub, subList };
  }

  it('starts the root at the head of its nlist', () => {
    const { root, rootList } = rootAndCluster(['c0', 'c1', 'c2']);
    expect(buildRanksFindStart(root)).toBe(rootList[0]);
  });

  it('returns undefined for a root whose nlist is empty', () => {
    expect(buildRanksFindStart(new Graph('root', 'directed'))).toBeUndefined();
  });

  it('starts a cluster at the tail of its own nlist (C walks it backward)', () => {
    const { sub, subList } = rootAndCluster(['c0', 'c1', 'c2']);
    expect(buildRanksFindStart(sub)).toBe(subList[2]);
  });

  it('starts a one-node cluster at that node (head and tail are the same)', () => {
    const { sub, subList } = rootAndCluster(['c0']);
    expect(buildRanksFindStart(sub)).toBe(subList[0]);
  });

  // Upstream d4bffbb00 (16.1.2, gitlab 2762): `ns != NULL && ND_next(ns)`.
  // 16.1.1 read ND_next(NULL) here and crashed (corpus 2762, 2762_1).
  it('returns undefined for a cluster whose nlist is empty', () => {
    const { sub } = rootAndCluster([]);
    expect(sub.info.nlist).toBeUndefined();
    expect(buildRanksFindStart(sub)).toBeUndefined();
  });

  // The same case one level up: with no start node build_ranks' source scan
  // does not run, so the cluster's ranks are emptied and nothing is installed.
  it('buildRanks on a cluster with an empty nlist installs nothing and succeeds', () => {
    const { root, sub } = rootAndCluster([]);
    root.info.rank = [makeEmptyRank()];
    const rk = makeEmptyRank();
    rk.n = 3; // a count left by an earlier pass
    sub.info.rank = [rk];
    sub.info.minrank = 0;
    sub.info.maxrank = 0;
    const ctx: MincrossContext = {
      root, globalMinRank: 0, globalMaxRank: 0, teList: [], tiList: [],
      reMincross: false, minQuit: 0, maxIter: 0,
    };
    expect(buildRanks(ctx, sub, 0)).toBe(0);
    expect(rk.n).toBe(0);
    expect(rk.v).toEqual([]);
  });
});

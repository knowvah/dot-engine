// SPDX-License-Identifier: EPL-2.0
/**
 * Issue #204: what a real dot layout leaves reachable once dotPosition's
 * removeAuxEdges has run.
 *
 * C frees the x-pass aux edges and the slack nodes in remove_aux_edges and
 * leaves ND_par and the freed nodes' ND_next/ND_prev dangling. In the port
 * those are live references, so removeAuxEdges clears them. These tests go
 * through the whole pipeline (parse, then the dot layout) and read the graph
 * the way splines and render later hold it.
 *
 * @see lib/dotgen/position.c:remove_aux_edges
 */

import { describe, it, expect } from 'vitest';
import { parse } from '../../index.js';
import { createDefaultContext } from '../../gvc/default-context.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import { SLACKNODE } from './rank.js';

/**
 * One case per graph shape. `nlist` is the root nlist after layout, by name
 * (a virtual node's name is ''), and `clusters` the clusters depth-first.
 * Every graph has edges, so make_edge_pairs gives each a slack node, and
 * dfs_range_init gives every node but the tree root a par.
 */
interface Case { name: string; src: string; nlist: string[]; clusters: string[] }

const CASES: Case[] = [
  {
    // One cluster (make_lrvn builds its ln/rn slack nodes and the cluster aux
    // edges) and a labelled self-loop beside ordinary edges.
    name: 'cluster + labelled loop',
    src: 'digraph { subgraph cluster_a { a -> b } b -> c; c -> c [label=x] }',
    nlist: ['b', '', 'a', '', 'c'],
    clusters: ['cluster_a'],
  },
  {
    // A cluster inside a cluster and a sibling: three ln/rn pairs, which on
    // the base reach each other through their stale next/prev.
    name: 'nested and sibling clusters',
    src: 'digraph { subgraph cluster_o { subgraph cluster_i { a -> b } c }' +
      ' subgraph cluster_p { d -> e } b -> d }',
    nlist: ['e', 'd', 'b', 'a', 'c'],
    clusters: ['cluster_o', 'cluster_i', 'cluster_p'],
  },
  {
    // No cluster: no ln/rn at all, only the per-edge slack nodes.
    name: 'no cluster',
    src: 'digraph { a -> b; b -> c; a -> c }',
    nlist: ['a', 'b', 'c', ''],
    clusters: [],
  },
];

function layoutDot(src: string): Graph {
  const g = parse(src);
  createDefaultContext().layout(g, 'dot');
  return g;
}

function nlistOf(g: Graph): Node[] {
  const out: Node[] = [];
  for (let n = g.info.nlist; n !== undefined; n = n.info.next) out.push(n);
  return out;
}

function clustersOf(g: Graph, out: Graph[] = []): Graph[] {
  for (const c of g.info.clust ?? []) { out.push(c); clustersOf(c, out); }
  return out;
}

describe('dot layout releases the x-pass aux edges and slack nodes (#204)', () => {
  for (const { name, src, nlist, clusters: clusterNames } of CASES) {
    it(`${name}: no node in the root nlist keeps a par`, () => {
      const nodes = nlistOf(layoutDot(src));
      expect(nodes.map((n) => n.name)).toEqual(nlist);
      expect(nodes.filter((n) => n.info.par !== undefined).map((n) => n.name)).toEqual([]);
    });

    it(`${name}: no slack node is left in the root nlist`, () => {
      const nodes = nlistOf(layoutDot(src));
      expect(nodes.filter((n) => (n.info.node_type ?? 0) === SLACKNODE).length).toBe(0);
    });

    it(`${name}: each cluster's ln/rn slack node holds no neighbour`, () => {
      const clusters = clustersOf(layoutDot(src));
      expect(clusters.map((c) => c.name)).toEqual(clusterNames);
      for (const c of clusters) {
        // make_lrvn sets both for every cluster; a missing one fails here.
        const ln = c.info.ln!;
        const rn = c.info.rn!;
        expect(ln.info.node_type).toBe(SLACKNODE);
        expect(rn.info.node_type).toBe(SLACKNODE);
        // Booleans, not the nodes: a failing toEqual on a Node prints the graph.
        const held = {
          lnNext: ln.info.next !== undefined, lnPrev: ln.info.prev !== undefined,
          rnNext: rn.info.next !== undefined, rnPrev: rn.info.prev !== undefined,
          lnPar: ln.info.par !== undefined, rnPar: rn.info.par !== undefined,
        };
        expect(held).toEqual({
          lnNext: false, lnPrev: false, rnNext: false, rnPrev: false,
          lnPar: false, rnPar: false,
        });
      }
    });
  }
});

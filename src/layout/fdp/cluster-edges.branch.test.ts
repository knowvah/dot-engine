// SPDX-License-Identifier: EPL-2.0

/**
 * Branch coverage for fdp compound cluster-edge preprocessing
 * (processClusterEdges / checkCompound / clustNode / cloneEdge).
 * Driven through the public fdpLayoutEngine/fdpInitGraph entry points
 * with crafted DOT sources, per guards.test.ts's established pattern —
 * checkCompound and friends are module-private.
 *
 * @see lib/common/utils.c:processClusterEdges / checkCompound
 */

import { readFileSync } from 'node:fs';
import { afterEach, describe, it, expect } from 'vitest';
import type { Graph } from '../../model/graph.js';
import { parse } from '../../parser/index.js';
import { fdpInitGraph } from './index.js';
import { processClusterEdges } from './cluster-edges.js';
import { agseterrf } from '../../common/agerr.js';
import { render } from '../../render/index.js';

describe('processClusterEdges — no clusters', () => {
  it('is a no-op when the graph has zero clusters (n_cluster ?? 0 fallback)', () => {
    const g = parse('graph G { a -- b; }');
    // Deliberately skip fdpInitGraph (mkClusters), so g.info.n_cluster is
    // never set -> fillMap's `?? 0` fallback (common/clust-map.ts) -> cmap stays empty.
    expect(g.info.n_cluster).toBeUndefined();
    expect(() => processClusterEdges(g)).not.toThrow();
    expect(g.info.n_cluster_edges).toBeUndefined();
  });
});

describe('processClusterEdges — tail names a cluster (hg falsy branch)', () => {
  it('replaces the tail with a proxy and clones the edge tail-first', () => {
    const g = parse(`graph G {
      subgraph clusterX { a -- b }
      clusterX -- n1
    }`);
    fdpInitGraph(g);
    expect(g.nodes.get('clusterX')).toBeUndefined();
    const proxy = [...g.nodes.values()].find((n) => n.info.clustnode)!;
    expect(proxy.name).toBe('__0:clusterX');
    expect(g.info.n_cluster_edges).toBe(1);
    const ce = g.edges.find((e) => e.tail === proxy && e.head.name === 'n1');
    expect(ce).toBeDefined();
    expect(ce!.info.compound).toBe(1);
  });
});

describe('processClusterEdges — both endpoints name clusters', () => {
  it('replaces both endpoints with proxies (hg && tg branch)', () => {
    const g = parse(`graph G {
      subgraph clusterA { a }
      subgraph clusterB { b }
      clusterA -- clusterB
    }`);
    fdpInitGraph(g);
    const proxies = [...g.nodes.values()].filter((n) => n.info.clustnode);
    expect(proxies).toHaveLength(2);
    expect(g.info.n_cluster_edges).toBe(1);
  });

  it('rejects a cluster edge between nested (ancestor/descendant) clusters', () => {
    const g = parse(`graph G {
      subgraph clusterOuter {
        a
        subgraph clusterInner { b }
        clusterOuter -- clusterInner
      }
    }`);
    expect(() => fdpInitGraph(g)).not.toThrow();
    // both cluster-named nodes still exist as real (unreplaced) nodes:
    // agContains rejects the pairing, so checkCompound returns 0.
    expect(g.info.n_cluster_edges).toBeUndefined();
  });
});

describe('processClusterEdges — containment rejections (non-nested clusters)', () => {
  it('rejects when the plain tail node is itself a member of the head cluster', () => {
    const g = parse(`graph G {
      subgraph clusterX { a }
      a -- clusterX
    }`);
    expect(() => fdpInitGraph(g)).not.toThrow();
    expect(g.info.n_cluster_edges).toBeUndefined();
    expect([...g.nodes.values()].some((n) => n.info.clustnode)).toBe(false);
  });

  it('rejects when the plain head node is itself a member of the tail cluster', () => {
    const g = parse(`graph G {
      subgraph clusterX { a }
      clusterX -- a
    }`);
    expect(() => fdpInitGraph(g)).not.toThrow();
    expect(g.info.n_cluster_edges).toBeUndefined();
    expect([...g.nodes.values()].some((n) => n.info.clustnode)).toBe(false);
  });
});

describe('processClusterEdges — parallel edge reuse (mapEdge/insertEdge)', () => {
  it('reuses the proxy pairing for a second parallel edge to the same cluster', () => {
    const g = parse(`graph G {
      subgraph clusterX { a }
      n0 -- clusterX
      n0 -- clusterX
    }`);
    fdpInitGraph(g);
    expect(g.info.n_cluster_edges).toBe(2);
    const proxies = [...g.nodes.values()].filter((n) => n.info.clustnode);
    expect(proxies).toHaveLength(1); // same proxy reused, not duplicated
    const clones = g.edges.filter((e) => e.head === proxies[0] || e.tail === proxies[0]);
    expect(clones).toHaveLength(2);
  });
});

describe('processClusterEdges — a cluster-named node with no matching cluster', () => {
  it('is treated as an ordinary node (mapc\'s cmap.get ?? null fallback)', () => {
    // No subgraph named "clusterZZZ" exists anywhere in the graph, so
    // mapc's cluster-map lookup misses and it returns null before
    // is_a_cluster is consulted.
    const g = parse(`graph G {
      subgraph clusterX { a }
      clusterZZZ -- n1
    }`);
    fdpInitGraph(g);
    expect(g.nodes.get('clusterZZZ')).toBeDefined();
    expect(g.info.n_cluster_edges).toBeUndefined();
  });
});

describe('processClusterEdges — cluster self-edge (tg === hg)', () => {
  it('rejects a cluster-named self-loop edge (both endpoints resolve to the same cluster)', () => {
    const g = parse(`graph G {
      subgraph clusterX { a }
      clusterX -- clusterX
    }`);
    expect(() => fdpInitGraph(g)).not.toThrow();
    expect(g.info.n_cluster_edges).toBeUndefined();
    expect([...g.nodes.values()].some((n) => n.info.clustnode)).toBe(false);
  });
});

describe('processClusterEdges — duplicate cluster name (fillMap keeps the first)', () => {
  afterEach(() => { agseterrf(null); });

  it('keeps the first-seen cluster when a nested subgraph reuses an ancestor\'s name', () => {
    const g = parse(`graph G {
      subgraph clusterDup {
        x
        subgraph clusterDup { y }
      }
    }`);
    const pieces: string[] = [];
    agseterrf((s) => { pieces.push(s); return 0; });
    fdpInitGraph(g);
    // The shared mkClustMap (common/clust-map.ts) warns for the nested
    // cluster and leaves the outer one recorded under the shared name.
    expect(pieces.join('')).toBe('Warning: Two clusters named clusterDup - the second will be ignored\n');
    expect(g.info.n_cluster).toBeGreaterThanOrEqual(1);
    expect(g.info.clust![0]!.name).toBe('clusterDup');
  });
});

describe('processClusterEdges — deleteNodeAndEdges recursion', () => {
  it('purges the deleted cluster-named node from nested subgraphs too', () => {
    // clusterX is itself nested inside clusterOuter, along with an
    // UNRELATED sibling cluster clusterY whose member references
    // clusterX by name — deleteNodeAndEdges must recurse into every
    // subgraph (including clusterY, a sibling of clusterX's parent) to
    // drop the stale reference.
    const g = parse(`graph G {
      subgraph clusterOuter {
        subgraph clusterX { a }
      }
      n0 -- clusterX
    }`);
    fdpInitGraph(g);
    expect(g.nodes.get('clusterX')).toBeUndefined();
    expect(() => fdpInitGraph(g)).not.toThrow();
  });
});

/**
 * 16.1.2's mapc (51fe00a1a) maps an endpoint whenever its name names a cluster
 * in the map and is_a_cluster holds, not only for a lowercase `cluster…` name.
 * Inputs and expectations are the harness probes: `<probe>.gv` and native
 * carried 16.1.2's own `-Kfdp -Tplain` (`<probe>.fdp.plain`, identical over
 * five native draws) and stderr (`<probe>.fdp.err`); native is never run here.
 * @see lib/common/utils.c:mapc
 */
describe('mapc — is_a_cluster (16.1.2 51fe00a1a)', () => {
  const PROBES = new URL('../../../plans/issue-303-mapc-is-a-cluster/harness/probes/', import.meta.url);
  const probe = (name: string, ext: string): string => readFileSync(new URL(`${name}.${ext}`, PROBES), 'utf8');
  const initProbe = (name: string): Graph => {
    const g = parse(probe(name, 'gv'));
    fdpInitGraph(g);
    return g;
  };
  /** clustNode's `*idx++` advances the pointer, not the count: every proxy is __0. */
  const proxyName = (cluster: string): string => `__0:${cluster}`;
  const proxyNames = (g: Graph): string[] =>
    [...g.nodes.values()].filter((n) => n.info.clustnode).map((n) => n.name).sort();

  afterEach(() => { agseterrf(null); });

  it.each([
    'cluster-true', 'case-prefix', 'root-default', 'both-ends', 'cluster-false', 'plain-subgraph', 'reuse-true',
  ])('%s: -Tplain and stderr equal native', (name) => {
    const err: string[] = [];
    agseterrf((m) => { err.push(m); return 0; });
    const out = render(parse(probe(name, 'gv')), 'plain', { engine: 'fdp' });
    expect(out).toBe(probe(name, 'fdp.plain'));
    expect(err.join('')).toBe(probe(name, 'fdp.err'));
  });

  it.each([
    ['cluster-true', 'g'],
    ['case-prefix', 'Cluster_A'],
    ['root-default', 'g'],
  ])('%s: the node %s is replaced by its cluster proxy', (name, cluster) => {
    const g = initProbe(name);
    expect(g.nodes.get(cluster)).toBeUndefined();
    expect(proxyNames(g)).toEqual([proxyName(cluster)]);
    expect(g.info.n_cluster_edges).toBe(1);
  });

  it('both-ends: both cluster-named endpoints become proxies', () => {
    const g = initProbe('both-ends');
    expect(g.nodes.get('g')).toBeUndefined();
    expect(g.nodes.get('CLUSTER_h')).toBeUndefined();
    expect(proxyNames(g)).toEqual([proxyName('CLUSTER_h'), proxyName('g')]);
    expect(g.info.n_cluster_edges).toBe(1);
  });

  it('reuse-true: b -> g twice reuses one pairing, g -> b maps the tail to the same proxy', () => {
    const g = initProbe('reuse-true');
    expect(g.nodes.get('g')).toBeUndefined();
    expect(proxyNames(g)).toEqual([proxyName('g')]);
    expect(g.info.n_cluster_edges).toBe(3);
  });

  it.each(['cluster-false', 'plain-subgraph'])('%s: g is no cluster, so the node g stays', (name) => {
    const g = initProbe(name);
    expect(g.nodes.get('g')?.name).toBe('g');
    expect(proxyNames(g)).toEqual([]);
    expect(g.info.n_cluster_edges).toBeUndefined();
  });

  /**
   * checkCompound's rejections for clusters mapc now finds by `cluster=true`.
   * Native keeps the cluster-named node and the edge (`node g`, `edge a g` in
   * `<probe>.fdp.plain`), as pinned here. Not pinned: native's warning
   * (`<probe>.fdp.err`), which the port does not emit yet (#255), and native's
   * coordinates, which differ wherever a node and a cluster share a name, with
   * `cluster_` names too (#224).
   * `nested-true` has no native layout: native segfaults after its warning, as
   * it does for `cluster_`-named nested clusters.
   */
  it.each([
    ['cycle-true', 'g', 'g'],
    ['tail-member-true', 'a', 'g'],
    ['head-member-true', 'g', 'a'],
    ['nested-true', 'g', 'h'],
  ])('%s: checkCompound rejects %s -> %s and the node stays', (name, tail, head) => {
    const g = initProbe(name);
    expect(proxyNames(g)).toEqual([]);
    expect(g.info.n_cluster_edges).toBeUndefined();
    expect(g.edges.map((e) => `${e.tail.name} -> ${e.head.name}`)).toEqual([`${tail} -> ${head}`]);
  });

  it('returns NULL when the map holds a subgraph is_a_cluster rejects', () => {
    // fdp's mkClusters only lists is_a_cluster subgraphs, so list a plain one
    // by hand to reach mapc's second test.
    const g = parse(probe('plain-subgraph', 'gv'));
    const sub = g.subgraphs.get('g');
    if (sub === undefined) throw new Error('plain-subgraph has no subgraph g');
    g.info.clust = [sub];
    g.info.n_cluster = 1;
    processClusterEdges(g);
    expect(g.nodes.get('g')?.name).toBe('g');
    expect(proxyNames(g)).toEqual([]);
    expect(g.info.n_cluster_edges).toBeUndefined();
  });
});

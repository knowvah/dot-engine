// SPDX-License-Identifier: EPL-2.0

/**
 * Derived nodes whose name repeats: two clusters of one name, or a cluster and
 * a node. C's agnode returns the existing derived node, so its AGSEQ, ND_clust
 * and ND_pinned stay and its ND_id is reassigned (#224, #211).
 * The `.plain` fixtures are the carried 16.1.3 build's own `-Kfdp -Tplain`.
 * @see lib/fdpgen/layout.c:mkDeriveNode, deriveGraph ; lib/fdpgen/comp.c
 */

import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { agseterrf } from '../../common/agerr.js';
import { render } from '../../index.js';
import type { Graph } from '../../model/graph.js';
import { parse } from '../../parser/index.js';
import { findCComp } from './comp.js';
import { deriveGraph } from './derive.js';
import { dndata, P_PIN } from './fdp-model.js';
import { fdpInitGraph } from './index.js';
import { initInfo } from './layout.js';

const FIXTURES = new URL('./__fixtures__/derive-reuse/', import.meta.url);
const fixture = (file: string): string => readFileSync(new URL(file, FIXTURES), 'utf8');

/** The root graph's derived graph, before any layout. */
function derive(dot: string): Graph {
  const g = parse(dot);
  fdpInitGraph(g);
  return deriveGraph(g, initInfo(g))!;
}

/** `[name, AGSEQ, ND_id]` of each derived node, in iteration order. */
const numbering = (dg: Graph): unknown[] =>
  [...dg.nodes.values()].map((n) => [n.name, n.id, n.info.id]);

beforeEach(() => { agseterrf(() => 0); });
afterEach(() => { agseterrf(null); });

describe('fdp — a repeated derived-node name renders as native', () => {
  it.each([
    'node-in-cluster', 'node-and-cluster', 'empty-cluster-node',
    'two-clusters', 'two-clusters-edges', 'pinned-kept', 'pinned-node',
  ])('%s: -Tplain equals native', (name) => {
    const out = render(parse(fixture(`${name}.gv`)), 'plain', { engine: 'fdp' });
    expect(out).toBe(fixture(`${name}.plain`));
  });
});

describe('deriveGraph — agnode reuse', () => {
  const TWO_CLUSTERS = 'digraph { l; {subgraph cluster {a}} {subgraph cluster {b}} }';

  it('keeps the AGSEQ, reassigns ND_id and leaves ND_clust on the second cluster', () => {
    const dg = derive(TWO_CLUSTERS);
    expect(numbering(dg)).toEqual([['cluster', 0, 1], ['l', 1, 2]]);
    expect([...dndata(dg.nodes.get('cluster')!).clust!.nodes.keys()]).toEqual(['b']);
  });

  it('gives a node named like a cluster the cluster\'s derived node', () => {
    const dg = derive('graph { subgraph cluster_g { a } x; cluster_g }');
    expect(numbering(dg)).toEqual([['cluster_g', 0, 2], ['x', 1, 1]]);
    const dnd = dndata(dg.nodes.get('cluster_g')!);
    expect(dnd.clust!.name).toBe('cluster_g');
    expect(dnd.dn!.name).toBe('cluster_g');
  });

  it('keeps ND_pinned of the first cluster and resets the position', () => {
    const dg = derive(fixture('pinned-kept.gv'));
    const dn = dg.nodes.get('cluster_a')!;
    expect(dndata(dn).pinned).toBe(P_PIN);
    expect(dn.info.pos).toEqual([0, 0]);
  });

  it('findCComp marks by ND_id, so the node after a reused one is in a component', () => {
    const { comps } = findCComp(derive(TWO_CLUSTERS), { value: 0 });
    expect(comps.map((c) => [...c.nodes.keys()])).toEqual([['cluster'], ['l']]);
  });

  it('skips a port on a node of the shadowed cluster, where native segfaults', () => {
    const dot = `graph { subgraph s1 { subgraph cluster_a { a -- b } }
      subgraph s2 { subgraph cluster_a { c -- d } } e -- a; e -- c }`;
    const out = render(parse(dot), 'plain', { engine: 'fdp' });
    expect([...out.matchAll(/^node (\S+)/gm)].map((m) => m[1])).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect([...out.matchAll(/^edge (\S+ \S+)/gm)].map((m) => m[1]).sort())
      .toEqual(['a b', 'c d', 'e a', 'e c']);
    expect(out).not.toContain('nan');
  });
});

// SPDX-License-Identifier: EPL-2.0

/**
 * Branch coverage for derived-graph construction (deriveGraph and its
 * helpers: chkPos/scanCoords "coords" attribute parsing, cluster-node
 * pinning, the non-comparable-clusters error, real-node pinning, and
 * boundary-port derivation).
 *
 * @see lib/fdpgen/layout.c:deriveGraph (15.0.0)
 *
 * Residual branches (branch coverage in the high 90s after adding the
 * cluster-edge-proxy case below):
 *  - chkPos's `g !== infop.rootg` false branch and the nested
 *    `g.parent !== null` false branch (derive.ts): chkPos's only call
 *    site (deriveClusterNodes) always passes an actual cluster subgraph
 *    (`g.info.clust[i]`), which by construction is never the root and
 *    always has a non-null `.parent`. Both appear unreachable via the
 *    current call graph.
 *  - deriveRealNodes' `n.info.clustnode` true branch IS reachable —
 *    cluster-edges.ts's `clustNode()` (invoked by fdpInitGraph via
 *    processClusterEdges) sets it on the invisible proxy node that
 *    stands in for a `node -- clusterX`-style edge endpoint; covered
 *    below (an initial grep for this missed cluster-edges.ts due to an
 *    unrelated tool quirk — re-verified by direct grep -a and fixed).
 */

import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../index.js';
import { markHtml } from '../../common/html-string.js';
import { deriveGraph, type LayoutInfo } from './derive.js';
import { fdpInitGraph } from './index.js';
import { initInfo } from './layout.js';
import { expandCluster, genPorts, getEdgeList } from './ports.js';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { type Bport, dndata, gdata, setDnode, setParent } from './fdp-model.js';

function freshInfo(g: ReturnType<typeof parse>): LayoutInfo {
  return initInfo(g);
}

describe('deriveGraph — copyAttr (overlap/sep/K)', () => {
  it('copies overlap/sep/K attribute values onto the derived graph when set', () => {
    const g = parse(`graph G { overlap="scale"; sep="+8"; K="0.6"; A -- B; }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    expect(dg.attrs.get('overlap')).toBe('scale');
    expect(dg.attrs.get('sep')).toBe('+8');
    expect(dg.attrs.get('K')).toBe('0.6');
  });

  it('copies an html value with its flag, as agxset copies the refstr', () => {
    const g = parse(`graph G { overlap=<scale>; A -- B; }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    expect(dg.attrs.getRaw('overlap')).toBe(markHtml('scale'));
    expect(dg.attrs.get('overlap')).toBe('scale');
  });

  it('leaves the derived graph without overlap/sep/K when unset on the source', () => {
    const g = parse(`graph G { A -- B; }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    expect(dg.attrs.has('overlap')).toBe(false);
    expect(dg.attrs.has('sep')).toBe(false);
    expect(dg.attrs.has('K')).toBe(false);
  });
});

describe('deriveGraph — cluster "coords" attribute (chkPos/scanCoords)', () => {
  it('is a no-op when the root has "coords" but the cluster does not set it', () => {
    const g = parse(`graph G {
      coords="1";
      subgraph cluster_0 { A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeFalsy();
  });

  it('is a no-op when the cluster sets "coords" to the empty string', () => {
    const g = parse(`graph G {
      coords="1";
      subgraph cluster_0 { coords=""; A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeFalsy();
  });

  it('is a no-op when the cluster explicitly repeats its parent\'s unchanged "coords" value', () => {
    // chkPos reads `.attrs.get('coords')` (non-inheriting) on both g and
    // g.parent; only an EXPLICIT identical re-declaration on the cluster
    // reaches the p === pp skip (relying on inheritance alone leaves the
    // cluster's own raw value undefined, hitting the earlier `p === undefined`
    // no-op instead).
    const g = parse(`graph G {
      coords="0,0,10,10";
      subgraph cluster_0 { coords="0,0,10,10"; A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeFalsy();
  });

  it('warns and no-ops on a malformed "coords" string (scanCoords returns null)', () => {
    const g = parse(`graph G {
      coords="1";
      subgraph cluster_0 { coords="not four numbers"; A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeFalsy();
  });

  it('parses a bare "coords" (no trailing marker) as P_SET and positions the cluster node', () => {
    const g = parse(`graph G {
      coords="1";
      subgraph cluster_0 { coords="0,0,10,20"; A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeTruthy();
    expect(cn.info.pos).toEqual([5, 10]); // center of (0,0)-(10,20)
  });

  it('parses a "!"-suffixed "coords" as P_PIN', () => {
    const g = parse(`graph G {
      coords="1";
      subgraph cluster_0 { coords="0,0,10,20!"; A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeTruthy();
    expect(cn.info.pos).toEqual([5, 10]);
  });

  it('parses a "?"-suffixed "coords" as P_FIX', () => {
    const g = parse(`graph G {
      coords="1";
      subgraph cluster_0 { coords="0,0,10,20?"; A -- B; }
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).pinned).toBeTruthy();
    expect(cn.info.pos).toEqual([5, 10]);
  });
});

describe('deriveGraph — cluster-edge proxy nodes are skipped', () => {
  it('does not create a derived node for a processClusterEdges invisible proxy', () => {
    // fdpInitGraph runs processClusterEdges, which replaces the visible
    // "clusterX"-named node with an invisible proxy carrying
    // info.clustnode = true; deriveRealNodes' `continue` on clustnode
    // must skip creating a second derived node for it (its real
    // representation is the cluster's own derived node).
    const g = parse(`graph G {
      n0
      subgraph clusterX { a -- b }
      n0 -- clusterX
    }`);
    fdpInitGraph(g);
    const proxy = [...g.nodes.values()].find((n) => n.info.clustnode)!;
    expect(proxy).toBeDefined();
    const dg = deriveGraph(g, freshInfo(g))!;
    expect(dg).not.toBeNull();
    // no derived node carries the proxy's synthetic name
    expect([...dg.nodes.values()].some((n) => n.name === proxy.name)).toBe(false);
  });
});

describe('deriveGraph — non-comparable clusters error', () => {
  // PARENT(n) (getParent/setParent) tracks, across the *sequence* of
  // recursive deriveGraph calls made by layout() while expanding nested
  // clusters, which graph last claimed a node as a "remaining real node".
  // Two SIBLING clusters at the same nesting level don't trigger this —
  // deriveClusterNodes blindly last-writes DNODE for shared members with
  // no conflict check (matches C: the cluster loop has no such guard,
  // only the *remaining-nodes* loop does). Reproducing the real trigger
  // needs two non-ancestor-related deriveGraph calls in the recursive
  // layout() pipeline; setParent is exported and used here to establish
  // that same pre-condition directly, without standing up the full
  // multi-level cluster recursion.
  it('returns null when a node\'s tracked parent is a different, non-comparable graph', () => {
    const g = parse(`graph G { A -- B; }`);
    fdpInitGraph(g);
    const other = new Graph('other', 'undirected');
    setParent(g.nodes.get('A')!, other);
    const dg = deriveGraph(g, freshInfo(g));
    expect(dg).toBeNull();
  });
});

describe('deriveGraph — real-node pinning', () => {
  it('copies a pinned real node\'s position onto its derived node', () => {
    const g = parse(`graph G { A [pos="3,4!"]; A -- B; }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const da = [...dg.nodes.values()].find((n) => n.name === 'A')!;
    expect(da.info.pos).toEqual([3, 4]);
    expect(dndata(da).pinned).toBeTruthy();
  });

  it('leaves an unpinned real node at the default [0,0] derived position', () => {
    const g = parse(`graph G { A -- B; }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const da = [...dg.nodes.values()].find((n) => n.name === 'A')!;
    expect(da.info.pos).toEqual([0, 0]);
    expect(dndata(da).pinned).toBeFalsy();
  });
});

describe('deriveGraph — n_cluster missing (?? fallback)', () => {
  it('treats a graph whose n_cluster was never set as having zero clusters', () => {
    const g = parse(`graph G { A -- B; }`);
    // Deliberately skip fdpInitGraph (which calls mkClusters and sets
    // g.info.n_cluster) so g.info.n_cluster stays undefined.
    expect(g.info.n_cluster).toBeUndefined();
    const dg = deriveGraph(g, freshInfo(g));
    expect(dg).not.toBeNull();
    expect(dg!.nodes.size).toBe(2);
  });
});

describe('deriveGraph — boundary ports (derivePorts / derivePort)', () => {
  it('derives a port node for a cluster edge that crosses the cluster boundary', () => {
    const g = parse(`graph G {
      subgraph cluster_0 { A; B; A -- B; }
      C;
      A -- C;
    }`);
    fdpInitGraph(g);
    const infop = freshInfo(g);
    const dg = deriveGraph(g, infop)!;

    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    expect(dndata(cn).wdeg).toBeGreaterThan(0);
    const sg = expandCluster(cn, dg);
    expect(gdata(sg).ports).not.toBeNull();
    expect(gdata(sg).nports).toBe(1);

    // Recurse into the cluster's own derive pass, as layout() does:
    // reset dnode pointers for the cluster's own nodes first.
    for (const n of sg.nodes.values()) setDnode(n, null);
    const dg2 = deriveGraph(sg, infop)!;
    expect(dg2).not.toBeNull();
    // one port-node was created (named _port_...), connected to A's image
    const portNode = [...dg2.nodes.values()].find((n) => n.name.startsWith('_port_'));
    expect(portNode).toBeDefined();
    expect(dg2.edges.length).toBe(2); // A--B plus A--portNode
  });

  it('skips a port whose associated node has no derived image in the recursed cluster (m === null)', () => {
    // Two boundary edges from cluster_0: A--C (A stays mapped, port kept)
    // and B--D, but B's dnode pointer is deliberately left un-reset before
    // recursing — derivePorts' `m = getDnode(port.n)` still finds SOME
    // dnode for B (the outer one), so to force `m === null` we instead
    // reset every node EXCEPT deleting B from the cluster's own node map
    // entirely so getDnode(port.n) astray of the recursed dg2's ports
    // never matches — simpler and direct: point the port's `n` at a node
    // that was never a dnode target at all.
    const g = parse(`graph G {
      subgraph cluster_0 { A; A -- A; }
      C;
      A -- C;
    }`);
    fdpInitGraph(g);
    const infop = freshInfo(g);
    const dg = deriveGraph(g, infop)!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    const sg = expandCluster(cn, dg);
    const ports = gdata(sg).ports!;
    expect(ports.length).toBe(1);
    // Point the port at a freshly-constructed node that was never given a
    // derived image (its fdp alg data was never touched) -> getDnode(m)
    // returns null, unlike any node actually processed by deriveGraph.
    const orphan = new Node(9999, 'orphan', g);
    ports[0]!.n = orphan;
    for (const n of sg.nodes.values()) setDnode(n, null);
    const dg2 = deriveGraph(sg, infop)!;
    // the orphaned port contributes nothing: only A's own edge (self-loop
    // A--A) is present, no port node was created.
    expect([...dg2.nodes.values()].some((n) => n.name.startsWith('_port_'))).toBe(false);
  });
});

describe('deriveGraph — derived node ids follow ND_id (16.1.3)', () => {
  // Real nodes are written around the clusters (zz before cluster_a, yy
  // between the clusters) so that creation order differs from the derived
  // order: C gives clusters ids first (layout.c:402), then real nodes in
  // agfstnode order (:428), then port nodes (:488).
  const SRC = `graph G {
    zz;
    subgraph cluster_a { a1; a2; a1 -- a2; }
    yy;
    subgraph cluster_b { b1; }
    yy -- zz;
    zz -- a1;
    b1 -- yy;
  }`;

  function derive(src = SRC) {
    const g = parse(src);
    fdpInitGraph(g);
    const infop = freshInfo(g);
    return { g, infop, dg: deriveGraph(g, infop)! };
  }

  it('numbers clusters 0..k-1 in GD_clust order, then real nodes in sequence order', () => {
    const { dg } = derive();
    expect([...dg.nodes.values()].map((n) => [n.name, n.id])).toEqual([
      ['cluster_a', 0], ['cluster_b', 1], ['zz', 2], ['yy', 3],
    ]);
  });

  it('orients every derived edge from the lower ND_id to the higher (layout.c:454)', () => {
    const { dg } = derive();
    // yy -- zz runs from id 3 to id 2 in g; zz -- a1 from 2 to cluster_a's 0.
    expect(dg.edges.map((e) => [e.tail.name, e.head.name])).toEqual([
      ['cluster_a', 'zz'], ['zz', 'yy'], ['cluster_b', 'yy'],
    ]);
    expect(dg.edges.map((e) => [e.tail.id, e.head.id])).toEqual([[0, 2], [2, 3], [1, 3]]);
  });

  // `q -- cluster_b` names a cluster, so processClusterEdges deletes the
  // parsed cluster_b node and adds `__0:cluster_b` before fdpinit.c:101 numbers
  // the nodes. ND_id (info.id) then differs from the parse-time Node.id for zz
  // and a1, so the port name shows which one portName prints.
  const SRC_PORT = `graph G {
    q -- cluster_b;
    zz;
    subgraph cluster_a { a1; a2; a1 -- a2; }
    subgraph cluster_b { b1; }
    zz -- a1;
    b1 -- zz;
  }`;

  it('gives the port node the last id, an m → port edge and portName on ND_id', () => {
    const { g, infop, dg } = derive(SRC_PORT);
    const sg = expandCluster(dg.nodes.get('cluster_a')!, dg);
    for (const n of sg.nodes.values()) setDnode(n, null);
    const dg2 = deriveGraph(sg, infop)!;

    const real = [...g.nodes.get('zz')!.outEdges(g)][0]!; // zz -- a1
    expect([real.tail.id, real.head.id]).toEqual([2, 3]);
    // fdpinit.c:101's ND_id, counted after cluster_b's node was deleted.
    expect([real.tail.info.id, real.head.info.id]).toEqual([1, 2]);
    const port = `_port_cluster_a_(1)_(2)_${real.seq}`;
    expect([...dg2.nodes.values()].map((n) => [n.name, n.id])).toEqual([
      ['a1', 0], ['a2', 1], [port, 2],
    ]);
    // Code review: the port node always takes the last ND_id (layout.c:488),
    // so layout.c:491's else (dn -> m) is unreachable and only m -> port is
    // pinned here. Revisit if port nodes stop being created last.
    expect(dg2.edges.map((e) => [e.tail.name, e.head.name])).toEqual([
      ['a1', 'a2'], ['a1', port],
    ]);
  });
});

// Issue #142: the oracle binary contracts these two statements into fmadd
// (otool -tv libgvplugin_neato_layout.8.dylib, layout() at 0x63154 and
// 0x6334c). Inputs and expected values are %a traces of the 16.1.0 oracle
// (plans/issue-142-fdp-bb-drift/harness); the plain mul-then-add form is one
// ulp away on each.
describe('ports — statements the oracle contracts into fmadd', () => {
  it('getEdgeList computes dist2 as fma(dx, dx, dy*dy) (layout.c:569)', () => {
    const g = parse(`graph G {
      subgraph cluster_0 { A; B; A -- B; }
      C;
      A -- C;
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    const other = [...dg.nodes.values()].find((n) => n !== cn)!;
    // tests/graphs/fdp.gv, getEdgeList(clusterC), edge 0
    cn.info.pos = [0, 0];
    other.info.pos = [
      -0.5139332688210255, // dx -0x1.072242ebd34afp-1
      -0.059478310085102154, // dy -0x1.e73f0e946129cp-5
    ];

    const erecs = getEdgeList(cn, dg);

    expect(erecs.length).toBe(1);
    // native 0x1.1216cb0f64fe1p-2; dx*dx + dy*dy is 0x1.1216cb0f64fe2p-2
    expect(erecs[0]!.dist2).toBe(0.26766507417164404);
  });

  it('genPorts starts the reversed fan at fma(delta, cnt - 1, alpha) (layout.c:640)', () => {
    // harness/multi-edge.gv's shape: two clusters joined by 7 real edges.
    const g = parse(`graph G {
      subgraph clusterA { a1; a2; a3; a4; a5; a6; a7 }
      subgraph clusterC { c1; c2; c3; c4; c5; c6; c7 }
      a1 -- c1; a2 -- c2; a3 -- c3; a4 -- c4; a5 -- c5; a6 -- c6; a7 -- c7;
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const [first, second] = [...dg.nodes.values()];
    const e = dg.edges[0]!;
    expect(e.info.count).toBe(7);
    expect(second!.id).toBeGreaterThan(first!.id); // second is the reversed side

    const pp: Bport[] = [];
    const next = genPorts(
      second!,
      { e, alpha: 0.6264535741292478, dist2: 0 }, // 0x1.40be85dab1e28p-1
      pp, 0,
      1.8071546493773658, // bnd 0x1.cea1afe5e3dfcp+0
    );

    expect(next).toBe(7);
    // native gp.port lines, index 6 down to 0; index 6 is the contracted
    // statement (alpha + delta*6 is 0x1.abfa2da8a191ep-1), the rest add -delta
    expect(pp.map((p) => p.alpha)).toEqual([
      0.6264535741292475, // 0x1.40be85dab1e25p-1
      0.6613601591691342, // 0x1.529dcc7d047f9p-1
      0.6962667442090208, // 0x1.647d131f571cdp-1
      0.7311733292489074, // 0x1.765c59c1a9ba1p-1
      0.7660799142887941, // 0x1.883ba063fc575p-1
      0.8009864993286807, // 0x1.9a1ae7064ef49p-1
      0.8358930843685674, // 0x1.abfa2da8a191dp-1
    ]);
  });
});

// Code review: layout.c line citations (:568, :569, :640) follow the 16.1.0
// numbering; in the 16.1.2 oracle source the atan2 is at :554. Revisit if
// these references are used to navigate 16.1.2 or the oracle moves.
describe('ports — getEdgeList alpha from libm atan2 (issue #209)', () => {
  it('getEdgeList takes alpha from libm atan2, not Math.atan2 (layout.c:568, #209)', () => {
    const g = parse(`graph G {
      subgraph cluster_0 { A; B; A -- B; }
      C;
      A -- C;
    }`);
    fdpInitGraph(g);
    const dg = deriveGraph(g, freshInfo(g))!;
    const cn = [...dg.nodes.values()].find((n) => dndata(n).clust !== null)!;
    const other = [...dg.nodes.values()].find((n) => n !== cn)!;
    // tests/graphs/fdp.gv, the first getEdgeList call of its layout
    cn.info.pos = [0, 0];
    other.info.pos = [0.5051091587960221, -0.3987456624873176];

    const erecs = getEdgeList(cn, dg);

    // macOS libm atan2 (black box) and the correctly rounded value;
    // V8's Math.atan2 gives -0.6682592617583123, one ulp away
    expect(erecs[0]!.alpha).toBe(-0.6682592617583124);
  });
});

// tests/graphs/fdp.gv: its only difference from native was the getEdgeList
// atan2 above (#142), seen as clusterA's bb x0 (native 3.1974e-14).
describe('fdp.gv equals the carried 16.1.2 oracle (issue #209)', () => {
  const HARNESS = new URL('../../../plans/issue-209-fdp-libm-atan2/harness/native/', import.meta.url);
  const read = (name: string): string => readFileSync(new URL(name, HARNESS), 'utf8');

  // Code review: the byte-exact fdp.gv assertion depends on V8 Math.cos/sin
  // in tlayout-init.ts, which vary by CPU/Node build (see libm-trig.ts); CI
  // runs ubuntu-latest only. Revisit if CI adds arm64 runners or a Node
  // upgrade changes cos/sin rounding.
  it('renders -Kfdp -Txdot byte for byte as native', () => {
    const out = render(parse(read('fdp.gv')), 'xdot', { engine: 'fdp' });
    expect(out).toContain('bb="3.1974e-14,118.62,257.34,290.4"');
    expect(out).toBe(read('fdp.fdp.xdot'));
  });
});

// SPDX-License-Identifier: EPL-2.0

/**
 * Derived-graph construction: clusters collapse into single nodes, and
 * an edge joins two derived nodes when any real edge joins their
 * underlying node sets. Boundary ports transform into port nodes.
 *
 * The C derived graph is a strict digraph whose edges run from the
 * lower `ND_id` to the higher (layout.c:454; port edges :489). `ND_id`
 * is `id++` in creation order: clusters (:402), then real nodes (:428),
 * then port nodes (:488). It is kept in `info.id`; `Node.id` is the
 * derived node's AGSEQ. The two differ once a derived name repeats (two
 * clusters, or a cluster and a node, of one name): agnode returns the
 * existing node, whose AGSEQ stays and whose `ND_id` is reassigned (#224).
 * agedge with a NULL name dedups on strict digraphs (cgraph
 * edge.c:262), merging parallel real edges into one derived edge.
 *
 * Spec read at 16.1.3.
 *
 * @see lib/fdpgen/layout.c:deriveGraph (16.1.3)
 */

import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { Edge } from '../../model/edge.js';
import type { Box } from '../../model/geom.js';
import { doGraphLabel } from '../dot/graph-label.js';
import { nodesInSeq } from '../dot/decomp.js';
import { layoutMeasurer } from '../../common/nodeinit.js';
import { inputscaleDivisor } from '../../common/utils-inputscale.js';
import { agerrorf, agwarningf } from '../../common/agerr.js';
import { agNameOf, agNamesOf } from '../../model/cgraph-ops.js';
import { scanCommaDoubles } from '../../common/scan-doubles.js';
import {
  type Bport,
  gdata,
  dndata,
  mkDndata,
  getDnode,
  setDnode,
  getParent,
  setParent,
  fdpData,
  isNewEdge,
  addEdge,
  aggetGraphRaw,
  P_PIN,
  P_FIX,
  P_SET,
} from './fdp-model.js';

/** Per-fdp-run bookkeeping. @see lib/fdpgen/layout.c:layout_info */
export interface LayoutInfo {
  /** Logical root; the graph passed to fdp_layout. */
  rootg: Graph;
  /** Whether a "coords" graph attribute exists (G_coord symbol). */
  hasCoords: boolean;
  gid: number;
  /** Pack parameters resolved by init_info. */
  pack: import('../pack/types.js').PackInfo;
}

// ---------------------------------------------------------------------------
// Derived-node construction
// ---------------------------------------------------------------------------

/** deriveGraph's `id`: the next derived node's `ND_id`. */
interface IdCounter {
  value: number;
}

/**
 * Construct a node in a derived graph, allocating its dndata, or take the
 * existing node of that name as agnode does. On reuse ND_alg and ND_pos are
 * new, and agbindrec keeps the rest of Agnodeinfo_t: ND_clust and ND_pinned
 * (which the port holds in dndata) and the sizes. The caller's
 * `ND_id(dn) = id++`, which follows every call in C, is done here.
 * @see lib/fdpgen/layout.c:mkDeriveNode
 */
function mkDeriveNode(dg: Graph, name: string, ids: IdCounter): Node {
  const alg = mkDndata();
  let dn = dg.nodes.get(name);
  if (dn === undefined) {
    dn = new Node(dg.nodes.size, name, dg);
    dg.nodes.set(name, dn);
  } else {
    const old = dndata(dn);
    alg.clust = old.clust;
    alg.pinned = old.pinned;
  }
  dn.info.alg = alg;
  dn.info.pos = [0, 0];
  dn.info.id = ids.value++;
  return dn;
}

/**
 * Copy one graph attribute from g (resolved up its parent chain) onto dg.
 * The stored string is copied, so an html value stays one: agxset sees the
 * refstr's flag.
 * @see lib/fdpgen/layout.c:copyAttr ; lib/cgraph/attr.c:agxset
 */
function copyAttr(g: Graph, dg: Graph, attr: string): void {
  const v = aggetGraphRaw(g, attr);
  if (v !== undefined) dg.attrs.set(attr, v);
}

/**
 * Use a cluster's "coords" attribute, if any, for the initial position
 * of its derived node, divided by PSinputscale when > 0.
 * @see lib/fdpgen/layout.c:chkPos
 */
function chkPos(g: Graph, n: Node, infop: LayoutInfo, bbp: Box): void {
  const p = g.attrs.get('coords');
  if (p === undefined || p === '') return;
  if (g !== infop.rootg) {
    const pp = g.parent !== null ? g.parent.attrs.get('coords') : undefined;
    if (p === pp) return;
  }
  const parsed = scanCoords(p);
  if (parsed === null) {
    agwarningf(`graph ${agNameOf(g)}, coord ${p}, expected four doubles`);
    return;
  }
  const div = inputscaleDivisor(infop.rootg); // layout.c:320-324
  bbp.ll.x = parsed.box.ll.x / div;
  bbp.ll.y = parsed.box.ll.y / div;
  bbp.ur.x = parsed.box.ur.x / div;
  bbp.ur.y = parsed.box.ur.y / div;
  dndata(n).pinned = parsed.pinned;
}

/** `sscanf(p, "%lf,%lf,%lf,%lf%c", …) >= 4` for chkPos; null when it fails. */
function scanCoords(p: string): { box: Box; pinned: number } | null {
  const { vals, pos } = scanCommaDoubles(p, 4);
  if (vals.length < 4) return null;
  const box: Box = {
    ll: { x: vals[0]!, y: vals[1]! },
    ur: { x: vals[2]!, y: vals[3]! },
  };
  const c = p[pos]; // %c: the next character, whitespace included
  const pinned = c === '!' ? P_PIN : c === '?' ? P_FIX : P_SET;
  return { box, pinned };
}

/** Derived nodes from clusters. @see layout.c:deriveGraph (cluster loop) */
function deriveClusterNodes(
  g: Graph, dg: Graph, infop: LayoutInfo, ids: IdCounter,
): void {
  const nClusters = g.info.n_cluster ?? 0;
  for (let i = 0; i < nClusters; i++) {
    const subg = g.info.clust![i]!;
    const fixBB: Box = {
      ll: { x: Number.MAX_VALUE, y: Number.MAX_VALUE },
      ur: { x: -Number.MAX_VALUE, y: -Number.MAX_VALUE },
    };
    doGraphLabel(subg, layoutMeasurer(infop.rootg));
    const dn = mkDeriveNode(dg, subg.name, ids);
    dndata(dn).clust = subg;
    dn.info.clust = subg; // C has one field; makeAddPoly reads it
    if (infop.hasCoords) chkPos(subg, dn, infop, fixBB);
    for (const n of subg.nodes.values()) {
      setDnode(n, dn);
    }
    if (dndata(dn).pinned) {
      dn.info.pos![0] = (fixBB.ll.x + fixBB.ur.x) / 2;
      dn.info.pos![1] = (fixBB.ll.y + fixBB.ur.y) / 2;
    }
  }
}

/**
 * Derived nodes from the remaining (non-cluster) nodes.
 * @returns false on the two-non-comparable-clusters error
 * @see layout.c:deriveGraph (remaining-nodes loop)
 */
function deriveRealNodes(g: Graph, dg: Graph, ids: IdCounter): boolean {
  // agfstnode/agnxtnode: a cluster subgraph iterates in node sequence order,
  // not statement order; it fixes derived-node creation (and so id) order.
  for (const n of nodesInSeq(g)) {
    if (getDnode(n) !== null) continue;
    const par = getParent(n);
    if (par !== null && par !== gdata(g).parent) {
      const [node, cluster, other] = agNamesOf(n, g, par);
      agerrorf(`node "${node}" is contained in two non-comparable clusters "${cluster}" and "${other}"`);
      return false;
    }
    setParent(n, g);
    if (n.info.clustnode) continue;
    setDnode(n, mkRealDnode(dg, n, ids));
  }
  return true;
}

/** Derived image of one real node, sizes copied. @see layout.c:429-441 */
function mkRealDnode(dg: Graph, n: Node, ids: IdCounter): Node {
  const dn = mkDeriveNode(dg, n.name, ids);
  dn.info.width = n.info.width;
  dn.info.height = n.info.height;
  dn.info.lw = n.info.lw;
  dn.info.rw = n.info.rw;
  dn.info.ht = n.info.ht;
  dn.info.shape = n.info.shape;
  dn.info.shape_info = n.info.shape_info;
  if (fdpData(n).pinned) {
    dn.info.pos![0] = n.info.pos![0]!;
    dn.info.pos![1] = n.info.pos![1]!;
    dndata(dn).pinned = fdpData(n).pinned;
  }
  dndata(dn).dn = n;
  return dn;
}

/**
 * Find-or-create the canonical derived edge for (tl, hd), lower id first.
 * @see layout.c:454-457 (edges) / layout.c:489-492 (ports)
 */
function deriveEdge(dg: Graph, byPair: Map<string, Edge>, tl: Node, hd: Node): Edge {
  // C: if (ND_id(hd) > ND_id(tl)) agedge(dg, tl, hd) else agedge(dg, hd, tl)
  const [t, h] = hd.info.id! > tl.info.id! ? [tl, hd] : [hd, tl];
  const key = `${t.id}:${h.id}`;
  let de = byPair.get(key);
  if (de === undefined) {
    de = new Edge(t, h, '');
    de.info.count = 0;
    byPair.set(key, de);
    dg.edges.push(de);
  }
  return de;
}

/** Derived edges. @see layout.c:deriveGraph (edge loop) */
function deriveEdges(g: Graph, dg: Graph, byPair: Map<string, Edge>): void {
  for (const n of nodesInSeq(g)) { // agfstnode order, as in deriveRealNodes
    const tl = getDnode(n)!;
    for (const e of n.outEdges(g)) {
      const hd = getDnode(e.head)!;
      if (hd === tl) continue;
      const de = deriveEdge(dg, byPair, tl, hd);
      de.info.dist = e.info.dist;
      de.info.factor = e.info.factor;
      dndata(hd).wdeg++;
      dndata(tl).wdeg++;
      if (isNewEdge(de)) {
        dndata(hd).deg++;
        dndata(tl).deg++;
      }
      addEdge(de, e);
    }
  }
}

/** Transform g's ports into dg port nodes. @see layout.c:deriveGraph (ports) */
function derivePorts(
  g: Graph, dg: Graph, byPair: Map<string, Edge>, ids: IdCounter,
): void {
  const pp = gdata(g).ports;
  if (pp === null) return;
  const pq: Bport[] = [];
  for (const port of pp) {
    const m = getDnode(port.n);
    /* Create port in derived graph only if it hooks to an internal node */
    if (m === null) continue;
    // Deviation: C has no test for this. When two sibling clusters share a
    // name, ND_clust names the second, so a port on a node of the first still
    // has the enclosing graph's derived node, and agedge(dg, m, dn) segfaults
    // (agsubnode refuses a node of another graph, cgraph edge.c:182). There is
    // no native layout to equal; the node is not internal, so skip the port.
    if (m.root !== dg) continue;
    pq.push(derivePort(dg, byPair, port, mkDeriveNode(dg, portName(g, port), ids), m));
  }
  gdata(dg).ports = pq;
  gdata(dg).nports = pq.length;
}

/**
 * Name of a derived port node: `_port_<graph>_(<ND_id tail>)_(<ND_id head>)_<AGSEQ>`.
 * @see lib/fdpgen/layout.c:portName
 */
function portName(g: Graph, p: Bport): string {
  const e = p.e;
  // p.e is a real edge of the root graph (genPorts copies ED_to_virt's real
  // edges), so both ends went through fdpInitNodeEdge's initNode, which sets
  // info.id as C sets ND_id(n) = i++ (fdpinit.c:101), after
  // processClusterEdges (fdpinit.c:90).
  const h = e.head.info.id!;
  const t = e.tail.info.id!;
  return `_port_${agNameOf(g)}_(${t})_(${h})_${e.seq}`;
}

/** One derived port node + its edge. @see layout.c:486-503 */
function derivePort(
  dg: Graph, byPair: Map<string, Edge>, port: Bport, dn: Node, m: Node,
): Bport {
  const de = deriveEdge(dg, byPair, m, dn);
  de.info.dist = port.e.info.dist;
  de.info.factor = port.e.info.factor;
  addEdge(de, port.e);
  dndata(dn).wdeg++;
  dndata(m).wdeg++;
  dndata(dn).deg++; /* ports are unique, so this is the only touch */
  dndata(m).deg++;
  return { n: dn, alpha: port.alpha, e: de };
}

/**
 * Create the derived graph of g by collapsing clusters into nodes.
 * @returns null on the non-comparable-clusters input error
 * @see lib/fdpgen/layout.c:deriveGraph
 */
export function deriveGraph(g: Graph, infop: LayoutInfo): Graph | null {
  const dg = new Graph('derived', 'strict-directed');
  dg.parent = null;
  gdata(dg);
  infop.gid++;

  copyAttr(g, dg, 'overlap');
  copyAttr(g, dg, 'sep');
  copyAttr(g, dg, 'K');

  const ids: IdCounter = { value: 0 };
  deriveClusterNodes(g, dg, infop, ids);
  if (!deriveRealNodes(g, dg, ids)) return null;
  const byPair = new Map<string, Edge>();
  deriveEdges(g, dg, byPair);
  derivePorts(g, dg, byPair, ids);

  return dg;
}

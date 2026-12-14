// SPDX-License-Identifier: EPL-2.0

/**
 * cgraph's `agedge` for the parser: find the edge a statement names, or make it.
 *
 * As in C, each graph keeps a splay tree of the edges into each of its nodes, by
 * tail and edge id. Its shape matters in a strict graph: a statement with no key
 * gets the first match on the way down from the root. Only edges a later statement
 * can find are kept: the keyed ones, and in a strict graph all of them.
 *
 * An id is cgraph's where the port has one: the odd number of a nameless object or
 * a `%` name. A name's id is its address in C. Every address is larger than those
 * numbers, and the port orders addresses by first use. Where two names decide
 * which edge C finds, its answer follows malloc and can change from run to run.
 *
 * @see lib/cgraph/edge.c:agedge
 */

import { bagInsert, type SplayNode } from '../cdt/splay-core.js';
import { dtSearch } from '../cdt/splay-search.js';
import { isLocalName, LOCALNAMEPREFIX } from '../model/cgraph-ops.js';
import { Edge } from '../model/edge.js';
import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';

/** An indexed edge and its id. */
interface IndexedEdge { readonly edge: Edge; readonly id: number }

/** What `agedge` gives back: the edge, and whether this call made it. */
export interface AgedgeResult { readonly edge: Edge; readonly made: boolean }

/** Above every anonymous id, as C's string addresses are. */
const FIRST_ADDRESS = 2 ** 40;

/** @see lib/cgraph/edge.c:agedgeidcmpf */
function edgeIdOrder(a: IndexedEdge, b: IndexedEdge): number {
  return nodeId(a.edge.tail) - nodeId(b.edge.tail) || a.id - b.id;
}

/** @see lib/cgraph/id.c:idmap */
// Code review: nodeId assumes every %-prefixed node name is %<integer>, which holds only
// because NodeRegistry.ensure rewrites local names; a name like %x gives NaN and breaks the
// order of the tree. Revisit if nodes can be built without NodeRegistry.ensure, or
// EdgeIndex looks up printed names.
function nodeId(n: Node): number {
  return n.name.startsWith(LOCALNAMEPREFIX) ? Number(n.name.slice(LOCALNAMEPREFIX.length)) : FIRST_ADDRESS + n.id;
}

export class EdgeIndex {
  /** Per graph and node, the tree of the edges into the node. @see lib/cgraph/cgraph.h:Agsubnode_s (in_id) */
  private readonly inId = new Map<Graph, Map<Node, SplayNode<IndexedEdge>>>();

  /** The ids of the keys that do not start with `%`. */
  private readonly addresses = new Map<string, number>();

  private readonly strict: boolean;
  private readonly undirected: boolean;

  /**
   * `rendered`: the text was written by the port (`parseRendered`). Each edge
   * statement there is one edge of the graph it came from, so every call makes
   * one: two edges a strict graph took in this order may read back as one.
   */
  constructor(private readonly root: Graph, private readonly rendered = false) {
    this.strict = root.kind === 'strict-directed' || root.kind === 'strict-undirected';
    this.undirected = root.kind === 'undirected' || root.kind === 'strict-undirected';
  }

  /**
   * The edge from `tail` to `head` named `key` in `g`, made if there is none;
   * null when a strict graph refuses it. A key is compared with its html mark:
   * `<x>` and `"x"` are two. With no key any edge of a strict graph matches.
   * @see lib/cgraph/edge.c:agedge
   */
  agedge(g: Graph, tail: Node, head: Node, key: string | null): AgedgeResult | null {
    if (this.rendered) return { edge: this.newedge(g, tail, head, key), made: true };
    const id = key === null ? null : this.keyId(key);
    if (id !== null || (key === null && this.strict)) {
      const local = this.find(g, tail, head, id);
      if (local !== null) return { edge: local.edge, made: false };
      const found = this.find(this.root, tail, head, id);
      if (found !== null) {
        this.installedge(g, found);
        return { edge: found.edge, made: false };
      }
    }
    if (!this.okToMakeEdge(g, tail, head)) return null;
    return { edge: this.newedge(g, tail, head, key), made: true };
  }

  /**
   * The id of a key; null for a `%` key that names no edge yet, which is not
   * looked up. @see lib/cgraph/id.c:agmapnametoid (`createflag` false)
   */
  private keyId(key: string): number | null {
    return isLocalName(key) ? this.root.ids.localId('edge', key, false) : this.addressOf(key);
  }

  /** The id of a key that does not start with `%`: what C has is the string's address. */
  private addressOf(key: string): number {
    let id = this.addresses.get(key);
    if (id === undefined) this.addresses.set(key, (id = FIRST_ADDRESS + this.addresses.size));
    return id;
  }

  /** The edge of `g` with this id, as written or, in an undirected graph, the other way round. */
  private find(g: Graph, tail: Node, head: Node, id: number | null): IndexedEdge | null {
    return this.findByKey(g, tail, head, id) ?? (this.undirected ? this.findByKey(g, head, tail, id) : null);
  }

  /**
   * Search the edges of `g` into `head`; a null `id` matches any from `tail`.
   * @see lib/cgraph/edge.c:agfindedge_by_key, agedgeidcmpf
   */
  private findByKey(g: Graph, tail: Node, head: Node, id: number | null): IndexedEdge | null {
    const trees = this.inId.get(g);
    const top = trees?.get(head);
    if (trees === undefined || top === undefined) return null;
    const from = nodeId(tail);
    const result = dtSearch(top, (x) => from - nodeId(x.edge.tail) || (id === null ? 0 : id - x.id));
    // Code review: root! relies on dtSearch giving back a tree whenever `top` is one; a
    // search takes no node out. Revisit if dtSearch can return a null root for such a tree.
    trees.set(head, result.root!);
    return result.found ? result.root.obj : null;
  }

  /**
   * A strict graph takes one edge per ordered pair of ends **in `g`**: another
   * subgraph, or the other direction, may still get a second one.
   * @see lib/cgraph/edge.c:ok_to_make_edge
   */
  private okToMakeEdge(g: Graph, tail: Node, head: Node): boolean {
    return !this.strict || this.findByKey(g, tail, head, null) === null;
  }

  /**
   * The id and the name of a new edge. A nameless one takes an anonymous id and
   * so does a new `%` key, which has no text once the parse ends; any other key
   * is the edge's name and takes none.
   * @see lib/cgraph/id.c:agmapnametoid (`createflag` true)
   */
  private identify(key: string | null): { id: number; name: string } {
    if (key === null) return { id: this.root.ids.nextAnonId(), name: '' };
    if (isLocalName(key)) return { id: this.root.ids.localId('edge', key, true), name: '' };
    return { id: this.addressOf(key), name: key };
  }

  /**
   * Make the edge and put it in `g` and every graph around it.
   * @see lib/cgraph/edge.c:newedge
   */
  private newedge(g: Graph, tail: Node, head: Node, key: string | null): Edge {
    const { id, name } = this.identify(key);
    const edge = new Edge(tail, head, name);
    this.root.edges.push(edge);
    edge.graphSeq = this.root.edges.length;
    if (!this.rendered && (key !== null || this.strict)) this.installedge(g, { edge, id });
    else for (let cur: Graph | null = g; cur !== null && cur !== this.root; cur = cur.parent) cur.edges.push(edge);
    return edge;
  }

  /**
   * Put an edge in `g` and the graphs around it, up to the first that already
   * holds it. @see lib/cgraph/edge.c:installedge, subedge
   */
  private installedge(g: Graph, entry: IndexedEdge): void {
    const { tail, head } = entry.edge;
    for (let cur: Graph | null = g; cur !== null; cur = cur.parent) {
      if (this.findByKey(cur, tail, head, entry.id) !== null) return;
      this.ins(cur, head, entry);
      if (cur !== this.root) cur.edges.push(entry.edge);
    }
  }

  /** @see lib/cgraph/edge.c:ins ; lib/cdt/dttree.c:dttree (DT_INSERT, a new key) */
  private ins(g: Graph, head: Node, entry: IndexedEdge): void {
    let trees = this.inId.get(g);
    if (trees === undefined) this.inId.set(g, (trees = new Map()));
    const node: SplayNode<IndexedEdge> = { left: null, right: null, obj: entry };
    const top = trees.get(head);
    trees.set(head, top === undefined ? node : bagInsert(top, node, (x) => x, edgeIdOrder));
  }
}

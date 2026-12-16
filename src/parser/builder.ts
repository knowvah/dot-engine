// SPDX-License-Identifier: EPL-2.0

/**
 * Converts a parsed DOT AST into the Graph model.
 *
 * @see lib/cgraph/grammar.y
 */

import { AttrMap } from '../model/attr-map.js';
import { Graph, type GraphKind } from '../model/graph.js';
import { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import { ANONYMOUS_ROOT_ID, assignSubgSeq, isLocalName, LOCALNAMEPREFIX } from '../model/cgraph-ops.js';
import { htmlValueContent, isHtmlValue, textOf } from '../common/html-string.js';
import { EdgeIndex } from './edge-index.js';
import { agmakeattrsAround, declareGraphAttr, declareObjDefault, keyOf, SymNames } from './graph-attr-syms.js';
import type {
  AttrPair,
  NodeId,
  NodeStmt,
  EdgeStmt,
  AttrStmt,
  AssignStmt,
  Endpoint,
  SubgraphBody,
  SubgraphStmt,
  ParsedStmt,
  ParsedGraph,
} from './ast.js';

// ── Attribute helpers ─────────────────────────────────────────────────────────

/**
 * Normalise an attribute value. HTML strings arrive from the grammar
 * already prefixed with the HTML marker (cgraph's aghtmlstr flag).
 */
export function normaliseAttrValue(value: string): string {
  return value;
}

/**
 * Store a statement's attributes on one object. An edge's `key` is not among
 * them: `SymNames.bind` left it out.
 * @see lib/cgraph/grammar.y:applyattrs
 */
export function applyAttrs(
  pairs: AttrPair[],
  target: Map<string, string>,
): void {
  for (const { key, value } of pairs) {
    target.set(key, normaliseAttrValue(value));
  }
}

/**
 * The port a node of an edge statement names: "port", "port:compass", or null
 * for none. An empty port is a port. A joined one is plain text whatever its
 * parts were; a single html one keeps its mark, as agxset keeps the flag.
 * @see lib/cgraph/grammar.y:appendnode, concatPort
 */
function portStringOf(id: NodeId): string | null {
  if (id.port === null || id.compass === null) return id.port;
  return `${textOf(id.port)}:${textOf(id.compass)}`;
}

/**
 * One node of an edge statement's list, with its own port.
 * @see lib/cgraph/grammar.y:newitem, cons_node
 */
interface EndNode { readonly node: Node; readonly port: string | null }

// ── Node registry ─────────────────────────────────────────────────────────────

/**
 * Collect the node-attribute defaults in effect at `scope`: walk scope -> root,
 * inner overriding outer (first-found wins). Returns a fresh map so later
 * node[...] statements that mutate a graph's nodeDefaults do not change an
 * already-created node's snapshot.
 * @see lib/cgraph/attr.c:agnodeattr_init, agmakeattrs
 */
function effectiveNodeDefaults(scope: Graph): AttrMap {
  const eff = new AttrMap();
  for (let g: Graph | null = scope; g !== null; g = g.parent) {
    for (const [k, v] of g.nodeDefaults) {
      if (!eff.has(k)) eff.set(k, v);
    }
  }
  return eff;
}

/** Manages the per-parse node ID counter and node creation. */
export class NodeRegistry {
  private nextId = 0;

  /**
   * `rendered`: the text was written by the port (`parseRendered`), so a name
   * that starts with `%` is already the one agnameof gave and stays as it is.
   */
  constructor(private readonly rendered = false) {}

  reset(): void {
    this.nextId = 0;
  }

  /**
   * The node the input calls `written`, made if it is new. A local name is
   * looked up in the id map and the node is named `%<id>`, as agnameof prints it
   * once endgraph has dropped the text: the same text finds the same node until
   * then. An html `<%x>` has an id of its own, and its mark is not in the name.
   * @see lib/cgraph/node.c:agnode ; lib/cgraph/id.c:agmapnametoid
   */
  ensure(written: string, root: Graph, scope: Graph = root): Node {
    // C looks the name up first and makes an id only when there is none. An id made
    // here is always of a new node: a recorded name has its node already.
    const name = isLocalName(written) && !this.rendered
      ? `${LOCALNAMEPREFIX}${root.ids.localId('node', written, true)}`
      : written;
    const existing = root.nodes.get(name);
    if (existing !== undefined) return existing;
    const node = new Node(this.nextId++, name, root);
    // Snapshot the node-attribute defaults active in this scope at creation, in
    // statement order — a node[...] declared later does not apply to this node.
    // @see nodeAttr (poly-init), snapshotEdgeDefaults (edges do the same).
    node.nodeDefaultsSnapshot = effectiveNodeDefaults(scope);
    root.nodes.set(name, node);
    return node;
  }
}

// ── Statement processors ──────────────────────────────────────────────────────

/** Processes individual parsed statements into graph model objects. */
export class StmtProcessor {
  /** The attribute names declared so far. */
  private readonly symNames = new SymNames();

  /** `rendered`: the port is parsing text it wrote itself (`parseRendered`), so it repeats no warning. */
  constructor(
    private readonly registry: NodeRegistry,
    private readonly edges: EdgeIndex,
    private readonly rendered = false,
  ) {}

  processAssign(stmt: AssignStmt, graph: Graph): void {
    // cgraph: assigning a graph attr on any (sub)graph declares it graph-wide
    // with an empty default → the root sees "" for it. @see agattr declaration.
    this.processAttr({ type: 'attr', target: 'graph', attrs: [{ key: stmt.key, value: stmt.value }] }, graph);
  }

  processAttr(stmt: AttrStmt, graph: Graph): void {
    const { target } = stmt;
    for (const a of this.symNames.bind(stmt.attrs, target, graph.root)) {
      if (target === 'graph') {
        declareGraphAttr(graph, a.key, this.rendered);
        applyAttrs([a], graph.attrs);
      } else {
        declareObjDefault(graph, target, a.key, this.rendered);
        applyAttrs([a], target === 'node' ? graph.nodeDefaults : graph.edgeDefaults);
      }
    }
  }

  /**
   * A node list as a statement: the attributes go to each node as often as the
   * list names it. @see lib/cgraph/grammar.y:endnode
   */
  processNodeStmt(stmt: NodeStmt, graph: Graph, root: Graph): void {
    const nodes = stmt.ids.map((id) => this.appendNode(id, graph, root));
    const attrs = this.symNames.bind(stmt.attrs, 'node', root);
    for (const node of nodes) applyAttrs(attrs, node.attrs);
  }

  /**
   * The node a statement in `graph` names, made if it is new. Either way it is
   * a member of `graph` and of every graph around it.
   * @see lib/cgraph/grammar.y:appendnode ; lib/cgraph/node.c:agnode
   */
  private appendNode(id: NodeId, graph: Graph, root: Graph): Node {
    const node = this.registry.ensure(id.id, root, graph);
    for (let g: Graph | null = graph; g !== null && g !== root; g = g.parent) {
      g.nodes.set(node.name, node);
    }
    return node;
  }

  /** @see lib/cgraph/grammar.y:endedge, edgerhs */
  processEdgeStmt(stmt: EdgeStmt, graph: Graph, root: Graph, directed: boolean): void {
    // Resolve every endpoint ONCE before pairing. A subgraph endpoint is created
    // as a real subgraph here (consuming its anon-id/AGSEQ); an interior one
    // (A -> {S} -> B) appears in two adjacent pairs, so resolving once avoids
    // double-creating it. Endpoints (incl. subgraphs) open before any edge of the
    // statement is built — matching cgraph's grammar. @see lib/cgraph/grammar.y
    const refs = stmt.nodes.map((item) => this.resolveEndpoint(item, root, graph, directed));
    // A subgraph endpoint expands to the nodes the subgraph holds once the
    // WHOLE statement is parsed, walked in sequence (node id) order: an earlier
    // body of a re-opened subgraph and a later endpoint naming the same
    // subgraph both count. Walking the node dictionary rather than the written
    // order gives graphs-world `37 -> {39;41;38;40}` heads 38,40,39,41, and
    // makes a name written twice in the endpoint one member (1902 drew a1->a3
    // twice). A node list keeps its written order and its repeats.
    // @see lib/cgraph/grammar.y:endedge, edgerhs (agfstnode/agnxtnode)
    const ends = refs.map((ref): EndNode[] => (ref instanceof Graph
      ? [...ref.nodes.values()].sort((a, b) => a.id - b.id).map((node) => ({ node, port: null }))
      : ref));
    const attrs = this.symNames.bind(stmt.attrs, 'edge', root);
    const key = keyOf(stmt.attrs);
    // Code review: an edge statement makes n*m edges of two lists of n and m nodes, as C's
    // edgerhs does, with no bound. Revisit if untrusted DOT text needs an edge or node limit.
    ends.slice(1).forEach((heads, i) => {
      // edgerhs: this tail to every node of the next endpoint.
      for (const tail of ends[i]) for (const head of heads) this.newedge(graph, tail, head, key, attrs);
    });
  }

  /**
   * A subgraph as a statement. Attributes after it declare their names for nodes
   * and reach no node: the node list is empty.
   * @see lib/cgraph/grammar.y:endnode
   */
  private processSubgraphStmt(stmt: SubgraphStmt, graph: Graph, root: Graph, directed: boolean): void {
    this.processSubgraph(stmt, graph, root, directed);
    this.symNames.bind(stmt.attrs, 'node', root);
  }

  /** @see lib/cgraph/grammar.y:opensubg, closesubg */
  processSubgraph(
    stmt: SubgraphBody,
    graph: Graph,
    root: Graph,
    directed: boolean,
  ): Graph {
    // cgraph names anonymous subgraphs `%N` so siblings stay distinct; an empty
    // name would collide in graph.subgraphs (a Map), silently dropping all but
    // the last — e.g. `subgraph {…} subgraph {…}` losing the first and any
    // cluster nested in it (nestedclust: cluster_ss81). The `%` prefix is not a
    // valid DOT identifier start, so it cannot clash with a user name. The id is
    // cgraph's shared anonymous counter (2*counter+1), allocated when the
    // subgraph opens (before its body), so keyless edges parsed earlier in the
    // enclosing scope have already advanced it — matching native's %N exactly.
    // @see lib/cgraph/subg.c:agsubg, lib/cgraph/id.c:idmap
    // A name that starts with LOCALNAMEPREFIX is anonymous in cgraph too: it
    // takes (or finds) an anonymous id and prints as `%<id>` after the parse.
    let sgName: string;
    if (stmt.id === null) sgName = `${LOCALNAMEPREFIX}${root.ids.nextAnonId()}`;
    else if (isLocalName(stmt.id)) sgName = `${LOCALNAMEPREFIX}${root.ids.localId('graph', stmt.id, true)}`;
    else sgName = stmt.id;
    // A re-opened named subgraph (`subgraph X {…} … subgraph X {…}`) is the one
    // the parent already holds: agsubg finds it by name among the parent's OWN
    // subgraphs and returns it. The body adds to it; it takes no new AGSEQ, and
    // the attribute values it copied when it first opened stay as they were.
    // @see lib/cgraph/subg.c:agsubg, lib/cgraph/grammar.y:opensubg
    const prior = graph.subgraphs.get(sgName);
    if (prior !== undefined) {
      buildGraph(stmt.stmts, prior, root, directed, this);
      return prior;
    }
    const sg = new Graph(sgName, graph.kind);
    sg.parent = graph;
    sg.root = root;
    // AGSEQ is assigned when the subgraph opens, before its body — matching C's
    // agopen, which calls agnextseq before processing the subgraph contents.
    assignSubgSeq(graph, sg);
    agmakeattrsAround(graph, sg, () => buildGraph(stmt.stmts, sg, root, directed, this));
    graph.subgraphs.set(sgName, sg);
    return sg;
  }

  dispatch(
    stmt: ParsedStmt,
    graph: Graph,
    root: Graph,
    directed: boolean,
  ): void {
    switch (stmt.type) {
      case 'assign':   this.processAssign(stmt, graph); break;
      case 'attr':     this.processAttr(stmt, graph); break;
      case 'node':     this.processNodeStmt(stmt, graph, root); break;
      case 'edge':     this.processEdgeStmt(stmt, graph, root, directed); break;
      case 'subgraph': this.processSubgraphStmt(stmt, graph, root, directed); break;
    }
  }

  /**
   * Snapshot the edge-attribute defaults active in `scope` at edge creation:
   * walk scope -> root (inner overriding outer), filling only keys the edge
   * does not set explicitly. Edges read attrs from their own map only, and
   * DOT's edge[...] defaults apply to edges created after the statement in that
   * scope, so the snapshot must happen at creation, in statement order.
   * @see lib/cgraph/attr.c:agedgeattr_init, agmakeattrs
   */
  private snapshotEdgeDefaults(edge: Edge, scope: Graph): void {
    for (let g: Graph | null = scope; g !== null; g = g.parent) {
      for (const [k, v] of g.edgeDefaults) {
        if (!edge.attrs.has(k)) edge.attrs.set(k, v);
      }
    }
  }

  /**
   * One endpoint of an edge statement: the nodes of a list, or a subgraph, which
   * the caller expands after the whole statement.
   * @see lib/cgraph/grammar.y:getedgeitems
   */
  private resolveEndpoint(
    item: Endpoint,
    root: Graph,
    scope: Graph,
    directed: boolean,
  ): EndNode[] | Graph {
    if (Array.isArray(item)) {
      return item.map((id) => ({ node: this.appendNode(id, scope, root), port: portStringOf(id) }));
    }
    // Create the subgraph as a first-class object so its rank-set attr
    // (rank=same/min/max/source/sink), node membership, and anon-id/AGSEQ are
    // registered for collapse_sets. Its body creates the member nodes in
    // written order, so NEW nodes take their AGSEQ in source order.
    return this.processSubgraph(item, scope, root, directed);
  }

  /**
   * The edge one tail and one head of a statement name, with the statement's
   * ports and attributes on it. C's precedence is explicit attribute over `:port`
   * syntax over `edge [...]` default. C stores them in the reverse order; a new
   * edge takes them in this one, each filling what the one before left out, which
   * keeps the order of its attributes (json prints it).
   *
   * A strict graph may refuse the edge, and then drops what the statement says.
   * An edge that was already there takes it all, with the ports changed over
   * when it was written the other way round.
   * @see lib/cgraph/grammar.y:newedge
   */
  private newedge(graph: Graph, tail: EndNode, head: EndNode, key: string | null, attrs: AttrPair[]): void {
    const result = this.edges.agedge(graph, tail.node, head.node, key);
    if (result === null) return;
    const { edge, made } = result;
    const swapped = edge.tail !== edge.head && edge.head === tail.node;
    applyAttrs(attrs, edge.attrs);
    this.mkport(edge, 'tailport', swapped ? head.port : tail.port, attrs);
    this.mkport(edge, 'headport', swapped ? tail.port : head.port, attrs);
    if (made) this.snapshotEdgeDefaults(edge, graph);
  }

  /**
   * Put a `:port:compass` of an edge statement on the edge, unless the
   * statement's own attributes (`stated`) name that port. The first one also
   * declares the attribute, so a later `<tailport>` is not its spelling.
   * @see lib/cgraph/grammar.y:mkport
   */
  private mkport(edge: Edge, name: 'tailport' | 'headport', port: string | null, stated: AttrPair[]): void {
    if (port === null) return;
    this.symNames.declare(name, 'edge', edge.tail.root);
    if (!stated.some((a) => a.key === name)) edge.attrs.set(name, port);
  }
}

// ── Graph builder ─────────────────────────────────────────────────────────────

/**
 * Walk a statement list and populate graph / root using the given processor.
 * The recursion per subgraph is the grammar's stack of open graphs.
 * @see lib/cgraph/grammar.y:push, pop
 */
export function buildGraph(
  stmts: ParsedStmt[],
  graph: Graph,
  root: Graph,
  directed: boolean,
  processor: StmtProcessor,
): void {
  for (const stmt of stmts) {
    processor.dispatch(stmt, graph, root, directed);
  }
}

/**
 * Build a Graph model from a fully-parsed AST. `rendered` is for text the port
 * wrote itself: it drops attribute warnings and keeps `%` node names.
 * @see lib/cgraph/grammar.y:startgraph, endgraph
 */
export function buildFromAst(ast: ParsedGraph, rendered = false): Graph {
  let kind: GraphKind;
  if (ast.directed && ast.strict) kind = 'strict-directed';
  else if (ast.directed) kind = 'directed';
  else if (ast.strict) kind = 'strict-undirected';
  else kind = 'undirected';
  // ast.id is null for a nameless root (`digraph {`) and '' for an explicit
  // empty name (`digraph "" {`); only the former is anonymous in cgraph (→ `%1`).
  // An html-like root name (`digraph <h g> {`) is plain text: the lexer interns
  // it with agstrdup_html before the graph exists, so agopen's idmap finds no
  // html ref in the new graph's dictionary and copies it as text. Node and
  // subgraph names are interned in the graph and keep the flag.
  // @see lib/cgraph/scan.l:endstr_html; lib/cgraph/id.c:idmap; lib/cgraph/refstr.c:agstrdup
  // A root name that starts with LOCALNAMEPREFIX is anonymous as well
  // (agmapnametoid), so it is stored as a nameless root is.
  const rootName = ast.id != null && isHtmlValue(ast.id) ? htmlValueContent(ast.id) : ast.id;
  const local = rootName != null && isLocalName(rootName);
  const graph = new Graph(local ? '' : rootName ?? '', kind, rootName == null || local);
  // The graph took id 1 when it was made. A LOCALNAMEPREFIX root records it
  // under its name as text (aginternalmapinsert's agstrdup finds no html ref
  // either): a later `subgraph "%x"` finds the id of a root `<%x>`, and
  // `subgraph <%x>` does not. A root named `""` is named and takes no id.
  // @see lib/cgraph/graph.c:agopen, lib/cgraph/id.c:idmap
  if (local) graph.ids.insert('graph', rootName, ANONYMOUS_ROOT_ID);
  const processor = new StmtProcessor(new NodeRegistry(rendered), new EdgeIndex(graph, rendered), rendered);
  buildGraph(ast.stmts, graph, graph, ast.directed, processor);
  // From here on agnameof prints `%<id>` for a local name.
  // @see lib/cgraph/grammar.y:endgraph
  graph.ids.clearLocalNames();
  return graph;
}

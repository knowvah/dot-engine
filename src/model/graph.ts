// SPDX-License-Identifier: EPL-2.0

/**
 * TypeScript port of Agraph_t from lib/cgraph/cgraph.h.
 *
 * @see lib/cgraph/cgraph.h:Agraph_s
 * @see lib/cgraph/cgraph.h:Agdesc_s
 */

import { AttrMap } from './attr-map.js';
import type { Edge } from './edge.js';
import type { Node } from './node.js';
import { type GraphInfo, makeGraphInfo } from './graphInfo.js';
import { IdMap } from './id-map.js';

/**
 * Describes the kind of graph, corresponding to the Agdesc_t descriptor
 * fields `directed` and `strict` in the C implementation.
 *
 * @see lib/cgraph/cgraph.h:Agdesc_s
 * @see lib/cgraph/graph.c:Agdirected
 * @see lib/cgraph/graph.c:Agstrictdirected
 * @see lib/cgraph/graph.c:Agundirected
 * @see lib/cgraph/graph.c:Agstrictundirected
 */
export type GraphKind =
  | 'directed'
  | 'undirected'
  | 'strict-directed'
  | 'strict-undirected';

/** Whether a graph of this kind is directed. @see lib/cgraph/graph.c:agisdirected */
export function isDirectedKind(kind: GraphKind): boolean {
  return kind === 'directed' || kind === 'strict-directed';
}

/** The object kinds an attribute dictionary exists for. @see lib/cgraph/cgraph.h:Agdatadict_s */
export type AttrKind = 'graph' | 'node' | 'edge';

/**
 * Represents an Agraph_t — a graph or subgraph.
 *
 * In the C implementation Agraph_t holds n_seq/n_id (node dicts), e_seq/e_id
 * (edge dicts), g_seq/g_id (subgraph dicts), parent, root, and a shared
 * Agclos_t. Here we use native TypeScript collections in place of libcdt
 * Dict_t, and the `info` field replaces the agbindrec / GD_* mechanism (AD-1).
 *
 * Nodes are owned by the root graph. Subgraphs hold references to the same
 * Node instances (Subgraph Ownership Semantics, cgraph.md).
 *
 * @see lib/cgraph/cgraph.h:Agraph_s
 */
export class Graph {
  /** Graph name; agnameof equivalent. @see lib/cgraph/cgraph.h:agnameof */
  readonly name: string;

  /**
   * True when the graph was declared with NO name (`digraph {`), as opposed to
   * an explicit empty name (`digraph "" {`). Both store `name === ''`, but
   * cgraph gives the truly-anonymous root the internal id `%1` (agnameof) while
   * the empty-named one keeps `""`. Read through `agNameOf` by the imagemap
   * `<map id/name>`, the neato messages and the dot/xdot writer's header,
   * which prints `digraph {` for an anonymous root and `digraph "" {` for the
   * empty-named one. `name` stays `''` for both.
   * @see lib/cgraph/id.c:idmap (anon → `%1`) ; lib/cgraph/id.c:agnameof
   */
  readonly anonymous: boolean;

  /**
   * Directed/strict classification; mirrors Agdesc_t.directed and
   * Agdesc_t.strict. @see lib/cgraph/cgraph.h:Agdesc_s
   */
  readonly kind: GraphKind;

  /**
   * Node set in insertion order, keyed by name.
   * Mirrors Agraph_t.n_seq (sequence dict) merged with n_id access.
   * @see lib/cgraph/cgraph.h:Agraph_s
   */
  nodes: Map<string, Node>;

  /**
   * All edges owned by this graph (root graph only for ownership; subgraphs
   * reference a subset). Mirrors Agraph_t.e_seq.
   * @see lib/cgraph/cgraph.h:Agraph_s
   */
  edges: Edge[];

  /**
   * Named subgraphs, keyed by name. Mirrors Agraph_t.g_seq/g_id.
   * @see lib/cgraph/cgraph.h:Agraph_s
   */
  subgraphs: Map<string, Graph>;

  /**
   * String attributes (agget/agset equivalents).
   * Replaces the Agattr_t / Agsym_t machinery for simple key-value access.
   * @see lib/cgraph/cgraph.h:Agattr_s ; lib/cgraph/attr.c:agattrrec
   */
  attrs: AttrMap;

  /**
   * Default attributes applied to all nodes in this graph scope: its own `node`
   * dictionary. The `parent` chain is C's dictionary view.
   * @see lib/cgraph/attr.c:agdatadict, agmakedatadict
   */
  nodeDefaults: AttrMap;

  /** Default attributes applied to all edges in this graph scope. */
  edgeDefaults: AttrMap;

  /**
   * Snapshot of the enclosing graphs' graph-attribute defaults (this graph ->
   * root, inner wins) the PARSER captured when this subgraph was opened. Graph
   * attributes set on an ancestor AFTER this subgraph was created are not
   * included, as agmakeattrs copies when agopen1 opens the subgraph. Used for
   * order-correct label/font inheritance (e.g. a root `label=` declared after a
   * cluster must NOT apply to that cluster). Undefined on the root graph and on
   * a subgraph made by `agsubg` (cgraph-ops.ts), which seeds `attrs` at once.
   * @see lib/cgraph/subg.c:agsubg
   * @see lib/cgraph/attr.c:agmakeattrs
   */
  graphDefaultsSnapshot?: AttrMap;

  /**
   * Keys in `attrs` seeded by agmakeattrs rather than declared in this scope:
   * every copied value the scope did not set. The parser seeds from
   * `graphDefaultsSnapshot` after the body (`agmakeattrsAround`); `agsubg`
   * seeds when it makes the subgraph (`agmakeattrs` in cgraph-ops.ts).
   * cgraph distinguishes these structurally — a seeded value is inherited
   * through the dict view and has no local symbol, while a local declaration
   * creates one even when its value equals the inherited value — so the
   * serializer needs the provenance to decide what write_dict would print.
   * Undefined on the root graph and on any scope that seeded nothing.
   * @see lib/cgraph/attr.c:agmakeattrs
   * @see lib/cgraph/write.c:write_dict
   */
  seededAttrs?: Set<string>;

  /**
   * Graph-attribute keys this subgraph holds a local symbol for without having
   * declared them: `unviewsubgraphsattr` gives each direct subgraph one, with
   * its current value, when the parent updates its own symbol. The value is
   * the `attrs` entry (absent for the empty default). A subgraph opened in
   * this one later copies that value, not a nearer ancestor's newer one.
   * Undefined on the root and on a subgraph that was never pinned.
   * @see lib/cgraph/attr.c:unviewsubgraphsattr
   */
  pinnedAttrs?: Set<string>;

  /**
   * Graph-attribute keys whose root dict symbol carries `print`: the keys an
   * attribute statement in the ROOT graph's own body listed. write_dict prints
   * the root's empty value only for such a key, and drops a subgraph's empty
   * value only when the symbol it would inherit is such a root symbol, itself
   * empty. No other symbol ever carries the flag. Root only; undefined when
   * the root's body declared no graph attribute.
   * @see lib/cgraph/grammar.y:attrstmt (`if (S->g == G) sym->print = true`)
   * @see lib/cgraph/write.c:write_dict
   */
  printGraphAttrs?: Set<string>;

  // Code review: Graph is exported as a type, so these parser fields are visible to consumers.
  // Revisit if its field set is declared stable.
  /** `printGraphAttrs` for `node [...]` statements in the root's own body. Root only. */
  printNodeAttrs?: Set<string>;

  /** `printGraphAttrs` for `edge [...]` statements in the root's own body. Root only. */
  printEdgeAttrs?: Set<string>;

  /**
   * The attribute names the input first wrote as `<...>`, per kind. C finds a
   * symbol by the text of its name, so `attrs` is keyed by that text; only the
   * printed name shows the brackets. Root only; undefined when there are none.
   * @see lib/cgraph/attr.c:agnewsym (`sym->name`)
   */
  htmlAttrNames?: Partial<Record<AttrKind, Set<string>>>;

  /**
   * Layout-engine info; replaces GD_* macros via agbindrec (AD-1).
   * @see lib/cgraph/cgraph.h:agbindrec
   */
  info: GraphInfo;

  /**
   * Immediate parent graph. null for root graphs.
   * @see lib/cgraph/cgraph.h:Agraph_s
   */
  parent: Graph | null;

  /**
   * Root (main) graph. Self-referential for root graphs;
   * points up for subgraphs.
   * @see lib/cgraph/cgraph.h:Agraph_s
   */
  root: Graph;

  /**
   * Subgraph sequence number (AGSEQ). A global counter on the root, assigned
   * at creation in source order, counting anonymous subgraphs. The root keeps
   * the default 0 (par == NULL never calls agnextseq). Consumed by getObjId to
   * emit cluster ids `clust<seq>`.
   * @see lib/cgraph/cgraph.h:AGSEQ
   * @see lib/cgraph/graph.c:agopen (AGSEQ(g) = agnextseq(par, AGRAPH))
   */
  seq = 0;

  /**
   * Root-only counter mirroring `clos->seq[AGRAPH]`: the running maximum AGSEQ
   * handed out to subgraphs. Meaningful only on the root graph; `assignSubgSeq`
   * pre-increments it. Other graphs leave it at 0.
   * @see lib/cgraph/graph.c:agnextseq (++clos->seq[AGRAPH])
   */
  subgSeqCounter = 0;

  /** The root's {@link ids}, made on first use; unset on every other graph. */
  private rootIds: IdMap | undefined;

  /**
   * The ids of nameless objects and the recorded local names of this hierarchy.
   * One map serves all its graphs, as they share one `clos`.
   * @see lib/cgraph/cgraph.h:Agclos_s
   */
  get ids(): IdMap {
    return (this.root.rootIds ??= new IdMap());
  }

  /**
   * Names of graph attributes (AGRAPH) declared anywhere in this hierarchy —
   * the port's stand-in for cgraph's `Agsym_t` symbol table. Populated on the
   * ROOT only, at parse time, whenever a graph attribute is assigned on any
   * (sub)graph: setting `ordering=out` on a subgraph declares "ordering"
   * graph-wide with an empty default, so `agGraphAttr(root, "ordering")` returns
   * `""` (not undefined) — mirroring `agfindgraphattr`/`late_string`. Read via
   * `agGraphAttr` (model/cgraph-ops.ts); empty on non-root graphs.
   * @see lib/cgraph/attr.c:agattr (graph-wide declaration, "" default)
   */
  declaredGraphAttrs: Set<string> = new Set();

  /** @see lib/cgraph/graph.c:agopen */
  constructor(name: string, kind: GraphKind, anonymous = false) {
    this.name = name;
    this.anonymous = anonymous;
    this.kind = kind;
    this.nodes = new Map();
    this.edges = [];
    this.subgraphs = new Map();
    this.attrs = new AttrMap();
    this.nodeDefaults = new AttrMap();
    this.edgeDefaults = new AttrMap();
    this.info = makeGraphInfo();
    this.parent = null;
    this.root = this;
    // agopen maps a nameless root before anything else, so it takes the first
    // id and the first nameless subgraph of `digraph {` is `%3`.
    if (anonymous) this.ids.nextAnonId();
  }
}

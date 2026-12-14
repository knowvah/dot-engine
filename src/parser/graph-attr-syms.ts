// SPDX-License-Identifier: EPL-2.0
/**
 * The builder's model of cgraph's attribute symbols: which graphs hold a local
 * dict symbol for a key, which symbols carry `print`, and what a subgraph
 * copies when it opens.
 * @see lib/cgraph/attr.c
 */
import type { AttrKind, Graph } from '../model/graph.js';
import { agwarningf } from '../common/agerr.js';
import { isHtmlValue, textOf } from '../common/html-string.js';
import { hasLocalGraphSym, PROTO_NODE_DEFAULTS } from '../model/cgraph-ops.js';
import type { AttrPair } from './ast.js';

/** The pseudo-attribute that names an edge. @see lib/cgraph/grammar.y:Key */
export const EDGE_KEY = 'key';

/** The attribute only a root graph may hold. @see lib/cgraph/attr.c:setattr */
const LAYOUT = 'layout';

/**
 * The names the parse has declared, per kind. C looks a symbol up by the text
 * of its name (`strcmp`), so `<b>` and `b` are one attribute; the symbol keeps
 * the string of the statement that declared it, and write.c prints that one. The
 * root's copy of ProtoGraph declared a node's `label` before any statement.
 * @see lib/cgraph/attr.c:agdictsym, agnewsym
 * @see lib/cgraph/grammar.y:bindattrs
 */
export class SymNames {
  private readonly seen: Record<AttrKind, Set<string>> = {
    graph: new Set(), node: new Set(PROTO_NODE_DEFAULTS.keys()), edge: new Set(),
  };

  /**
   * `pairs` keyed by the text of each name, declaring the new ones on `root`. An
   * edge's `key` is left out: it is no attribute, in an edge statement and in
   * `edge [...]` alike.
   */
  bind(pairs: readonly AttrPair[], kind: AttrKind, root: Graph): AttrPair[] {
    const bound: AttrPair[] = [];
    for (const pair of pairs) {
      const key = textOf(pair.key);
      if (kind === 'edge' && key === EDGE_KEY) continue;
      this.declare(pair.key, kind, root);
      bound.push(key === pair.key ? pair : { ...pair, key });
    }
    return bound;
  }

  /** Declare the attribute `name`, html mark included, if its text is new. */
  declare(name: string, kind: AttrKind, root: Graph): void {
    const key = textOf(name);
    if (this.seen[kind].has(key)) return;
    this.seen[kind].add(key);
    if (isHtmlValue(name)) ((root.htmlAttrNames ??= {})[kind] ??= new Set()).add(key);
  }
}

/**
 * The name an edge statement gives its edges: the value of its last `key`, html
 * mark included, or null. @see lib/cgraph/grammar.y:endedge
 */
export function keyOf(pairs: readonly AttrPair[]): string | null {
  let name: string | null = null;
  for (const pair of pairs) if (textOf(pair.key) === EDGE_KEY) name = pair.value;
  return name;
}

/**
 * `setattr`'s complaint when a subgraph updates a local `layout` symbol, of any
 * kind. `quiet` is for the port's own second parse of text it wrote, which C
 * does not do.
 * @see lib/cgraph/attr.c:setattr
 */
function warnLayoutUpdate(g: Graph, key: string, quiet: boolean): void {
  if (quiet || g.parent === null || key !== LAYOUT) return;
  agwarningf('layout attribute is invalid except on the root graph');
}

/**
 * Record a graph-attribute declaration in `g`, before its value is stored.
 *
 * `setattr` has three branches. A scope that already holds a symbol for the key
 * updates it, which first pins its direct subgraphs: the root does for any
 * declared key, and so does the first declarer, because bindattrs declares an
 * unknown key empty before attrstmt sets the value. A key another graph
 * declared gives this scope a new local symbol and pins nothing. Either way the
 * scope holds its own symbol afterwards, so the key is no longer a seeded one.
 * In the root's own body the symbol also gets `print`.
 * @see lib/cgraph/attr.c:setattr (AGRAPH)
 * @see lib/cgraph/grammar.y:attrstmt
 */
export function declareGraphAttr(g: Graph, key: string, quiet: boolean): void {
  if (g.parent === null) (g.printGraphAttrs ??= new Set()).add(key);
  const first = !g.root.declaredGraphAttrs.has(key);
  if (first) g.root.declaredGraphAttrs.add(key);
  if (first || hasLocalGraphSym(g, key)) {
    warnLayoutUpdate(g, key, quiet);
    pinSubgraphsAttr(g, key);
  }
  g.seededAttrs?.delete(key);
}

/**
 * Record a `node [...]` or `edge [...]` default in `g`, before its value is
 * stored. Only the update branch has an effect here: a first declaration puts
 * its empty symbol in the root's dictionary, not in the subgraph's.
 * @see lib/cgraph/attr.c:setattr (AGNODE, AGEDGE)
 * @see lib/cgraph/grammar.y:attrstmt
 */
export function declareObjDefault(g: Graph, kind: 'node' | 'edge', key: string, quiet: boolean): void {
  const defaults = kind === 'node' ? g.nodeDefaults : g.edgeDefaults;
  if (defaults.has(key)) warnLayoutUpdate(g, key, quiet);
  if (g.parent === null) markPrinted(g, kind, key);
}

/** Give the root's symbol `print`. @see lib/cgraph/grammar.y:attrstmt */
function markPrinted(root: Graph, kind: 'node' | 'edge', key: string): void {
  if (kind === 'node') (root.printNodeAttrs ??= new Set()).add(key);
  else (root.printEdgeAttrs ??= new Set()).add(key);
}

/**
 * Give each direct subgraph of `parent` with no local symbol for `key` one
 * holding its current value: `parent` is about to update its own symbol.
 * The value stays in the subgraph's `attrs` (absent for the empty default).
 * @see lib/cgraph/attr.c:unviewsubgraphsattr
 */
function pinSubgraphsAttr(parent: Graph, key: string): void {
  for (const sub of parent.subgraphs.values()) {
    if (!hasLocalGraphSym(sub, key)) (sub.pinnedAttrs ??= new Set()).add(key);
  }
}

/**
 * The graph-attribute values a subgraph opening in `scope` copies: for each
 * key, the `defval` of the nearest local symbol on the dict view scope ->
 * root, which is what `agmakeattrs` iterates. A graph's value for a key it
 * holds a symbol for is its `attrs` entry (absent: the empty default, which
 * the copy leaves out). Until a subgraph is re-opened these are the current
 * values of the enclosing graphs; a re-opened one may hold a seeded value
 * that a nearer symbol above it overrides, or a pin that hides a later one.
 * Snapshotted when a subgraph opens so an ancestor attribute set LATER in
 * statement order does not retroactively apply (DOT's order-sensitive defaults).
 * @see lib/cgraph/attr.c:agmakeattrs
 */
function effectiveGraphDefaults(scope: Graph): Map<string, string> {
  const eff = new Map<string, string>();
  const found = new Set<string>();
  const take = (g: Graph, key: string): void => {
    if (found.has(key)) return;
    found.add(key);
    const v = g.attrs.get(key);
    if (v !== undefined) eff.set(key, v);
  };
  for (let g: Graph | null = scope; g !== null; g = g.parent) {
    for (const key of g.attrs.keys()) {
      if (g.seededAttrs?.has(key) !== true) take(g, key);
    }
    for (const key of g.pinnedAttrs ?? []) take(g, key);
  }
  return eff;
}

/**
 * What a new subgraph's attribute record copies. C's `agmakeattrs` runs when
 * the subgraph opens and fills the whole record from the parent's dictionary
 * view; here the values are snapshotted at that point, `body` runs, and each
 * key the body did not set is then seeded into the subgraph's own `attrs`.
 *
 * The snapshot keeps a later ancestor `graph [label=...]` from applying to this
 * subgraph. Seeding, unlike a read of the snapshot, survives every copy that
 * takes `attrs` alone (the layout's cluster rebuilds, dot's pack projection),
 * and every `agget(subg, ...)` reads it: the label family (do_graph_label),
 * `cluster` (is_a_cluster), `ordering`, `rank` and the rest. `seededAttrs`
 * records the keys, because a copied value has no local symbol: write_dict
 * must not print it, while a local declaration prints even when it equals the
 * inherited value.
 * @see lib/cgraph/attr.c:agraphattr_init, agmakeattrs
 */
export function agmakeattrs(parent: Graph, sg: Graph, body: () => void): void {
  const snapshot = effectiveGraphDefaults(parent);
  sg.graphDefaultsSnapshot = snapshot;
  body();
  for (const [key, v] of snapshot) {
    if (sg.attrs.has(key)) continue;
    sg.attrs.set(key, v);
    (sg.seededAttrs ??= new Set()).add(key);
  }
}

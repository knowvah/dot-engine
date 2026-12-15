// SPDX-License-Identifier: EPL-2.0

/**
 * Faithful TypeScript port of the cgraph subgraph/node operations needed by
 * later layout passes (e.g. dot's newrank fill_ranks, which creates a
 * `_new_rank` subgraph and adds anonymous placeholder nodes).
 *
 * Nodes are owned by the root graph and keyed by name in each graph's
 * `nodes` Map; subgraph membership is presence in that subgraph's `nodes`
 * Map. A node in a subgraph is a member of every enclosing graph up to and
 * including root (Subgraph Ownership Semantics).
 *
 * @see lib/cgraph/node.c
 * @see lib/cgraph/subg.c
 */

import { AttrMap } from './attr-map.js';
import type { Graph } from './graph.js';
import { Graph as GraphClass } from './graph.js';
import { Node } from './node.js';
import { textOf } from '../common/html-string.js';

/**
 * The C anonymous-name prefix LOCALNAMEPREFIX ('%'); an object with no
 * external name has `agnameof` synthesize "%<id>".
 * @see lib/cgraph/cghdr.h:LOCALNAMEPREFIX
 * @see lib/cgraph/id.c:agnameof
 */
export const LOCALNAMEPREFIX = '%';

/** dot's synthesized AGNODE `label` default. @see lib/common/const.h:NODENAME_ESC */
export const NODENAME_ESC = '\\N';

/**
 * ProtoGraph's `node` dictionary, which every new root copies: `label="\N"` and
 * nothing else. So `label` is declared, under its plain name, before any input.
 * @see lib/cgraph/attr.c:agcopydict ; lib/gvc/gvc.c:gvContext ; lib/common/input.c:graph_init
 */
export const PROTO_NODE_DEFAULTS: ReadonlyMap<string, string> = new Map([['label', NODENAME_ESC]]);

/**
 * True when cgraph maps `name` as a local (anonymous) name: its text, html or
 * not, starts with LOCALNAMEPREFIX.
 * @see lib/cgraph/id.c:agmapnametoid (`str[0] != LOCALNAMEPREFIX`)
 */
export function isLocalName(name: string): boolean {
  return textOf(name).startsWith(LOCALNAMEPREFIX);
}

/**
 * cgraph's id for the first anonymous object, which an anonymous root graph is
 * (agopen maps its NULL name first; idmap hands out odd ids from 1).
 * @see lib/cgraph/id.c:idmap
 */
export const ANONYMOUS_ROOT_ID = 1;

/**
 * What `agnameof` takes here: a graph, or a node (an edge prints through its ends).
 * A node is asked for these two members only, so a caller may pass a record in
 * place of a virtual node, which has no name of its own (`installInRank`).
 */
type NamedObj = Graph | Pick<Node, 'name' | 'root'>;

/**
 * The name of a graph or a node as `agnameof` returns it: its own name, or
 * `%<id>` for a nameless one. A message or a label that names several objects
 * takes them from {@link agNamesOf}. The port stores `''` for an anonymous root (dot/xdot
 * re-serialization must not print the `%` name), so it is restored here.
 * An anonymous subgraph already carries its `%N` name (the parser allocates
 * it), so only the root needs restoring; the dot writer passes either, and
 * the neato message sites pass the root, as C's do. An html name is read as its
 * text: the stored name keeps the mark as the object's identity (C compares
 * refstrs), and a writer that asks `aghtmlstr` of the name reads `obj.name`.
 * @see lib/cgraph/id.c:agnameof
 */
export function agNameOf(obj: NamedObj): string {
  return obj instanceof GraphClass && obj.anonymous ? `${LOCALNAMEPREFIX}${ANONYMOUS_ROOT_ID}` : textOf(obj.name);
}

/**
 * Whether `agnameof` finds no text for the object and prints its id: it has no
 * name, or the end of the parse dropped the `%` name the input gave it. A built
 * graph keeps its `%` names.
 * @see lib/cgraph/id.c:agnameof, idprint ; lib/cgraph/imap.c:aginternalmapprint
 */
export function hasStaticName(obj: NamedObj): boolean {
  if (obj instanceof GraphClass && obj.anonymous) return true;
  const kind = obj instanceof GraphClass ? 'graph' : 'node';
  return obj.name.startsWith(LOCALNAMEPREFIX) && !obj.root.ids.holds(kind, obj.name);
}

/**
 * The names of several objects in one C call, in the order of its arguments.
 * `agnameof` writes `%<id>` into one static buffer and returns that buffer, so
 * two such names read the same when the call uses them: the last one's.
 * @see lib/cgraph/id.c:agnameof (`static char buf[32]`)
 */
// Code review: agNamesOf assumes C call arguments are evaluated left to right (the
// clang/arm64 order of the carried oracle, ADR-0006); C leaves the order unspecified, so
// a gcc x86-64 dot may print the other object's %<id> twice. Revisit if the oracle's
// platform or compiler changes.
export function agNamesOf<T extends NamedObj[]>(...objs: T): { [K in keyof T]: string } {
  let buf = '';
  for (const obj of objs) if (hasStaticName(obj)) buf = agNameOf(obj);
  return objs.map((obj) => (hasStaticName(obj) ? buf : agNameOf(obj))) as { [K in keyof T]: string };
}

/**
 * Whether `agnameof` gives a `%` local name: a nameless root (`%1`), a nameless
 * subgraph (the parser names it `%N`), or a name that itself starts with `%`. A
 * graph named `""` is named.
 * @see lib/cgraph/write.c:is_anonymous ; lib/cgraph/id.c:idmap
 */
export function isAnonymous(g: Graph): boolean {
  return agNameOf(g).startsWith(LOCALNAMEPREFIX);
}

/**
 * Allocate a fresh node id unique within `root.nodes`. Mirrors C's
 * agnextseq reservation: at layout time the per-parse
 * NodeRegistry counter is unavailable, so derive (max existing root id) + 1.
 * @see lib/cgraph/node.c:agnextseq
 */
function freshNodeId(root: Graph): number {
  let max = -1;
  for (const n of root.nodes.values()) {
    if (n.id > max) max = n.id;
  }
  return max + 1;
}

/**
 * The name of a new nameless node: `%<id>`. The port keys nodes by name, so an
 * id whose text an API caller already used as a name is passed over.
 * @see lib/cgraph/id.c:agmapnametoid, agnameof
 */
function freshAnonNodeName(root: Graph): string {
  let name: string;
  do name = `${LOCALNAMEPREFIX}${root.ids.nextAnonId()}`;
  while (root.nodes.has(name));
  return name;
}

/**
 * Create-or-get a node by name on the root graph. When `name` is null/empty,
 * mint a fresh anonymous node named "%<id>" after the next anonymous id. When
 * `create` is false and a named node is absent, returns null. A new name that
 * starts with LOCALNAMEPREFIX is recorded in the id map, so it keeps its text.
 *
 * Unlike the C agnode (which keys by id), this port keys nodes by name in
 * `Graph.nodes`; node creation always installs into the root graph.
 *
 * @see lib/cgraph/node.c:agnode
 */
export function agnode(
  g: Graph,
  name: string | null,
  create: boolean,
): Node | null {
  const root = g.root;
  if (name !== null && name !== '') {
    const existing = root.nodes.get(name);
    if (existing !== undefined) return existing;
    if (!create) return null;
    if (isLocalName(name)) root.ids.localId('node', name, true);
    const node = new Node(freshNodeId(root), name, root);
    root.nodes.set(name, node);
    return node;
  }
  if (!create) return null;
  const anonName = freshAnonNodeName(root);
  const node = new Node(freshNodeId(root), anonName, root);
  root.nodes.set(anonName, node);
  return node;
}

/**
 * Assign a subgraph its AGSEQ from the root-level counter, mirroring
 * `agnextseq(par, AGRAPH)` in agopen: pre-increment `clos->seq[AGRAPH]` (stored
 * on the root as `subgSeqCounter`) and record it on the subgraph. Call once,
 * only when the subgraph is first created.
 *
 * @see lib/cgraph/graph.c:agopen (AGSEQ(g) = agnextseq(par, AGRAPH))
 * @see lib/cgraph/graph.c:agnextseq
 */
export function assignSubgSeq(parent: Graph, sg: Graph): void {
  sg.seq = ++parent.root.subgSeqCounter;
}

/**
 * Create-or-get a named subgraph under `parent`. On create, sets the new
 * graph's `parent`/`root`, assigns its AGSEQ, copies the graph attribute
 * values `parent` holds now (agopen1 -> agraphattr_init -> agmakeattrs), and
 * registers it in `parent.subgraphs`. A found subgraph keeps the values it
 * copied when it was made, as `agfindsubg_by_id` returns before `localsubg`.
 * Returns null when `create` is false and the subgraph is absent. A new name
 * that starts with LOCALNAMEPREFIX is recorded in the id map.
 *
 * @see lib/cgraph/subg.c:agsubg
 * @see lib/cgraph/subg.c:localsubg
 * @see lib/cgraph/graph.c:agopen1
 */
export function agsubg(
  parent: Graph,
  name: string,
  create: boolean,
): Graph | null {
  const existing = parent.subgraphs.get(name);
  if (existing !== undefined) return existing;
  if (!create) return null;
  if (isLocalName(name)) parent.root.ids.localId('graph', name, true);
  const subg = new GraphClass(name, parent.kind);
  subg.parent = parent;
  subg.root = parent.root;
  assignSubgSeq(parent, subg);
  agmakeattrs(parent, subg);
  parent.subgraphs.set(name, subg);
  return subg;
}

/**
 * Lookup or insert node `n` in subgraph `g`, recursively installing it into
 * every enclosing graph up to and including root. Returns null if `n` does
 * not belong to `g`'s root. Mirrors the parser's enclosing-graph membership
 * loop (builder.ts processNodeStmt).
 *
 * @see lib/cgraph/node.c:agsubnode
 */
export function agsubnode(g: Graph, n: Node, create: boolean): Node | null {
  if (g.root !== n.root) return null;
  const existing = g.nodes.get(n.name);
  if (existing !== undefined) return existing;
  if (!create) return null;
  const par = g.parent;
  if (par !== null) {
    agsubnode(par, n, create);
  }
  g.nodes.set(n.name, n);
  return n;
}

/**
 * Remove node `n` from graph `g` and every enclosing graph up to and
 * including root (its member graphs). Mirrors agdelnode's image removal
 * applied across the graph and its ancestors.
 *
 * @see lib/cgraph/node.c:agdelnode
 */
export function agdelnode(g: Graph, n: Node): void {
  for (let cur: Graph | null = g; cur !== null; cur = cur.parent) {
    cur.nodes.delete(n.name);
  }
}

/**
 * Remove subgraph `sg` from `parent.subgraphs`. Mirrors agdelsubg, which
 * only deletes the entry in the parent's subgraph dict.
 *
 * @see lib/cgraph/subg.c:agdelsubg
 */
export function agdelsubg(parent: Graph, sg: Graph): void {
  parent.subgraphs.delete(sg.name);
}

/**
 * Faithful `agxget` for a graph attribute, mirroring C's
 * `late_string(g, agfindgraphattr(g, name), NULL)`:
 * - returns `g`'s explicit value if set;
 * - else, if `name` was declared graph-wide (set on any (sub)graph at parse
 *   time → present in `root.declaredGraphAttrs`), returns the empty-string
 *   default `""` (cgraph's agsafeset default);
 * - else returns `undefined` (the attribute symbol does not exist).
 *
 * The `undefined` vs `""` distinction is load-bearing: e.g. `ordered_edges`
 * treats a non-NULL (incl. empty) value as "graph ordering present, do not
 * recurse into subgraphs". A subgraph-scoped `ordering=out` therefore yields
 * `""` at the root, so the root no-ops it exactly as C does.
 * @see lib/cgraph/attr.c:agxget, agattrsym, getattr ; lib/common/utils.c:late_string
 */
export function agGraphAttr(g: Graph, name: string): string | undefined {
  const own = g.attrs.get(name);
  if (own !== undefined) return own;
  return g.root.declaredGraphAttrs.has(name) ? '' : undefined;
}

/**
 * `agxset` on a graph: set the value, and give the graph a local symbol for it,
 * so a value agmakeattrs copied from the parent (seeded by the parser or by
 * `agsubg`) stops being an inherited one. No layout warning and no pin of the
 * graph's subgraphs, as in C: those sit only in setattr's update of an existing
 * local symbol (attr.c:266-271). agxset_ never calls setattr, and agsafeset
 * calls it (through agattr) only for a key no graph on the view declares,
 * which takes the new-global-definition branch instead.
 * @see lib/cgraph/attr.c:agxset_ (`hdr->tag.objtype == AGRAPH`), agsafeset
 */
export function agxsetGraph(g: Graph, name: string, value: string): void {
  g.attrs.set(name, value);
  g.seededAttrs?.delete(name);
}

/**
 * Whether `g` holds a local dict symbol for graph attribute `key`. The root
 * holds every declared key (a global definition goes into its dict); a
 * subgraph holds the keys it declared and the ones it was pinned with. A
 * seeded value is inherited through the dict view and has no symbol.
 * @see lib/cgraph/attr.c:aglocaldictsym
 */
export function hasLocalGraphSym(g: Graph, key: string): boolean {
  if (g.parent === null) return g.declaredGraphAttrs.has(key);
  if (g.pinnedAttrs?.has(key) === true) return true;
  return g.attrs.has(key) && g.seededAttrs?.has(key) !== true;
}

/**
 * The graph attributes of `g` that have a local dict symbol: `attrs` without
 * the keys the builder seeded from the parent, unless the parent's later update
 * pinned them here. Writers that copy a subgraph's own attributes use it, as
 * `write_dict` prints local symbols only.
 * @see lib/cgraph/attr.c:aglocaldictsym, unviewsubgraphsattr
 */
export function localGraphAttrs(g: Graph): Map<string, string> {
  // Code review: localGraphAttrs returns a plain Map, so .get yields the
  // html-marked string. Revisit if a reader calls .get on it for a key that
  // can hold an html value.
  const local = new Map(g.attrs);
  for (const key of g.seededAttrs ?? []) if (g.pinnedAttrs?.has(key) !== true) local.delete(key);
  return local;
}

/**
 * The graph-attribute values a subgraph opening in `scope` copies: for each
 * key, the `defval` of the nearest local symbol on the dict view scope ->
 * root, which is what `agmakeattrs` iterates. A graph's value for a key it
 * holds a symbol for is its `attrs` entry (absent: the empty default, which
 * the copy leaves out). Until a subgraph is re-opened these are the current
 * values of the enclosing graphs; a re-opened one may hold a seeded value
 * that a nearer symbol above it overrides, or a pin that hides a later one.
 * The parser snapshots them when a subgraph opens so an ancestor attribute set
 * LATER in statement order does not retroactively apply (DOT's order-sensitive
 * defaults).
 * @see lib/cgraph/attr.c:agmakeattrs
 */
export function effectiveGraphDefaults(scope: Graph): AttrMap {
  const eff = new AttrMap();
  const found = new Set<string>();
  const take = (g: Graph, key: string): void => {
    if (found.has(key)) return;
    found.add(key);
    const v = g.attrs.getRaw(key);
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
 * Seed each key of `values` that `sg` does not hold into `sg.attrs`, and record
 * it in `seededAttrs`: a copied value has no local symbol, so write_dict must
 * not print it, while a local declaration prints even when it equals the
 * inherited value.
 * @see lib/cgraph/attr.c:agmakeattrs
 */
export function seedGraphAttrs(sg: Graph, values: ReadonlyMap<string, string>): void {
  for (const [key, v] of values) {
    if (sg.attrs.has(key)) continue;
    sg.attrs.set(key, v);
    (sg.seededAttrs ??= new Set()).add(key);
  }
}

/**
 * Fill a new subgraph's attribute record from the dict view of `context`, its
 * parent: every graph attribute value visible there. Seeding, unlike a read of
 * a snapshot, survives every copy that takes `attrs` alone (the layout's
 * cluster rebuilds, dot's pack projection), and every `agget(subg, ...)` reads
 * it: the label family (do_graph_label), `cluster` (is_a_cluster), `ordering`,
 * `rank` and the rest.
 * @see lib/cgraph/attr.c:agmakeattrs, agraphattr_init
 */
export function agmakeattrs(context: Graph, sg: Graph): void {
  seedGraphAttrs(sg, effectiveGraphDefaults(context));
}

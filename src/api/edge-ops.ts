// SPDX-License-Identifier: EPL-2.0

/**
 * Safe edge-creation helper — the `agedge` equivalent for programmatic graph
 * construction. Mirrors the parser's dual-list insertion and adds the
 * strict-graph deduplication mandated by cgraph.
 *
 * @see lib/cgraph/edge.c:agedge
 */

import type { Graph } from '../model/graph.js';
import type { Node } from '../model/node.js';
import { Edge } from '../model/edge.js';
import { isLocalName } from '../model/cgraph-ops.js';
import { invalidArgType } from '../errors.js';

/**
 * Argument check shared by the /api entry points: a non-null object.
 * @internal
 */
export function requireObject(param: string, v: unknown): void {
  if (typeof v !== 'object' || v === null) {
    throw invalidArgType(param, 'object', v);
  }
}

/** @see lib/cgraph/cgraph.h:agisundirected */
function isUndirected(g: Graph): boolean {
  const k = g.root.kind;
  return k === 'undirected' || k === 'strict-undirected';
}

/** @see lib/cgraph/cgraph.h:agisstrict */
function isStrict(g: Graph): boolean {
  const k = g.root.kind;
  return k === 'strict-directed' || k === 'strict-undirected';
}

/**
 * Probe root.edges for an existing (tail,head) pair.
 * For undirected graphs, (h,t) matches (t,h) — mirrors the C wildcard
 * key probe in ok_to_make_edge / agedge pre-creation check.
 * @see lib/cgraph/edge.c:ok_to_make_edge
 */
function findExistingEdge(
  root: Graph,
  tail: Node,
  head: Node,
  undirected: boolean,
): Edge | null {
  for (const e of root.edges) {
    if (e.tail === tail && e.head === head) return e;
    if (undirected && e.tail === head && e.head === tail) return e;
  }
  return null;
}

/**
 * Insert edge into root.edges and walk the subgraph chain toward root,
 * adding the edge (and its endpoint nodes) to every enclosing graph.
 * Mirrors processEdgePair's enclosing-graph loop and installedge.
 * @see lib/cgraph/edge.c:installedge
 * @see src/parser/builder.ts:238-246
 */
function insertEdge(g: Graph, root: Graph, edge: Edge): void {
  root.edges.push(edge);
  edge.graphSeq = root.edges.length;
  for (let cur: Graph | null = g; cur !== null && cur !== root; cur = cur.parent) {
    cur.nodes.set(edge.tail.name, edge.tail);
    cur.nodes.set(edge.head.name, edge.head);
    cur.edges.push(edge);
  }
}

/**
 * Create and insert an edge from `tail` to `head` in graph `g`.
 *
 * In a strict graph, at most one edge between any (tail, head) pair exists
 * (symmetric for undirected). When a match is found the existing edge is
 * returned without modification. This matches C `agedge` with `cflag=1`.
 *
 * Most callers building a graph programmatically should prefer
 * `createGraph().addEdge(...)` (the `GvGraphBuilder` method), which accepts
 * node names or handles. Use this lower-level `addEdge` when you already
 * hold `Graph`/`Node` references — e.g. edges added onto a graph returned by
 * `parse()`.
 *
 * @param g    - Owning graph or subgraph; root derived via `g.root`.
 * @param tail - Source node (AGTAIL). @see lib/cgraph/cgraph.h:AGTAIL
 * @param head - Destination node (AGHEAD). @see lib/cgraph/cgraph.h:AGHEAD
 * @param name - Edge key. Without one the edge is anonymous: its `name` is `''` and it
 *               takes the next anonymous id, as in C. `''` is a key and takes no id.
 *               Ignored for strict-graph dedup (wildcard match).
 *               A key is not looked up: on a graph that is not strict, a second call
 *               with the same ends and key makes a second edge, where C's `agedge`
 *               returns the first (#387).
 * @returns The new (or existing, for strict graphs) edge.
 *
 * @example
 * ```ts
 * import { parse, addEdge } from '@knowvah/dot-engine';
 *
 * const g = parse('digraph { a; b; }');
 * const a = g.nodes.get('a')!;
 * const b = g.nodes.get('b')!;
 * const edge = addEdge(g, a, b, 'ab1');
 * // edge.tail === a, edge.head === b
 * ```
 *
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `g`, `tail` or `head` is not an
 *   object, or `name` is neither undefined nor a string
 * @see lib/cgraph/edge.c:agedge
 */
export function addEdge(
  g: Graph,
  tail: Node,
  head: Node,
  name?: string,
): Edge {
  requireObject('g', g);
  requireObject('tail', tail);
  requireObject('head', head);
  if (name !== undefined && typeof name !== 'string') {
    throw invalidArgType('name', 'string or undefined', name);
  }
  const root = g.root;
  const undirected = isUndirected(g);

  if (isStrict(g)) {
    const existing = findExistingEdge(root, tail, head, undirected);
    if (existing !== null) return existing;
  }

  // Reserve the id as C does: a nameless edge takes one, a `%` key is recorded.
  if (name === undefined) root.ids.nextAnonId();
  else if (isLocalName(name)) root.ids.localId('edge', name, true);
  const edge = new Edge(tail, head, name ?? '');
  insertEdge(g, root, edge);
  return edge;
}

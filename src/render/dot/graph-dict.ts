// SPDX-License-Identifier: EPL-2.0

/**
 * Which default statements agwrite prints for a graph, and which subgraphs it
 * leaves out.
 *
 * C asks these questions of a graph's attribute dictionaries after the layout
 * and the xdot writer stored their values. The port writes first and stores
 * after (json needs that order), so the values to store are laid over the
 * graph's own here. A graph attribute's record value and its local symbol's
 * value are one value: every C function that sets one sets the other.
 *
 * @see lib/cgraph/write.c:write_dict, irrelevant_subgraph
 * @see lib/cgraph/attr.c:agxset_
 */

import type { Graph } from '../../model/graph.js';
import { hasLocalGraphSym, isAnonymous, PROTO_NODE_DEFAULTS } from '../../model/cgraph-ops.js';
import { HTML_STRING_MARK, textOf } from '../../common/html-string.js';
import type { DictEntry } from './dict-entry.js';
import type { StoredGraphAttrs } from './write-back.js';

/** C's `EMPTY` on an attribute value: `""` and `<>` both are. @see lib/cgraph/write.c:EMPTY */
const isEmpty = (value: string): boolean => value === '' || value === HTML_STRING_MARK;

/** One kind's dictionary on every graph of the tree. @see lib/cgraph/attr.c:agdictof */
export interface AttrDict {
  /** The names a graph may hold a local symbol for. */
  names(g: Graph): Iterable<string>;
  /** The value of `g`'s local symbol, or undefined when it has none. */
  local(g: Graph, name: string): string | undefined;
  /** Whether the root's symbol carries `print`. */
  prints(root: Graph, name: string): boolean;
}

/** A graph attribute's value after the layout stored its own: C's `agxget`. */
function recordValue(g: Graph, name: string, stored: StoredGraphAttrs): string {
  return stored.get(g)?.get(name) ?? g.attrs.getRaw(name) ?? '';
}

/** The `graph` dictionaries. A value stored on a graph gives it a local symbol. */
export function graphDict(stored: StoredGraphAttrs): AttrDict {
  const holds = (g: Graph, name: string): boolean =>
    stored.get(g)?.has(name) === true || hasLocalGraphSym(g, name) ||
    (g.parent === null && g.attrs.has(name));
  return {
    names: (g) => new Set([...g.attrs.keys(), ...(g.pinnedAttrs ?? []), ...(stored.get(g)?.keys() ?? [])]),
    local: (g, name) => (holds(g, name) ? recordValue(g, name, stored) : undefined),
    prints: (root, name) => root.printGraphAttrs?.has(name) === true,
  };
}

/**
 * The `node` dictionaries. The root's starts with ProtoGraph's `label="\N"`,
 * which a `node [label=...]` in the root replaces.
 * @see lib/cgraph/attr.c:agcopydict
 */
export const NODE_DICT: AttrDict = {
  names: (g) => (g.parent === null
    ? new Set([...g.nodeDefaults.keys(), ...PROTO_NODE_DEFAULTS.keys()])
    : g.nodeDefaults.keys()),
  local: (g, name) =>
    g.nodeDefaults.getRaw(name) ?? (g.parent === null ? PROTO_NODE_DEFAULTS.get(name) : undefined),
  prints: (root, name) => root.printNodeAttrs?.has(name) === true,
};

/** The `edge` dictionaries. */
export const EDGE_DICT: AttrDict = {
  names: (g) => g.edgeDefaults.keys(),
  local: (g, name) => g.edgeDefaults.getRaw(name),
  prints: (root, name) => root.printEdgeAttrs?.has(name) === true,
};

/**
 * Whether the symbol a local one of `g` hides is empty and carries `print`: the
 * nearest one up the parents. Only a root symbol can carry the flag. When no
 * graph above holds one, the root's is the empty symbol a first declaration in
 * a subgraph made, without `print`.
 * @see lib/cgraph/write.c:write_dict (`psym`)
 */
function hidesPrintedEmpty(g: Graph, name: string, dict: AttrDict): boolean {
  for (let p = g.parent; p !== null; p = p.parent) {
    const value = dict.local(p, name);
    if (value !== undefined) return p.parent === null && isEmpty(value) && dict.prints(p, name);
  }
  return false;
}

/** A symbol write_dict reads. */
interface WalkedSymbol {
  readonly value: string;
  readonly print: boolean;
}

/**
 * The symbols write_dict walks on `g`. Below the top graph it detaches the
 * parent view and sees the local ones. On the top graph the view stays, so a
 * subgraph written by itself shows every symbol its parents hold too, the
 * nearest one for each name.
 * @see lib/cgraph/write.c:write_dict (`dtview`) ; lib/cdt/dtview.c:dtvsearch
 */
function walkedSymbols(g: Graph, top: boolean, dict: AttrDict): ReadonlyMap<string, WalkedSymbol> {
  const symbols = new Map<string, WalkedSymbol>();
  for (let p: Graph | null = g; p !== null; p = top ? p.parent : null) {
    for (const name of dict.names(p)) {
      const value = symbols.has(name) ? undefined : dict.local(p, name);
      if (value !== undefined) symbols.set(name, { value, print: p.parent === null && dict.prints(p, name) });
    }
  }
  return symbols;
}

/**
 * The entries of one default statement of `g`: every symbol walked, except an
 * empty one without `print` that either belongs to the graph being written
 * (`top`) or repeats an empty printed one it would otherwise inherit.
 * @see lib/cgraph/write.c:write_dict
 */
export function dictEntries(g: Graph, top: boolean, dict: AttrDict): DictEntry[] {
  const entries: DictEntry[] = [];
  for (const [name, { value, print }] of walkedSymbols(g, top, dict)) {
    if (isEmpty(value) && !print && (top || hidesPrintedEmpty(g, name, dict))) continue;
    entries.push({ name, value });
  }
  return entries;
}

/**
 * Whether a subgraph is written as part of its parent: it has no name, no node
 * or edge default of its own, and the same text as its parent for every graph
 * attribute. `strcmp` does not see the html flag, so `"a"` and `<a>` are equal.
 * A block directly in the graph being written always differs after a layout,
 * by the parent's `bb`.
 * @see lib/cgraph/write.c:irrelevant_subgraph
 */
export function irrelevantSubgraph(g: Graph, stored: StoredGraphAttrs): boolean {
  if (!isAnonymous(g) || g.parent === null) return false;
  const maps = [g.attrs, g.parent.attrs, stored.get(g), stored.get(g.parent)];
  for (const map of maps) {
    for (const name of map?.keys() ?? []) {
      if (textOf(recordValue(g, name, stored)) !== textOf(recordValue(g.parent, name, stored))) return false;
    }
  }
  // Code review: the parser keeps an `edge [key=...]` default, which bindattrs drops, so such a block
  // is written where native leaves it out. Revisit if #379 lands.
  return g.nodeDefaults.size === 0 && g.edgeDefaults.size === 0;
}

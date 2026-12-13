// SPDX-License-Identifier: EPL-2.0

/**
 * The attribute record of a node or an edge as agwrite finds it, and the
 * entries its statement prints: every value that differs from the default in
 * force where the statement is written.
 *
 * C's record holds one value per attribute declared anywhere in the graph; a
 * name missing from a map here is its empty value. C compares interned string
 * pointers, so an html value and a plain one with the same text differ, as the
 * port's marked strings do.
 *
 * @see lib/cgraph/write.c:write_nondefault_attrs, not_default_attrs
 */

import { textOf } from '../../common/html-string.js';
import { EDGE_KEY, LOCALNAMEPREFIX, PROTO_NODE_DEFAULTS } from '../../model/cgraph-ops.js';
import type { Edge } from '../../model/edge.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { DictEntry } from './dict-entry.js';
import { storedEdgeAttrs, storedNodeAttrs, type XdotRun } from './write-back.js';

/** Attribute values by name; a missing name is the empty value. */
export type Values = ReadonlyMap<string, string>;

/** The attributes written as `:port` after the endpoint names. @see lib/cgraph/write.c:write_port */
export const TAILPORT = 'tailport';
export const HEADPORT = 'headport';
const PORT_ATTRS: ReadonlySet<string> = new Set([TAILPORT, HEADPORT]);

/**
 * One kind's defaults in force at `scope`, the nearest graph's first.
 * @see lib/cgraph/attr.c:agdictsym
 */
function defaultsAt(scope: Graph, own: (g: Graph) => Map<string, string>): Map<string, string> {
  const eff = new Map<string, string>();
  for (let g: Graph | null = scope; g !== null; g = g.parent) {
    for (const [k, v] of own(g)) if (!eff.has(k)) eff.set(k, v);
  }
  return eff;
}

/** The `edge [...]` defaults at `scope`: the dictionary write_edge is given. */
export function edgeDefaultsAt(scope: Graph): Values {
  return defaultsAt(scope, (g) => g.edgeDefaults);
}

/**
 * The `node [...]` defaults at `scope`: the dictionary write_node is given. That
 * is the scope the node is written in, not the one it was created in. The
 * root's dictionary starts with `label="\N"`.
 * @see lib/cgraph/write.c:write_body ; lib/cgraph/attr.c:agcopydict
 */
export function nodeDefaultsAt(scope: Graph): Values {
  return new Map([...PROTO_NODE_DEFAULTS, ...defaultsAt(scope, (g) => g.nodeDefaults)]);
}

/**
 * A node's record: the defaults in force where it was created, its own values
 * over them, and what this render stores on top.
 *
 * A later `node [k=...]` changes only the dictionary symbol, so in
 * `node[shape=house]; A; node[shape=invhouse]; B` A keeps `house` against a
 * default of `invhouse` and prints it, and B prints nothing.
 * @see lib/cgraph/attr.c:agmakeattrs, addattr
 */
export function nodeRecord(n: Node, run: XdotRun | undefined): Values {
  const rec = new Map([...PROTO_NODE_DEFAULTS, ...(n.nodeDefaultsSnapshot ?? [])]);
  for (const [k, v] of n.attrs) rec.set(k, v);
  for (const [k, v] of storedNodeAttrs(n, run)) rec.set(k, v);
  return rec;
}

/** An edge's record. The parser already copied the defaults at creation into `attrs`. */
function edgeRecord(e: Edge, run: XdotRun | undefined): Values {
  return new Map([...e.attrs, ...storedEdgeAttrs(e, run)]);
}

/**
 * The attributes whose value differs from the default, empty ones included: an
 * object older than a default holds the empty value it had before.
 * `a; node [color=red]; b` prints `a [color=""]`.
 * @see lib/cgraph/write.c:write_nondefault_attrs
 */
export function nondefaultEntries(record: Values, defaults: Values): DictEntry[] {
  const entries: DictEntry[] = [];
  for (const name of new Set([...record.keys(), ...defaults.keys()])) {
    const value = record.get(name) ?? '';
    if (value !== (defaults.get(name) ?? '')) entries.push({ name, value });
  }
  return entries;
}

/**
 * Whether some value of a node differs from the root's default. The record's
 * dictionary is the root's, whatever the scope.
 * @see lib/cgraph/write.c:not_default_attrs
 */
export function notDefaultAttrs(record: Values, rootDefaults: Values): boolean {
  for (const [name, value] of record) if (value !== (rootDefaults.get(name) ?? '')) return true;
  for (const [name, value] of rootDefaults) if (!record.has(name) && value !== '') return true;
  return false;
}

/**
 * The key an edge prints before its other attributes, or `''`. It is the edge's
 * name. The parser still stores a parsed `key` as an attribute (#379), so for a
 * nameless edge that value stands in for it unless the scope's default gave it.
 * An empty name (`<>` too) is not printed, and one that starts with `%` is none:
 * idmap gives it a number, and agnameof has no text for a numbered edge.
 * @see lib/cgraph/write.c:write_edge_name ; lib/cgraph/id.c:agnameof
 */
export function edgeKey(e: Edge, defaults: Values): string {
  const key = e.name === '' ? nonDefaultKey(e, defaults) : e.name;
  const text = textOf(key);
  return text === '' || text.startsWith(LOCALNAMEPREFIX) ? '' : key;
}

// Code review: a key equal to the scope's default is dropped only because the
// parser stores `key` as an attribute. Revisit if #379 lands.
function nonDefaultKey(e: Edge, defaults: Values): string {
  const key = e.attrs.get(EDGE_KEY) ?? '';
  return key === defaults.get(EDGE_KEY) ? '' : key;
}

/**
 * An edge's entries after its key. The ports are not among them, and neither is
 * the `key` attribute of a nameless edge, which {@link edgeKey} answers for.
 * @see lib/cgraph/write.c:write_nondefault_attrs
 */
export function edgeEntries(e: Edge, run: XdotRun | undefined, defaults: Values): DictEntry[] {
  return nondefaultEntries(edgeRecord(e, run), defaults)
    .filter(({ name }) => !PORT_ATTRS.has(name) && (name !== EDGE_KEY || e.name !== ''));
}

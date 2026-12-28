// SPDX-License-Identifier: EPL-2.0

/**
 * Graph-object escape substitution: \G \N \E \T \H \L resolved against
 * a node, edge, or graph. Used by plain-label creation (escBackslash
 * false — \\ left for the formatting pass) and by anchor/map data
 * (escBackslash true — \\ collapses to \).
 *
 * @see lib/common/labels.c:strdup_and_subst_obj0
 * @see lib/common/labels.c:strdup_and_subst_obj
 */

import { Node } from '../model/node.js';
import { Edge } from '../model/edge.js';
import { Graph, isDirectedKind } from '../model/graph.js';
import type { TextlabelT } from './types.js';
import { htmlEntityUTF8, latin1ToUTF8 } from './html-entities.js';
import { CHAR_LATIN1 } from './graph-init.js';
import { agNameOf, agNamesOf } from '../model/cgraph-ops.js';

export type GraphObj = Node | Edge | Graph;

/**
 * Resolved values per escape letter. C asks for every name before it writes one,
 * so the nameless objects of one string all print as the last of them.
 * @see strdup_and_subst_obj0 (switch)
 */
type SubstTable = Record<'G' | 'N' | 'E' | 'T' | 'H' | 'L', string>;

function labelTextOf(info: { label?: unknown }): string | null {
  const lp = info.label as TextlabelT | undefined;
  return lp !== undefined ? lp.text : null;
}

/** Unresolvable escapes stay literal (C keeps the initial "\X" strings). */
const LITERAL: SubstTable = {
  G: '\\G', N: '\\N', E: '', T: '\\T', H: '\\H', L: '\\L',
};

function nodeTable(n: Node): SubstTable {
  const [graph, node] = agNamesOf(n.root, n);
  return {
    ...LITERAL,
    G: graph,
    N: node,
    L: labelTextOf(n.info) ?? LITERAL.L,
  };
}

/** \E expansion: tail[:tp](->|--)head[:hp]. @see strdup_and_subst_obj0 (case 'E') */
function expandE(e: Edge, tail: string, head: string): string {
  // Ports are stored on edge info when present. @see ED_tail_port
  const ti = e.info as { tail_port?: { name?: string }; head_port?: { name?: string } };
  const tp = ti.tail_port?.name ?? '';
  const hp = ti.head_port?.name ?? '';
  const sep = isDirectedKind(e.tail.root.kind) ? '->' : '--';
  return tail + (tp !== '' ? ':' + tp : '') + sep + head + (hp !== '' ? ':' + hp : '');
}

function edgeTable(e: Edge): SubstTable {
  const [graph, tail, head] = agNamesOf(e.tail.root, e.tail, e.head);
  return {
    G: graph,
    N: LITERAL.N,
    E: expandE(e, tail, head),
    T: tail,
    H: head,
    L: labelTextOf(e.info) ?? LITERAL.L,
  };
}

function graphTable(g: Graph): SubstTable {
  return { ...LITERAL, G: agNameOf(g), L: labelTextOf(g.info) ?? LITERAL.L };
}

function substTable(obj: GraphObj): SubstTable {
  if (obj instanceof Node) return nodeTable(obj);
  if (obj instanceof Edge) return edgeTable(obj);
  return graphTable(obj);
}

export const isSubstEscape = (e: string): e is keyof SubstTable =>
  e === 'G' || e === 'N' || e === 'E' || e === 'T' || e === 'H' || e === 'L';

/** What `\e` stands for on `obj`, or null where it names nothing and stays literal. */
export function escapeValue(e: keyof SubstTable, obj: GraphObj): string | null {
  const value = substTable(obj)[e];
  return value === `\\${e}` ? null : value;
}

/**
 * Resolve graph-object escapes in str. Other escape sequences
 * (\n, \l, \r, …) pass through unmodified; \\ collapses to \ only
 * when escBackslash is set, mirroring C exactly.
 * @see lib/common/labels.c:strdup_and_subst_obj0 (assembly loop)
 */
export function substObj(str: string, obj: GraphObj, escBackslash: boolean): string {
  if (!str.includes('\\')) return str;
  const table = substTable(obj);
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const c = str[i]!;
    if (c !== '\\' || i + 1 >= str.length) { out += c; continue; }
    const e = str[++i]!;
    if (isSubstEscape(e)) out += table[e];
    else if (e === '\\' && escBackslash) out += '\\';
    else out += '\\' + e;
  }
  return out;
}

/** The escBackslash=true form used for anchor/map data. @see strdup_and_subst_obj */
export function substObjAnchor(str: string, obj: GraphObj): string {
  return substObj(str, obj, true);
}

/**
 * Tooltip newline mapping: \n and \l become newline, \r carriage
 * return, and the backslash is dropped from any other escape. C runs
 * this BEFORE object substitution (preprocessTooltip), which is why
 * \N in a tooltip renders as a literal "N".
 * @see lib/common/emit.c:interpretCRNL
 */
export function interpretCRNL(str: string): string {
  let out = '';
  let backslash = false;
  for (const c of str) {
    if (backslash) {
      if (c === 'n' || c === 'l') out += '\n';
      else if (c === 'r') out += '\r';
      else out += c;
      backslash = false;
    } else if (c === '\\') {
      backslash = true;
    } else {
      out += c;
    }
  }
  return out;
}

/**
 * Tooltip preprocessing: convert to UTF-8 by the charset of `gobj`'s root
 * graph (latin1ToUTF8 for `charset=latin1`, htmlEntityUTF8 otherwise; both
 * decode entities), then interpret \n \l \r.
 * @see lib/common/emit.c:preprocessTooltip
 */
export function preprocessTooltip(s: string, gobj: GraphObj): string {
  const g = gobj instanceof Edge ? gobj.tail.root : gobj.root;
  const news = g.info.charset === CHAR_LATIN1 ? latin1ToUTF8(s) : htmlEntityUTF8(s, g);
  return interpretCRNL(news);
}

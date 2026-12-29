// SPDX-License-Identifier: EPL-2.0
/**
 * Takes a feature out of DOT text, to show that a sample depends on it. This
 * edits text, not a parsed graph: it is for short, plainly written samples.
 */
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';

/** `name = value` in DOT, with the span it takes. */
export interface Assignment {
  name: string;
  /** Without quotes. */
  value: string;
  start: number;
  end: number;
}

/** Where a value that starts at `at` ends: quoted, HTML-like, or a plain word. */
function valueEnd(source: string, at: number): number {
  if (source[at] === '"') return at + /^"(?:\\[\s\S]|[^"\\])*"/.exec(source.slice(at))![0].length;
  if (source[at] !== '<') return at + /^[^\s,;\]}]*/.exec(source.slice(at))![0].length;
  let depth = 0;
  for (let i = at; i < source.length; i++) {
    if (source[i] === '<') depth++;
    if (source[i] === '>' && --depth === 0) return i + 1;
  }
  return source.length;
}

export function assignments(source: string): Assignment[] {
  const found: Assignment[] = [];
  const pattern = /([A-Za-z_]\w*)\s*=\s*/g;
  for (let m = pattern.exec(source); m; m = pattern.exec(source)) {
    const end = valueEnd(source, pattern.lastIndex);
    const value = source.slice(pattern.lastIndex, end).replace(/^"|"$/g, '');
    found.push({ name: m[1]!, value, start: m.index, end });
    pattern.lastIndex = end;
  }
  return found;
}

/** Rewrites the value of each assignment; null drops the assignment. */
function rewrite(source: string, change: (a: Assignment) => string | null): string {
  let out = '';
  let from = 0;
  for (const assignment of assignments(source)) {
    const { name, value, start, end } = assignment;
    const next = change(assignment);
    if (next === value) continue;
    out += source.slice(from, start) + (next === null ? '' : `${name}="${next}"`);
    // The separator goes with it: `[, color=red]` is not DOT.
    from = next === null ? end + /^\s*[,;]?/.exec(source.slice(end))![0].length : end;
  }
  return out + source.slice(from);
}

const dropAttributes = (source: string, drops: (a: Assignment) => boolean): string =>
  rewrite(source, (assignment) => (drops(assignment) ? null : assignment.value));

const COLOR_ATTRIBUTES = [
  'color', 'fillcolor', 'bgcolor', 'fontcolor', 'pencolor', 'labelfontcolor', 'colorscheme',
];
const ARROW_ATTRIBUTES = ['arrowhead', 'arrowtail'];

/** `style="filled,dashed"` without one of the two. */
function withoutStyle(source: string, style: string): string {
  return rewrite(source, ({ name, value }) => {
    if (name !== 'style') return value;
    const items = value.split(',').map((item) => item.trim());
    const kept = items.filter((item) => item.replace(/\(.*/, '') !== style);
    return kept.length === items.length ? value : kept.join(',') || null;
  });
}

/** Leaves out `arrowhead=dot`, or every arrow when the name is only part of one, as in `odot`. */
function withoutArrow(source: string, arrow: string): string {
  const rest = dropAttributes(source, (a) => ARROW_ATTRIBUTES.includes(a.name) && a.value === arrow);
  return rest === source ? dropAttributes(source, (a) => ARROW_ATTRIBUTES.includes(a.name)) : rest;
}

/** `TD.ALIGN` leaves its elements; `HR` takes the tags and leaves what is in them. */
function withoutHtml(source: string, name: string): string {
  const [element, attribute] = name.split('.');
  if (attribute === undefined) return source.replace(new RegExp(`</?${element}\\b[^>]*>`, 'gi'), '');
  return source.replace(new RegExp(`<${element}\\b[^>]*>`, 'gi'), (tag) =>
    tag.replace(new RegExp(`\\s+${attribute}\\s*=\\s*(?:"[^"]*"|'[^']*')`, 'i'), ''),
  );
}

type Edit = (source: string) => string;
const swap = (pattern: RegExp, by: string): Edit => (source) => source.replace(pattern, by);
const undirected: Edit = (source) => source.replace(/\bdigraph\b/, 'graph').replaceAll('->', '--');
const directed: Edit = (source) => source.replace(/\bgraph\b/, 'digraph').replaceAll('--', '->');
const either: Edit = (source) => (/\bdigraph\b/.test(source) ? undirected : directed)(source);
const LIST = String.raw`\[[^\]]*\]`;

/** Each part of the language, and the text without it. */
const SYNTAX: Readonly<Record<string, Edit>> = {
  graph: directed,
  digraph: undirected,
  'edge-operator': either,
  strict: swap(/\bstrict\b/, ''),
  node: swap(/(?<=[{;\n]\s*)\w+\s*(?=[;}\n[])(?:\[[^\]]*\])?\s*;?/, ''),
  edge: swap(/\s*(?:->|--)\s*(?=[\w"{])/, ' ; '),
  'edge-chain': swap(/((?:->|--)\s*\w+)\s*(?:->|--)\s*\w+/, '$1'),
  'node-group': swap(/[{]([^{}]*)[}](?=\s*(?:->|--))|(?<=(?:->|--)\s*)[{]([^{}]*)[}]/, 'other'),
  'node-list': swap(/(\w+)\s*,\s*\w+/, '$1'),
  'attribute-list': swap(new RegExp(LIST, 'g'), ''),
  'multiple-attribute-lists': swap(new RegExp(String.raw`(${LIST})\s*${LIST}`), '$1'),
  'graph-attributes': swap(new RegExp(String.raw`\b(?:graph|node|edge)\s*${LIST}\s*;?`, 'g'), ''),
  'graph-assignment': swap(/(?<=[{;\n]\s*)\w+\s*=\s*(?:"[^"]*"|[\w.]+)\s*;?/g, ''),
  subgraph: swap(/\bsubgraph\b\s*\w*\s*[{]([^{}]*)[}]/, '$1'),
  cluster: swap(/\bcluster/g, 'plain'),
  'unquoted-name': swap(/(?<=[{;\n]\s*)[A-Za-z_]\w*(?=\s*(?:[;}\n[]|->|--))/, 'other'),
  number: swap(/(?<=[{;\n]\s*)-?[\d.]+(?=\s*[;}\n[-])/, 'other'),
  'quoted-string': swap(/"[^"]*"/, 'other'),
  'html-string': (source) => dropAttributes(source, ({ value }) => value.startsWith('<')),
  'string-concatenation': swap(/("[^"]*")\s*\+\s*"[^"]*"/g, '$1'),
  'record-fields': swap(/[|]/g, ' '),
  port: swap(/(?<=\w):\w+/g, ''),
  'compass-point': swap(/:(?:[ns][ew]?|[ew]|c|_)\b/g, ''),
  key: (source) => dropAttributes(source, ({ name }) => name === 'key'),
  entity: swap(/&#?\w+;/g, ''),
  'escape-newline': swap(/\\n/g, ''),
  'escape-left': swap(/\\l/g, ''),
  'escape-right': swap(/\\r/g, ''),
  'escape-N': swap(/\\N/g, ''),
  'escape-G': swap(/\\G/g, ''),
  'escape-E': swap(/\\E/g, ''),
  'escape-T': swap(/\\T/g, ''),
  'escape-H': swap(/\\H/g, ''),
  'escape-L': swap(/\\L/g, ''),
};

/** The attributes in the catalog whose value has this type. */
function attributesOfType(catalog: readonly FeatureEntry[], type: string): Set<string> {
  return new Set(catalog.filter((f) => f.kind === 'attribute' && f.type === type).map((f) => f.name));
}

/** `source` without the feature; the same text when the feature is not in it. */
export function withoutFeature(
  source: string,
  { id, kind, name }: Pick<FeatureEntry, 'id' | 'kind' | 'name'>,
  catalog: readonly FeatureEntry[],
): string {
  switch (kind) {
    case 'attribute': return dropAttributes(source, (a) => a.name === name);
    case 'type': {
      const names = attributesOfType(catalog, id);
      return dropAttributes(source, (a) => names.has(a.name));
    }
    case 'shape': return dropAttributes(source, (a) => a.name === 'shape' && a.value === name);
    case 'arrow': return withoutArrow(source, name);
    case 'style': return withoutStyle(source, name);
    case 'color': return dropAttributes(source, (a) => COLOR_ATTRIBUTES.includes(a.name));
    case 'html': return withoutHtml(source, name);
    case 'syntax': return SYNTAX[name]?.(source) ?? source;
    // Not in the text: a sample names its engine in the fence, and draws SVG.
    case 'engine':
    case 'format': return source;
  }
}

/** `source` with another value for an attribute, in DOT or in an HTML-like label. */
export function withValue(
  source: string, { kind, name }: Pick<FeatureEntry, 'kind' | 'name'>, value: string,
): string {
  if (kind === 'attribute') return rewrite(source, (a) => (a.name === name ? value : a.value));
  const [element, attribute] = name.split('.');
  return source.replace(new RegExp(`<${element}\\b[^>]*>`, 'gi'), (tag) =>
    tag.replace(new RegExp(`(\\s${attribute}\\s*=\\s*)(?:"[^"]*"|'[^']*')`, 'i'), `$1"${value}"`));
}

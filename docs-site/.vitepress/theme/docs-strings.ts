// SPDX-License-Identifier: EPL-2.0
/**
 * Labels of the Graphviz docs under `/docs/`, and the shape in which their
 * components get the keywords. Client-safe, like `strings.ts`: no Node built-ins.
 */
import type { FeatureEntry } from '../catalog/schema.js';

/** The groups of topic pages, in the order of the sidebar. */
export type DocsGroupId =
  | 'start' | 'language' | 'nodes' | 'text' | 'edges'
  | 'arrangement' | 'style' | 'engines' | 'output';

/**
 * Labels of the Graphviz docs under `/docs/`: the sidebar, the facts box of a
 * keyword (KeywordFacts) and the A–Z index (KeywordIndex). A locale needs them
 * once `docs/` is no longer in its `pending` list.
 */
export interface DocsStrings {
  contents: string;
  keywordIndex: string;
  groups: Record<DocsGroupId, string>;
  keyword: string;
  appliesTo: string;
  engines: string;
  /** Stands for every engine. */
  allEngines: string;
  value: string;
  default: string;
  minimum: string;
  status: string;
  places: Record<FeatureEntry['appliesTo'][number], string>;
  statuses: Record<FeatureEntry['status'], string>;
  /** Tells keywords with the same name apart in the index. */
  kinds: Record<FeatureEntry['kind'], string>;
}

export const EN_DOCS: DocsStrings = {
  contents: 'Contents',
  keywordIndex: 'Keywords A–Z',
  groups: {
    start: 'Start here',
    language: 'The DOT language',
    nodes: 'Nodes',
    text: 'Text',
    edges: 'Edges',
    arrangement: 'Arrangement',
    style: 'Colour and style',
    engines: 'Layout engines',
    output: 'Links and output',
  },
  keyword: 'Keyword',
  appliesTo: 'Applies to',
  engines: 'Engines',
  allEngines: 'all',
  value: 'Value',
  default: 'Default',
  minimum: 'Minimum',
  status: 'Status',
  places: {
    graph: 'graph', cluster: 'cluster', subgraph: 'subgraph', node: 'node', edge: 'edge',
  },
  statuses: {
    works: 'works',
    partial: 'works in part',
    ignored: 'ignored',
    throws: 'not supported',
    removed: 'removed',
  },
  kinds: {
    attribute: 'attribute', type: 'type of value', shape: 'shape', arrow: 'arrowhead',
    style: 'style', color: 'colour', html: 'HTML-like label', syntax: 'language',
    engine: 'layout engine', format: 'output format',
  },
};

/** One keyword as the docs components show it. Made by `keywordRows` in docs-pages.ts. */
export interface KeywordRow
  extends Pick<FeatureEntry, 'id' | 'kind' | 'appliesTo' | 'engines' | 'default' | 'minimum' | 'status' | 'statusNote'> {
  /** The keyword as it is written: `lhead`, `<TD ALIGN>`. */
  label: string;
  /** Its id on its topic page. */
  anchor: string;
  /** Its topic page, or null while that page does not exist. */
  link: string | null;
  /** The values it takes: a list of words, or the name of a type. */
  values: string[];
  /** Where the type is explained, or null. */
  typeLink: string | null;
}

/** Docs labels for `lang`; English for the root and for a locale without its own. */
export function pickDocsStrings(
  lang: string,
  byLang: Readonly<Record<string, DocsStrings>> | undefined,
): DocsStrings {
  return byLang?.[lang] ?? EN_DOCS;
}

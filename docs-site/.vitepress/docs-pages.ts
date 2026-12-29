// SPDX-License-Identifier: EPL-2.0
/**
 * The Graphviz docs under `/docs/`, seen from the build: which pages there are,
 * the sidebar, and the catalog entries that each page shows.
 *
 * `config.ts` hands every page only the keywords it needs, in its front matter,
 * so the catalog (440 KB, mostly evidence) never reaches the browser.
 *
 * Reads the filesystem: never import it from a theme component.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CATALOG_KINDS, type FeatureEntry } from './catalog/schema.js';
import { translateDefault } from './default-words/index.js';
import { ALL_LOCALE_PREFIXES, DOCS_DIR, type SidebarGroup } from './i18n.js';
import type { DocsGroupId, DocsStrings, KeywordRow } from './theme/docs-strings.js';

/**
 * The pages under `docs/`, by group and in the order of the sidebar
 * (plans/graphviz-docs/outline.md). One that is not written yet is left out of
 * the site, so a new page needs no change here.
 */
export const DOCS_GROUPS: Readonly<Record<DocsGroupId, readonly string[]>> = {
  start: ['tutorial-dot', 'tutorial-neato', 'plugins'],
  language: ['graphs', 'attributes', 'names'],
  nodes: [
    'shapes', 'symbol-shapes', 'biology-shapes', 'polygons', 'node-size', 'images', 'records',
  ],
  text: [
    'labels', 'label-position', 'fonts', 'html-text', 'html-tables', 'html-table-looks', 'math',
  ],
  edges: [
    'arrows', 'ports', 'edge-labels', 'routing', 'parallel-edges', 'edge-length', 'cluster-edges',
  ],
  arrangement: [
    'clusters', 'direction', 'ranks', 'node-order', 'spacing', 'drawing-size', 'rotation',
  ],
  style: ['colors', 'color-schemes', 'fills', 'line-styles', 'layers', 'background'],
  engines: [
    'engines', 'dot', 'neato', 'fdp', 'sfdp', 'circo-twopi', 'osage-patchwork',
    'positions', 'overlap', 'packing',
  ],
  output: ['links', 'svg', 'formats', 'image-maps', 'results', 'not-supported'],
};

/** The index of every keyword, `docs/a-z.md`. */
const INDEX_PAGE = 'a-z';
const CONTENTS_PAGE = 'index';

export const CATALOG: readonly FeatureEntry[] = CATALOG_KINDS.flatMap(
  (kind) =>
    JSON.parse(
      fs.readFileSync(path.join(import.meta.dirname, 'catalog', `${kind}.json`), 'utf8'),
    ) as FeatureEntry[],
);

/**
 * The id of a feature on its topic page: `lhead`, `td-align`. The same name can
 * be an attribute, a type and a part of the language on one page, so the last
 * two say what they are: `type-rankdir`, `syntax-cluster`.
 */
export function anchorOf({ kind, name }: Pick<FeatureEntry, 'kind' | 'name'>): string {
  const slug = name.toLowerCase().replace(/[^a-z0-9_]+/g, '-');
  return kind === 'type' || kind === 'syntax' ? `${kind}-${slug}` : slug;
}

const ESCAPES: Readonly<Record<string, string>> = { newline: '\\n', left: '\\l', right: '\\r' };

/** A feature as the reader writes it: `<TD ALIGN>`, `\N`; words for the rest of the language. */
export function labelOf({ kind, name }: Pick<FeatureEntry, 'kind' | 'name'>): string {
  if (kind === 'html' && name !== 'comment') return `<${name.replace('.', ' ')}>`;
  if (kind !== 'syntax') return name;
  const escape = /^escape-(.+)$/.exec(name)?.[1];
  if (escape !== undefined) return ESCAPES[escape] ?? `\\${escape}`;
  return name.replaceAll('-', ' ');
}

/** The part of a page that other pages show. */
export interface PageInfo {
  title: string;
  link: string;
  description: string;
}

/** Where a page of the docs is: `docs/x`, or `de/docs/x` with a locale's prefix. */
const pagePath = (prefix: string, slug: string): string =>
  path.posix.join(prefix, DOCS_DIR, slug);

/** Reads a page's heading and description, or null when there is no such page. */
function pageInfo(root: string, prefix: string, slug: string): PageInfo | null {
  const rel = pagePath(prefix, slug);
  const file = path.join(root, `${rel}.md`);
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, 'utf8');
  const title = /^# (.+?)(?:\s*\{#[^}]*\})?\s*$/m.exec(text)?.[1];
  const description = /^description:\s*(.+?)\s*$/m.exec(text)?.[1];
  if (title === undefined || description === undefined) {
    throw new Error(`docs-site/${rel}.md needs a "# heading" and a description in its front matter`);
  }
  return { title, link: `/${rel}`, description };
}

export interface PageGroup {
  title: string;
  pages: PageInfo[];
}

/** The topic pages that exist, by group. A group without pages is left out. */
export function docsContents(root: string, prefix: string, strings: DocsStrings): PageGroup[] {
  return (Object.entries(DOCS_GROUPS) as [DocsGroupId, readonly string[]][])
    .map(([id, slugs]) => ({
      title: strings.groups[id],
      pages: slugs.map((slug) => pageInfo(root, prefix, slug)).filter((page) => page !== null),
    }))
    .filter(({ pages }) => pages.length > 0);
}

/** The sidebar of the pages under `docs/`. `heading` is the label of the docs in the nav. */
export function docsSidebar(
  root: string,
  prefix: string,
  heading: string,
  strings: DocsStrings,
): SidebarGroup[] {
  return [
    {
      text: heading,
      items: [
        { text: strings.contents, link: `/${path.posix.join(prefix, DOCS_DIR)}` },
        { text: strings.keywordIndex, link: `/${pagePath(prefix, INDEX_PAGE)}` },
      ],
    },
    ...docsContents(root, prefix, strings).map(({ title, pages }) => ({
      text: title,
      items: pages.map(({ title: text, link }) => ({ text, link })),
    })),
  ];
}

/** The catalog entries as the components show them, with links to pages that exist. */
function keywordRows(root: string, prefix: string, entries: readonly FeatureEntry[]): KeywordRow[] {
  const byId = new Map(CATALOG.map((entry) => [entry.id, entry]));
  const linkTo = (entry: FeatureEntry | undefined): string | null => {
    if (!entry?.topic) return null;
    const rel = pagePath(prefix, entry.topic);
    return fs.existsSync(path.join(root, `${rel}.md`)) ? `/${rel}#${anchorOf(entry)}` : null;
  };
  return entries.map((entry) => {
    const type = entry.type === null ? undefined : byId.get(entry.type);
    const { id, kind, appliesTo, engines, status, statusNote } = entry;
    return {
      id, kind, appliesTo, engines, status, statusNote,
      default: translateDefault(entry.default, prefix),
      minimum: translateDefault(entry.minimum, prefix),
      label: labelOf(entry),
      anchor: anchorOf(entry),
      link: linkTo(entry),
      values: valuesOf(entry, type),
      typeLink: linkTo(type),
    };
  });
}

/** A short closed list says more than the name of its type; `bool` and long lists do not. */
function valuesOf(entry: FeatureEntry, type: FeatureEntry | undefined): string[] {
  if (type) return [type.name];
  if (entry.values) return entry.values;
  return entry.type === null ? [] : [entry.type];
}

/** What `config.ts` adds to the front matter of a page. */
export interface DocsFrontmatter {
  keywords?: KeywordRow[];
  contents?: PageGroup[];
}

const DOCS_PAGE = new RegExp(`^(?:(${ALL_LOCALE_PREFIXES.join('|')})/)?${DOCS_DIR}([\\w-]+)\\.md$`);

/**
 * The data a page under `docs/` shows: the contents page gets the list of
 * pages, the index every keyword, a topic page its own. Null for other pages.
 */
export function docsFrontmatter(
  root: string,
  relativePath: string,
  stringsFor: (prefix: string) => DocsStrings,
): DocsFrontmatter | null {
  const match = DOCS_PAGE.exec(relativePath);
  if (!match) return null;
  const [, prefix = '', slug] = match;
  if (slug === CONTENTS_PAGE) return { contents: docsContents(root, prefix, stringsFor(prefix)) };
  const shown = slug === INDEX_PAGE ? CATALOG : CATALOG.filter(({ topic }) => topic === slug);
  return { keywords: keywordRows(root, prefix, shown) };
}

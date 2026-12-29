// SPDX-License-Identifier: EPL-2.0
/**
 * Every feature of the catalog has an entry on its topic page, and every entry is
 * a feature.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import {
  anchorOf, CATALOG, docsContents, DOCS_GROUPS, docsFrontmatter, docsSidebar, labelOf,
} from '../../docs-site/.vitepress/docs-pages.js';
import { EN_DOCS } from '../../docs-site/.vitepress/theme/docs-strings.js';
import { coverageProblems, readTopicPage, type TopicPage } from '../helpers/docs-samples.js';

const SITE = fileURLToPath(new URL('../../docs-site/', import.meta.url));
const TOPICS = new Set(CATALOG.map(({ topic }) => topic!));
const pageOf = (topic: string): string => join(SITE, 'docs', `${topic}.md`);

const PAGES = new Map(
  [...TOPICS].filter((topic) => existsSync(pageOf(topic))).map((topic) => [topic, readTopicPage(readFileSync(pageOf(topic), 'utf8'))]),
);

const feature = (name: string, kind: FeatureEntry['kind'] = 'attribute'): FeatureEntry => ({
  ...CATALOG[0]!, id: `${kind}:${name}`, kind, name, topic: 'planted',
});
const SAMPLE = '```dot sample\ndigraph { a }\n```\n';
const entry = (ids: string, anchor: string, sample = SAMPLE): string =>
  `## Heading {#${anchor}}\n\n<KeywordFacts ids="${ids}" />\n\n${sample}`;
const problems = (md: string, ...features: FeatureEntry[]): string[] =>
  coverageProblems(features, new Map<string, TopicPage>([['planted', readTopicPage(md)]]));

describe('coverageProblems', () => {
  it('accepts a page with every feature, also two in one entry', () => {
    const md = entry('attribute:one attribute:two', 'one') + entry('type:one', 'type-one');
    expect(problems(md, feature('one'), feature('two'), feature('one', 'type'))).toEqual([]);
  });

  it.each([
    ['a feature without an entry', entry('attribute:one', 'one'), 'attribute:two has no entry'],
    ['an entry that names no feature', entry('attribute:one attribute:two attribute:six', 'one'),
      'attribute:six is not a feature of this page'],
    ['a feature with two entries', entry('attribute:one attribute:two attribute:one', 'one'),
      'attribute:one has two entries'],
    ['a heading with another id', entry('attribute:one attribute:two', 'uno'),
      'the heading above attribute:one needs {#one}'],
    ['an entry without a sample', entry('attribute:one attribute:two', 'one', '```dot\n{}\n```\n'),
      'attribute:one has no sample'],
  ])('names %s', (_what, md, message) => {
    expect(problems(md, feature('one'), feature('two'))).toEqual([`planted: ${message}`]);
  });

  it('waits for the docs of a feature that has a docs task', () => {
    const later = { ...feature('two'), docsTask: 123 };
    expect(problems(entry('attribute:one', 'one'), feature('one'), later)).toEqual([]);
  });

  it('does not count a sample below the next heading, or an entry inside a fence', () => {
    const md = `${entry('attribute:one', 'one', '')}## Next\n\n${SAMPLE}\n`
      + '```md\n<KeywordFacts ids="attribute:two" />\n```\n';
    expect(problems(md, feature('one'), feature('two'))).toEqual([
      'planted: attribute:two has no entry', 'planted: attribute:one has no sample',
    ]);
  });
});

describe('the topic pages', () => {
  it('exist for the whole catalog', () => {
    expect(CATALOG.filter(({ topic, docsTask }) => topic === null && docsTask === undefined)).toEqual([]);
    expect([...TOPICS].filter((topic) => !PAGES.has(topic))).toEqual([]);
  });

  it('cover the features of their topics', () => {
    expect(coverageProblems(CATALOG, PAGES)).toEqual([]);
  });

  it('are the pages that the sidebar knows', () => {
    const known: string[] = Object.values(DOCS_GROUPS).flat();
    expect([...TOPICS].filter((topic) => !known.includes(topic))).toEqual([]);
    expect(known.filter((page) => !existsSync(pageOf(page)))).toEqual([]);
    const files = readdirSync(join(SITE, 'docs')).map((file) => file.replace(/\.md$/, ''));
    expect(files.filter((file) => !known.includes(file)).sort()).toEqual(['a-z', 'index']);
  });

  it('have a different anchor for each feature', () => {
    const places = CATALOG.map((f) => `${f.topic}#${anchorOf(f)}`);
    expect(places.filter((place, i) => places.indexOf(place) < i)).toEqual([]);
  });
});

describe('labelOf', () => {
  it.each([
    ['attribute', 'lhead', 'lhead'], ['html', 'TD.ALIGN', '<TD ALIGN>'], ['html', 'comment', 'comment'],
    ['syntax', 'edge-chain', 'edge chain'], ['syntax', 'escape-N', '\\N'],
    ['syntax', 'escape-newline', '\\n'], ['format', 'plain-ext', 'plain-ext'],
  ] as const)('writes %s:%s as %s', (kind, name, label) => {
    expect(labelOf({ kind, name })).toBe(label);
  });
});

/** A folder without docs pages, as for a language that is not translated yet. */
const NO_PAGES = join(SITE, 'no-such-folder');

describe('what a page gets', () => {
  const data = (path: string) => docsFrontmatter(SITE, path, () => EN_DOCS);

  it('is its own keywords on a topic page', () => {
    const rows = data('docs/cluster-edges.md')!.keywords!;
    expect(rows.map(({ id }) => id)).toEqual(['attribute:compound', 'attribute:lhead', 'attribute:ltail']);
    expect(rows[1]).toEqual({
      id: 'attribute:lhead', kind: 'attribute', label: 'lhead', anchor: 'lhead',
      link: '/docs/cluster-edges#lhead', appliesTo: ['edge'], engines: ['dot'],
      values: ['string'], typeLink: null, default: null, minimum: null,
      status: 'works', statusNote: null,
    });
  });

  it('is every keyword on the index, linked only to pages that exist', () => {
    const rows = data('docs/a-z.md')!.keywords!;
    expect(rows).toHaveLength(CATALOG.length);
    const dead = rows.filter(({ link }) => link !== null && !PAGES.has(/docs\/([\w-]+)#/.exec(link)![1]!));
    expect(dead).toEqual([]);
    expect(rows.find(({ id }) => id === 'html:TD.ALIGN')!.link).toBe('/docs/html-tables#td-align');
  });

  it('is the list of pages on the contents page', () => {
    const { contents } = data('docs/index.md')!;
    expect(contents).toEqual(docsContents(SITE, '', EN_DOCS));
    expect(contents!.flatMap(({ pages }) => pages)).toContainEqual({
      title: 'Edges to clusters', link: '/docs/cluster-edges',
      description: 'End an edge at the border of a cluster',
    });
  });

  it('is nothing outside the docs', () => {
    expect(data('guide/docs/a.md')).toBeNull();
    expect(data('index.md')).toBeNull();
  });

  it('is not linked in a locale that has no such page', () => {
    const rows = docsFrontmatter(NO_PAGES, 'de/docs/cluster-edges.md', () => EN_DOCS)!.keywords!;
    expect(rows.map(({ link }) => link)).toEqual([null, null, null]);
  });
});

describe('docsSidebar', () => {
  it('starts with the contents and the index, and leaves out groups without pages', () => {
    const [first, ...groups] = docsSidebar(SITE, '', 'Docs', EN_DOCS);
    expect(first).toEqual({
      text: 'Docs',
      items: [
        { text: 'Contents', link: '/docs/' },
        { text: 'Keywords A–Z', link: '/docs/a-z' },
      ],
    });
    expect(groups.filter(({ items }) => items.length === 0)).toEqual([]);
    expect(docsSidebar(NO_PAGES, 'de', 'Docs', EN_DOCS)).toHaveLength(1);
  });
});

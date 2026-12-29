// SPDX-License-Identifier: EPL-2.0
/**
 * Compares the features in the code with the catalog of the docs, and says what
 * to do about a difference. The docs follow the code: first make sure that the
 * change in the code was meant, then change the docs.
 */
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import { anchorOf } from '../../docs-site/.vitepress/docs-pages.js';
import type { Names } from './feature-sources.js';

type Kind = FeatureEntry['kind'];

/** Pages under `docs-site/docs/`, by name without `.md`. */
export type DocsPages = ReadonlyMap<string, string>;

export function addedMessage(kind: Kind, name: string, where: string): string {
  return [
    `${where} has the ${kind} "${name}", which the docs do not know.`,
    `Add it to docs-site/.vitepress/catalog/${kind}.json and name its page in "topic". Then either`,
    '  - write its entry on that page (plans/graphviz-docs/page-format.md), or',
    '  - open an issue for that, and add "docsTask": <its number>.',
  ].join('\n');
}

/** Where the docs still speak of a feature: `file:line`. */
export function mentions({ id, name }: Pick<FeatureEntry, 'id' | 'name'>, pages: DocsPages): string[] {
  const code = new RegExp(`\`${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:=[^\`]*)?\``);
  return [...pages].flatMap(([page, md]) =>
    md.split('\n').flatMap((line, i) => {
      const facts = /^<KeywordFacts ids="([^"]*)"/.exec(line)?.[1]?.split(/\s+/) ?? [];
      return facts.includes(id) || code.test(line) ? [`docs-site/docs/${page}.md:${i + 1}`] : [];
    }));
}

export function removedMessage(feature: FeatureEntry, why: string, pages: DocsPages): string {
  const places = mentions(feature, pages);
  const entry = pages.has(feature.topic!)
    ? `its entry, docs-site/docs/${feature.topic}.md#${anchorOf(feature)}`
    : 'its entry: none is written yet';
  return [
    `${feature.id}: ${why}`,
    'If that was not meant, it is a bug in the code. If it was, take out',
    `  - ${entry}`,
    `  - what else speaks of it: ${places.length > 0 ? places.join(', ') : 'nothing found'}`,
    `  - its entry in docs-site/.vitepress/catalog/${feature.kind}.json`,
  ].join('\n');
}

/** Names in the code that the catalog lacks. `internal` names are no features. */
export function added(
  kind: Kind,
  code: Names,
  catalog: readonly FeatureEntry[],
  internal: ReadonlySet<string> = new Set(),
): string[] {
  const known = new Set(catalog.filter((f) => f.kind === kind).map(({ name }) => name));
  return [...code].filter(([name]) => !known.has(name) && !internal.has(name))
    .map(([name, where]) => addedMessage(kind, name, where));
}

/** Names in the catalog that a table in the code lacks. */
export function removed(
  kind: Kind,
  code: Names,
  catalog: readonly FeatureEntry[],
  pages: DocsPages,
  elsewhere: ReadonlySet<string> = new Set(),
): string[] {
  return catalog.filter((f) => f.kind === kind && !code.has(f.name) && !elsewhere.has(f.name))
    .map((f) => removedMessage(f, 'the code has no such name any more.', pages));
}

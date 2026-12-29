// SPDX-License-Identifier: EPL-2.0
/** A translated topic page explains the same keywords, under the same anchors. */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../docs-site/.vitepress/i18n.js';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { structureOf, structureProblems } from '../helpers/docs-translated.js';
import { ROOT } from '../helpers/feature-sources.js';

const ENGLISH = [
  '# Lines', '## bold {#bold}', '<KeywordFacts ids="style:bold" />', 'Thick.',
  '```dot sample', '## not a heading {#no}', '```', '### thin {#thin}', '<KeywordFacts ids="style:thin" />',
].join('\n');

describe('the structure of a page', () => {
  it('is its anchors and facts tables, not what is in a sample', () => {
    expect(structureOf(ENGLISH)).toEqual([
      '## {#bold}', '<KeywordFacts ids="style:bold" />', '### {#thin}', '<KeywordFacts ids="style:thin" />',
    ]);
  });

  it('is the same in a translation, whatever its words are', () => {
    expect(structureProblems(ENGLISH, ENGLISH.replace('## bold', '## fett').replace('Thick', 'Dick'))).toEqual([]);
  });

  it.each([
    ['a translated anchor', ENGLISH.replace('{#bold}', '{#fett}'),
      ['lacks ## {#bold}', 'has ## {#fett}, which is not in English']],
    ['a missing entry', ENGLISH.split('\n').slice(0, 7).join('\n'),
      ['lacks ### {#thin}', 'lacks <KeywordFacts ids="style:thin" />']],
    ['another order', [...ENGLISH.split('\n').slice(7), ...ENGLISH.split('\n').slice(0, 7)].join('\n'),
      ['has its entries in another order']],
  ])('is not the same with %s', (_what, translated, problems) => {
    expect(structureProblems(ENGLISH, translated)).toEqual(problems);
  });
});

/** Languages that have the docs; the others list `docs/` in `pending`. */
const translated = Object.entries(LOCALES)
  .filter(([, { pending = [] }]) => !pending.includes('docs/')).map(([prefix]) => prefix);

it('every translated page has the structure of the English one', () => {
  const problems = translated.flatMap((prefix) => [...TOPIC_PAGES].flatMap(([page, md]) => {
    const path = join(ROOT, 'docs-site', prefix, 'docs', `${page}.md`);
    // A page that is missing altogether fails the build, and locale-complete.test.ts.
    if (!existsSync(path)) return [];
    return structureProblems(md, readFileSync(path, 'utf8')).map((p) => `${prefix}/docs/${page}.md ${p}`);
  }));
  expect(problems).toEqual([]);
});

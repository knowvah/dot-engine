// SPDX-License-Identifier: EPL-2.0
/** The defaults and minimums of the facts tables, in the language of the page. */
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CATALOG, docsFrontmatter } from '../../docs-site/.vitepress/docs-pages.js';
import { translateDefault } from '../../docs-site/.vitepress/default-words/index.js';
import { DEFAULT_TEXTS } from '../../docs-site/.vitepress/default-words/words.js';
import { ALL_LOCALE_PREFIXES } from '../../docs-site/.vitepress/i18n.js';
import { EN_DOCS } from '../../docs-site/.vitepress/theme/docs-strings.js';

const ROOT = path.join(import.meta.dirname, '../../docs-site');

/** Words with a space between them. A setting such as `Times-Roman` or `false` has none. */
const isProse = (value: string | null): value is string => value !== null && /[a-z]/i.test(value) && value.includes(' ');
const prose = new Set(CATALOG.flatMap((entry) => [entry.default, entry.minimum]).filter(isProse));

/** What must be the same in every language: numbers, settings, engines, attributes. */
const CODE = /\d+(?:\.\d+)?|\b(?:K|KK|SVG|sgd|sqrt|dot|neato|fdp|sfdp|twopi|json|lightgrey|forward|none|portrait|true|line|prism0?|font\w+|CELL\w+|BORDER)\b/g;
const codeOf = (value: string): string[] => [...new Set(value.match(CODE))].sort();

const rowOf = (page: string, id: string) =>
  docsFrontmatter(ROOT, page, () => EN_DOCS)?.keywords?.find((row) => row.id === id);

describe('the words of the defaults', () => {
  it('has each default and minimum of the catalog that is said in words, and no other', () => {
    expect([...DEFAULT_TEXTS].sort()).toEqual([...prose].sort());
  });

  it.each(ALL_LOCALE_PREFIXES)('keeps numbers, settings and engines in %s', (locale) => {
    for (const text of DEFAULT_TEXTS) {
      const translated = translateDefault(text, locale)!;
      expect(translated, text).not.toBe(text);
      expect(codeOf(translated), text).toEqual(codeOf(text));
    }
  });

  it('shows them on a translated page', () => {
    expect(rowOf('de/docs/spacing.md', 'attribute:ranksep')?.default).toBe('dot:\u00a00.5; twopi:\u00a01');
    expect(rowOf('es/docs/a-z.md', 'attribute:levels')?.default).toBe('sin límite');
    expect(rowOf('de/docs/a-z.md', 'attribute:maxiter')?.minimum).toBe('fdp:\u00a00');
  });

  it('leaves settings, and the English pages, as they are', () => {
    expect(rowOf('de/docs/a-z.md', 'attribute:fontname')?.default).toBe('Times-Roman');
    expect(rowOf('docs/a-z.md', 'attribute:levels')?.default).toBe('no limit');
    expect(translateDefault(null, 'de')).toBeNull();
  });
});

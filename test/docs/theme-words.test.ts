// SPDX-License-Identifier: EPL-2.0
/** The texts that VitePress writes itself, such as "Next page", in the language of the page. */
import { describe, expect, it } from 'vitest';
import { ALL_LOCALE_PREFIXES } from '../../docs-site/.vitepress/i18n.js';
import { themeMarkdown, type ThemeRule } from '../../docs-site/.vitepress/theme-words/markdown.js';
import { searchTexts, themeTexts, THEME_WORDS } from '../../docs-site/.vitepress/theme-words/index.js';

interface SiteConfig {
  locales: Record<string, { themeConfig: Record<string, unknown> }>;
  themeConfig: { search: unknown };
}
/** Not a plain import: `tsc` would follow it into VitePress, whose types need others. */
const CONFIG: string = '../../docs-site/.vitepress/config.js';
const { default: siteConfig } = (await import(CONFIG)) as { default: SiteConfig };

describe('the texts of VitePress', () => {
  it('are there for every language of the site', () => {
    expect(Object.keys(THEME_WORDS).sort()).toEqual([...ALL_LOCALE_PREFIXES].sort());
    expect(Object.keys(searchTexts()).sort()).toEqual([...ALL_LOCALE_PREFIXES].sort());
  });

  it.each(ALL_LOCALE_PREFIXES)('reach the configuration of %s', (prefix) => {
    expect(siteConfig.locales[prefix]!.themeConfig).toMatchObject(themeTexts(THEME_WORDS[prefix]!));
  });

  it('say what the reader sees', () => {
    const { themeConfig } = siteConfig.locales.es!;
    expect(themeConfig.docFooter).toEqual({ prev: 'Página anterior', next: 'Página siguiente' });
    expect(themeConfig.outline).toEqual({ label: 'En esta página' });
    expect(siteConfig.themeConfig.search).toMatchObject({
      provider: 'local',
      options: { locales: { es: { translations: { button: { buttonText: 'Buscar' } } } } },
    });
  });

  it('stay English on the English pages', () => {
    expect(siteConfig.locales.root!.themeConfig.docFooter).toBeUndefined();
  });
});

describe('the texts of VitePress within a page', () => {
  /** What VitePress renders, as far as it has texts (dist/node, 1.6.4). */
  const render = (rule: string, page: string): string => {
    const rules: Record<string, ThemeRule | undefined> = {
      fence: () => '<button title="Copy Code" class="copy"></button><code>title="Copy Code"</code>',
      container_tip_open: (tokens) => `<p class="custom-block-title">${tokens[0]!.info || 'TIP'}</p>`,
      container_warning_open: () => '<p class="custom-block-title">WARNING</p>',
      link_open: (tokens) => `<a aria-label="${tokens[0]!.attrGet('aria-label')}">`,
    };
    themeMarkdown({ renderer: { rules } });
    const attrs = new Map([['aria-label', 'Permalink to "rank {#rank}"']]);
    const token = {
      info: page.endsWith('titled.md') ? 'TIP 1' : '',
      attrGet: (name: string) => attrs.get(name) ?? null,
      attrSet: (name: string, value: string) => void attrs.set(name, value),
    };
    return rules[rule]!([token], 0, {}, { relativePath: page }, {});
  };

  it.each([
    ['fence', '<button title="Copiar código" class="copy"></button><code>title="Copy Code"</code>'],
    ['container_tip_open', '<p class="custom-block-title">CONSEJO</p>'],
    ['container_warning_open', '<p class="custom-block-title">ADVERTENCIA</p>'],
    ['link_open', '<a aria-label="Enlace permanente a "rank"">'],
  ])('are translated in %s', (rule, expected) => {
    expect(render(rule, 'es/docs/ranks.md')).toBe(expected);
  });

  it('leave a title of the page, and the English pages, as they are', () => {
    expect(render('container_tip_open', 'es/titled.md')).toBe('<p class="custom-block-title">TIP 1</p>');
    expect(render('container_tip_open', 'docs/ranks.md')).toBe('<p class="custom-block-title">TIP</p>');
    expect(render('link_open', 'docs/ranks.md')).toContain('Permalink to');
  });
});

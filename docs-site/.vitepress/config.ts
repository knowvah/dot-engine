// SPDX-License-Identifier: EPL-2.0
import { defineConfigWithTheme, type DefaultTheme } from 'vitepress';
import { dotMarkdown } from '@knowvah/vitepress-plugin-dot/markdown-it';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { dotLang } from './dot.tmLanguage.js';
import { sampleMarkdown, type MarkdownLike } from './sample-fence.js';
import { translateForPage } from './sample-words/index.js';
import { searchTexts, themeTexts, THEME_WORDS } from './theme-words/index.js';
import { themeMarkdown } from './theme-words/markdown.js';
import { docsFrontmatter, docsSidebar } from './docs-pages.js';
import { EN_DOCS, type DocsStrings } from './theme/docs-strings.js';
import type { ComponentStrings } from './theme/strings.js';
import {
  assertLocaleComplete,
  COMPONENTS_BY_LANG,
  DOCS_DIR,
  EN,
  LOCALES,
  navFor,
  PENDING_BY_PREFIX,
  sidebarFor,
  TRANSLATABLE_EXCLUDES,
} from './i18n.js';

/** The default theme's config plus this site's component-strings table. */
export interface SiteThemeConfig extends DefaultTheme.Config {
  componentsByLang?: Readonly<Record<string, ComponentStrings>>;
  /** `lang` → docs labels, for the locales that have the docs. */
  docsByLang?: Readonly<Record<string, DocsStrings>>;
  /** Locale prefix → English pages it does not have yet (theme/pending.ts). */
  pendingByPrefix?: Readonly<Record<string, readonly string[]>>;
}

/** A file of the library's own source. */
const source = (file: string) => fileURLToPath(new URL(`../../src/${file}`, import.meta.url));

/**
 * MathJax imports its default font, 1 MB that the math page does not use. As in the
 * build of the package (packages/mathjax/build.mjs), the font it does use takes its place.
 */
const withoutDefaultMathFont = {
  name: 'without-default-math-font',
  enforce: 'pre' as const,
  resolveId: (id: string) =>
    id.endsWith('/DefaultFont.js')
      ? fileURLToPath(new URL('../../packages/mathjax/default-font.mjs', import.meta.url))
      : null,
};

const DOCS_ROOT = path.resolve(import.meta.dirname, '..');
for (const [prefix, { pending = [] }] of Object.entries(LOCALES)) {
  assertLocaleComplete(DOCS_ROOT, prefix, [...TRANSLATABLE_EXCLUDES, ...pending]);
}

const docsStringsFor = (prefix: string): DocsStrings => LOCALES[prefix]?.docs ?? EN_DOCS;

/**
 * The `locales:` block — root English plus every registered translation.
 * Only complete languages appear; see `i18n.ts` on why a half-translated
 * locale is worse than an absent one.
 */
function localesConfig() {
  return {
    root: {
      label: 'English',
      lang: 'en-US',
      themeConfig: {
        nav: navFor('', EN),
        sidebar: {
          [`/${DOCS_DIR}`]: docsSidebar(DOCS_ROOT, '', EN.docs, EN_DOCS),
          '/': sidebarFor('', EN),
        },
      },
    },
    ...Object.fromEntries(
      Object.entries(LOCALES).map(([prefix, loc]) => [
        prefix,
        {
          label: loc.label,
          lang: loc.lang,
          themeConfig: {
            ...(THEME_WORDS[prefix] && themeTexts(THEME_WORDS[prefix])),
            nav: navFor(`/${prefix}`, loc.ui, loc.pending),
            sidebar: {
              ...(loc.docs && {
                [`/${prefix}/${DOCS_DIR}`]: docsSidebar(DOCS_ROOT, prefix, loc.ui.docs, loc.docs),
              }),
              [`/${prefix}/`]: sidebarFor(`/${prefix}`, loc.ui),
            },
          },
        },
      ]),
    ),
  };
}

// Deployed at https://dot-engine.knowvah.com/ (GitHub Pages custom domain) —
// the site is served from the domain root, so base MUST be '/'. A '/<repo>/'
// base makes every CSS/JS/font asset 404 and the page renders unstyled.

export default defineConfigWithTheme<SiteThemeConfig>({
  base: '/',
  title: '@knowvah/dot-engine',
  description:
    'A faithful, pure-TypeScript port of Graphviz. DOT in, SVG out — no Java, ' +
    'no native binary, no WASM. Runs in the browser.',
  lang: 'en-US',
  cleanUrls: true,
  // Keeps the nav and sidebars of all 24 languages in one shared file. Without
  // it every page carries a copy, and the site nears the 1 GB limit of GitHub
  // Pages (plans/graphviz-docs/findings/size-test.md).
  metaChunk: true,
  transformPageData({ relativePath, frontmatter }) {
    const added = docsFrontmatter(DOCS_ROOT, relativePath, docsStringsFor);
    return added ? { frontmatter: { ...frontmatter, ...added } } : undefined;
  },
  locales: localesConfig(),
  markdown: {
    // Register the DOT grammar so ```dot fences highlight (Shiki bundles none).
    languages: [dotLang],
    // ```graphviz fences render to SVG via @knowvah/vitepress-plugin-dot (the
    // plugin extracted from these docs' former inline fence hook). Options:
    // - renderLanguage 'graphviz': plain ```dot fences stay highlighted
    //   source — the guides include a documented infinite-loop example that
    //   must NOT render.
    // - mode 'client': DotDiagram renders in the browser through the vite
    //   alias below, so diagrams use the live `src` engine and docs stay in
    //   lockstep with the library — same reason the playground imports the
    //   real source. (Build mode would resolve @knowvah/dot-engine from
    //   node_modules — a published snapshot, not this repo's src.)
    // - wrapperClass 'dot-figure': reuse the existing custom.css styling.
    config: (md) => {
      // First: it changes what VitePress renders, before the rules below take over fences.
      themeMarkdown(md as unknown as Parameters<typeof themeMarkdown>[0]);
      dotMarkdown(md, {
        renderLanguage: 'graphviz',
        mode: 'client',
        useCurrentColor: true,
        wrapperClass: 'dot-figure',
      });
      // ```dot sample fences become live samples (theme/DotSample.vue), with
      // their words in the language of the page.
      sampleMarkdown(md as MarkdownLike, translateForPage);
    },
  },
  head: [
    // The mark comes from @knowvah/theme, copied into docs-site/public/ by
    // `npm run docs:brand` (docs-site/copy-brand-assets.mjs).
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/knowvah_logo.svg' }],
    ['meta', { name: 'theme-color', content: '#c45d3e' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: '@knowvah/dot-engine' }],
  ],
  themeConfig: {
    // Nav-bar mark, beside the site title.
    logo: '/knowvah_logo.svg',
    // Built-in offline search (MiniSearch); no external service.
    search: { provider: 'local', options: { locales: searchTexts() } },
    // `lang` → component strings for every registered locale; theme
    // components resolve theirs with `pickStrings` (theme/strings.ts), since
    // the filesystem-reading registry cannot reach the client bundle.
    componentsByLang: COMPONENTS_BY_LANG,
    docsByLang: Object.fromEntries(
      Object.values(LOCALES).flatMap(({ lang, docs }) => (docs ? [[lang, docs] as const] : [])),
    ),
    pendingByPrefix: PENDING_BY_PREFIX,
    socialLinks: [
      { icon: 'github', link: 'https://github.com/knowvah/dot-engine' },
    ],
  },
  vite: {
    plugins: [withoutDefaultMathFont],
    worker: { format: 'es' },
    resolve: {
      alias: {
        // The playground imports the *real* engine source, so docs stay in
        // lockstep with the library rather than a copied bundle. An alias also
        // matches what is below it, so the entry points that dot-explorer's
        // worker imports come before the package itself.
        '@knowvah/dot-engine/api': source('api/index.ts'),
        '@knowvah/dot-engine/topfish': source('topfish/index.ts'),
        '@knowvah/dot-engine': source('index.ts'),
      },
    },
  },
});

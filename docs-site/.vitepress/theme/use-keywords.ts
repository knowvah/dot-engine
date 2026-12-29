// SPDX-License-Identifier: EPL-2.0
/** What the docs components share: the page's keywords, its labels, and links. */
import { computed, type ComputedRef } from 'vue';
import { useData, withBase } from 'vitepress';
import { EN_DOCS, pickDocsStrings, type DocsStrings, type KeywordRow } from './docs-strings';

export interface Keywords {
  /** The keywords that `docsFrontmatter` (../docs-pages.ts) gave this page. */
  rows: ComputedRef<readonly KeywordRow[]>;
  t: ComputedRef<DocsStrings>;
  /** False on a translated page. The notes in the catalog are English only. */
  english: ComputedRef<boolean>;
  href: (link: string) => string;
}

export function useKeywords(): Keywords {
  const { frontmatter, lang, theme } = useData();
  const t = computed(() => pickDocsStrings(lang.value, theme.value.docsByLang));
  return {
    rows: computed(() => (frontmatter.value.keywords ?? []) as KeywordRow[]),
    t,
    english: computed(() => t.value === EN_DOCS),
    href: withBase,
  };
}

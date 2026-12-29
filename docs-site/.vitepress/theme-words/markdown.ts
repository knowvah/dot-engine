// SPDX-License-Identifier: EPL-2.0
/**
 * The texts that VitePress writes into a page with its Markdown: the button of
 * a code block, the titles of `::: tip` and `::: warning`, and the label of the
 * link on a heading. It has one setting for all languages, so they are replaced
 * in what it renders.
 */
import { THEME_WORDS } from './index.js';
import type { ThemeWords } from './words.js';

/** The part of a markdown-it token the rules use. */
interface ThemeToken {
  info: string;
  attrGet: (name: string) => string | null;
  attrSet: (name: string, value: string) => void;
}

export type ThemeRule = (
  tokens: ThemeToken[],
  idx: number,
  options: unknown,
  env: { relativePath?: string },
  self: unknown,
) => string;

const LABEL = 'aria-label';
/** VitePress keeps the id of a heading, `{#rank}`, in the label. */
const PERMALINK = /^Permalink to "(.*?)(?: \{#[^}]*\})?"$/;

function translateLabel(token: ThemeToken, words: ThemeWords): void {
  const heading = PERMALINK.exec(token.attrGet(LABEL) ?? '')?.[1];
  if (heading !== undefined) token.attrSet(LABEL, `${words.permalinkTo} "${heading}"`);
}

/** Replaces the first `from`, which comes before the text of the page. */
const replacing = (from: string, to: (words: ThemeWords) => string) =>
  (html: string, words: ThemeWords): string => html.replace(from, () => to(words));

const HTML_RULES: Readonly<Record<string, (html: string, words: ThemeWords) => string>> = {
  fence: replacing('title="Copy Code"', ({ copyCode }) => `title="${copyCode}"`),
  container_tip_open: replacing('>TIP</p>', ({ tip }) => `>${tip}</p>`),
  container_warning_open: replacing('>WARNING</p>', ({ warning }) => `>${warning}</p>`),
  link_open: (html) => html,
};

/** Installs the translations around the rules of VitePress. */
export function themeMarkdown(md: { renderer: { rules: Record<string, ThemeRule | undefined> } }): void {
  const { rules } = md.renderer;
  for (const [name, translate] of Object.entries(HTML_RULES)) {
    const next = rules[name];
    if (!next) throw new Error(`VitePress has no Markdown rule "${name}" any more; see theme-words/markdown.ts`);
    rules[name] = (tokens, idx, options, env, self) => {
      const words = THEME_WORDS[(env.relativePath ?? '').split('/')[0]!];
      if (!words) return next(tokens, idx, options, env, self);
      if (name === 'link_open') translateLabel(tokens[idx]!, words);
      return translate(next(tokens, idx, options, env, self), words);
    };
  }
}

// SPDX-License-Identifier: EPL-2.0
/**
 * Compares a translated topic page with the English one. That the samples are the
 * same is checked for all pages by test/docs/translation-lint.test.ts.
 */
import { closesFence, openFence, type OpenFence } from './docs.js';

/** The anchors and the facts tables of a page, in their order. */
export function structureOf(md: string): string[] {
  const found: string[] = [];
  let fence: OpenFence | null = null;
  for (const line of md.split('\n')) {
    if (fence) {
      if (closesFence(line, fence)) fence = null;
      continue;
    }
    fence = openFence(line);
    const anchor = /^(#{1,6}) .*\{#([\w-]+)\}\s*$/.exec(line);
    if (anchor) found.push(`${anchor[1]} {#${anchor[2]}}`);
    if (/^<KeywordFacts /.test(line)) found.push(line.trim());
  }
  return found;
}

/** What a translation lacks, has too much, or has in another order. */
export function structureProblems(english: string, translated: string): string[] {
  const [en, tr] = [structureOf(english), structureOf(translated)];
  const missing = en.filter((item) => !tr.includes(item)).map((item) => `lacks ${item}`);
  const extra = tr.filter((item) => !en.includes(item)).map((item) => `has ${item}, which is not in English`);
  if (missing.length > 0 || extra.length > 0) return [...missing, ...extra];
  return en.join('\n') === tr.join('\n') ? [] : ['has its entries in another order'];
}

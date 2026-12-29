// SPDX-License-Identifier: EPL-2.0
/**
 * Words in code style on the topic pages: each is a feature, one of its values, or
 * something in a sample of the page. So a name that leaves the catalog also leaves
 * the text, and a misspelt one is noticed.
 */
import { describe, expect, it } from 'vitest';
import { CATALOG } from '../../docs-site/.vitepress/docs-pages.js';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { readTopicPage } from '../helpers/docs-samples.js';

/** Words that are none of these. A new one needs a line here. */
const OTHER_WORDS: Readonly<Record<string, readonly string[]>> = {
  arrows: ['oinv', 'onormal'],
  attributes: ['on'],
  background: ['h', 'n', 'w', 'x', 'y'],
  colors: ['ff'],
  fonts: ['Italic', 'Oblique', 'monospace', 'sans-Serif'],
  formats: ['getLayout', 'stop'],
  graphs: ['A'],
  'image-maps': ['cmapx-np', 'imap-np'],
  images: ['m'],
  layers: ['all'],
  links: ['renderSvgInto'],
  names: ['_', 'a-b'],
  'not-supported': [
    'TextDecoder', 'acyclic', 'ccomps', 'dotty', 'gvedit', 'gvpack', 'gvpr', 'resvg', 'smyrna',
    'tred', 'unflatten',
  ],
  overlap: ['compress', 'prism', 'scalexy', 'vpsc'],
  packing: ['array', 'array_', 'clust'],
  ports: ['_', 'nw', 'se', 'sw'],
  positions: ['random', 'self'],
  results: ['y'],
  shapes: ['M'],
  svg: ['node1'],
  direction: ['n', 'w'],
  'drawing-size': ['auto', 'compress', 'expand', 'fill'],
};

const FEATURES: ReadonlySet<string> = new Set(CATALOG.flatMap(({ name, values, default: value }) =>
  [name, ...name.split('.'), ...(values ?? []), value ?? ''].map((word) => word.toLowerCase())));

/** Words in code style that are neither a feature nor in a sample of the page. */
function unknownWords(md: string): string[] {
  const inSamples = new Set(readTopicPage(md).samples.flatMap(({ source }) => source.match(/[\w-]+/g) ?? []));
  const prose = md.replace(/^```[\s\S]*?^```$/gm, '');
  const words = [...prose.matchAll(/`([A-Za-z_][\w-]*)`/g)].map((m) => m[1]!);
  return [...new Set(words)].filter((word) => !FEATURES.has(word.toLowerCase()) && !inSamples.has(word)).sort();
}

describe('words in code style', () => {
  it('are looked up in the catalog and in the samples', () => {
    const md = '`shape`, `TD`, `glow`, `cart` and `glow` again\n\n```dot sample\ngraph { cart }\n```\n`dog`';
    expect(unknownWords(md)).toEqual(['dog', 'glow']);
  });

  it.each([...TOPIC_PAGES])('of %s are known', (page, md) => {
    // Not a feature any more, or misspelt? Correct the page. Otherwise add it to OTHER_WORDS.
    expect(unknownWords(md)).toEqual([...(OTHER_WORDS[page] ?? [])].sort());
  });
});

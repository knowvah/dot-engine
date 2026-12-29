// SPDX-License-Identifier: EPL-2.0
/**
 * Renders every live sample in the docs, and checks that the keyword of an
 * entry matters to its sample: without the keyword, the drawing is another one.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import { CATALOG } from '../../docs-site/.vitepress/docs-pages.js';
import { SAMPLE_IMAGES } from '../../docs-site/.vitepress/sample-images.js';
import { parse, render, renderSvg, setImageSizer, type OutputFormat } from '../../src/index.js';
import {
  MAX_SAMPLE_COLUMNS, MAX_SAMPLE_LINES, readTopicPage, type Entry, type Sample,
} from '../helpers/docs-samples.js';
import { withoutFeature } from '../helpers/without-feature.js';

const DOCS = fileURLToPath(new URL('../../docs-site/docs/', import.meta.url));
const PAGES = readdirSync(DOCS).sort().map((file) =>
  [file, readTopicPage(readFileSync(`${DOCS}${file}`, 'utf8'))] as const);
const FEATURES = new Map(CATALOG.map((feature) => [feature.id, feature]));

// As theme/sample-images.ts does on the site. packages/mathjax/test draws the formulas.
beforeAll(() => setImageSizer((src) => SAMPLE_IMAGES[src] ?? null));
afterAll(() => setImageSizer(null));

/** Features that a drawing must depend on. */
const matters = ({ status, noVisibleEffect }: FeatureEntry): boolean =>
  (status === 'works' || status === 'partial') && noVisibleEffect === null;

/** The drawing, or null for text that cannot be drawn. */
function draw(source: string, engine: string): string | null {
  try {
    return renderSvg(source, engine);
  } catch {
    return null;
  }
}

/** True when the sample draws something else without the feature. */
function dependsOn(sample: Sample, feature: FeatureEntry): boolean {
  const { source, engine } = sample;
  if (feature.kind === 'format') {
    return render(parse(source), feature.name as OutputFormat).length > 0;
  }
  if (feature.kind === 'engine') {
    const other = feature.name === 'dot' ? 'neato' : 'dot';
    return engine === feature.name && draw(source, engine) !== draw(source, other);
  }
  const rest = withoutFeature(source, feature, CATALOG);
  if (rest === source) return false;
  const drawing = draw(rest, engine);
  // Taking out an attribute leaves good DOT, so a failure then means that the
  // engine needs it (nop needs pos). Elsewhere it may be this test's own error.
  if (drawing === null) return feature.kind === 'attribute' || feature.kind === 'type';
  return drawing !== draw(source, engine);
}

/** The features of an entry that no sample of the entry depends on. */
const idle = ({ ids, samples }: Entry): string[] =>
  ids.map((id) => FEATURES.get(id)!).filter(matters)
    .filter((feature) => !samples.some((sample) => dependsOn(sample, feature)))
    .map(({ id }) => id);

const planted = (id: string, source: string, engine = 'dot'): string[] =>
  idle({ heading: null, ids: [id], samples: [{ engine, source, line: 1, heading: null }] });

describe('the check that a keyword matters', () => {
  it.each([
    ['attribute:color', 'digraph { a [color=red] }'],
    ['type:rankdir', 'digraph { rankdir=LR; a -> b }'],
    ['shape:box', 'digraph { a [shape=box] }'],
    ['style:dashed', 'digraph { a [style="filled,dashed"] }'],
    ['arrow:dot', 'digraph { a -> b [arrowhead=dot] }'],
    ['html:TD.ALIGN', 'digraph { a [label=<<TABLE><TR><TD WIDTH="90" ALIGN="LEFT">x</TD></TR></TABLE>>] }'],
    ['html:HR', 'digraph { a [label=<<TABLE><TR><TD>x</TD></TR><HR/><TR><TD>y</TD></TR></TABLE>>] }'],
    ['syntax:strict', 'strict digraph { a -> b; a -> b }'],
    ['engine:circo', 'graph { a -- b -- c -- a }', 'circo'],
    ['format:json', 'graph { a }'],
  ])('accepts %s where it does something', (id, source, engine = 'dot') => {
    expect(planted(id, source, engine)).toEqual([]);
  });

  it.each([
    ['is not in the sample', 'attribute:color', 'digraph { a }'],
    ['has its default value', 'attribute:rankdir', 'digraph { rankdir=TB; a -> b }'],
    ['is a shape that is drawn anyway', 'shape:ellipse', 'digraph { a [shape=ellipse] }'],
    ['is an engine the sample does not use', 'engine:neato', 'graph { a -- b }'],
  ])('rejects a keyword that %s', (_what, id, source) => {
    expect(planted(id, source)).toEqual([id]);
  });

  it('asks nothing of a keyword without a visible effect', () => {
    expect(planted('attribute:comment', 'digraph { a }')).toEqual([]);
  });

  it('can take every part of the language out of a text', () => {
    // The graph in the catalog that shows the feature must change with it.
    const untouched = CATALOG.filter((f) => f.kind === 'syntax' && matters(f)).filter((f) => {
      const source = /^\w+ \S+: ([\s\S]*)$/.exec(f.evidence.render ?? '')?.[1] ?? '';
      return withoutFeature(source, f, CATALOG) === source;
    });
    expect(untouched.map(({ id }) => id)).toEqual([]);
  });
});

describe('the pictures in the samples', () => {
  const PUBLIC = fileURLToPath(new URL('../../docs-site/public', import.meta.url));

  it.each(Object.entries(SAMPLE_IMAGES))('%s has the size that the samples assume', (src, size) => {
    expect(existsSync(PUBLIC + src)).toBe(true);
    const svg = readFileSync(PUBLIC + src, 'utf8');
    expect(/<svg [^>]*width="(\d+)" height="(\d+)"/.exec(svg)?.slice(1).map(Number))
      .toEqual([size.w, size.h]);
  });
});

describe.each(PAGES)('samples of %s', (_file, { samples, entries }) => {
  it('draw without an error', () => {
    const failed = samples.filter(({ source, engine }) => draw(source, engine) === null);
    expect(failed.map(({ line }) => `line ${line}`)).toEqual([]);
  });

  it(`fit in ${MAX_SAMPLE_LINES} lines of ${MAX_SAMPLE_COLUMNS} characters`, () => {
    const tooLarge = samples.filter(({ source }) => {
      const lines = source.split('\n');
      return lines.length > MAX_SAMPLE_LINES || lines.some((l) => l.length > MAX_SAMPLE_COLUMNS);
    });
    expect(tooLarge.map(({ line }) => `line ${line}`)).toEqual([]);
  });

  it('depend on the keywords they explain', () => {
    expect(entries.flatMap(idle)).toEqual([]);
  });
});

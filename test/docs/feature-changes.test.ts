// SPDX-License-Identifier: EPL-2.0
/**
 * The docs follow the code: a feature that is new in the code needs an entry in
 * the catalog, and one that has gone must leave the catalog and the pages.
 * Engines, shapes, arrows, formats and colours are in catalog.test.ts.
 *
 * What this cannot see: an attribute whose name is put together in the code, and
 * new escapes, ports, types or record fields. Those need the rule in CLAUDE.md.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import { anchorOf, CATALOG } from '../../docs-site/.vitepress/docs-pages.js';
import {
  parse, render, setImageSizer, type OutputFormat,
} from '../../src/index.js';
import { added, mentions, removed, removedMessage } from '../helpers/feature-changes.js';
import {
  allTexts, attributeLookups, grammarRules, htmlNames, lookupsIn, ROOT, styleNames,
} from '../helpers/feature-sources.js';
import { readTopicPage } from '../helpers/docs-samples.js';
import { assignments, withoutFeature } from '../helpers/without-feature.js';

/** Some tests here read all of `src/`. With coverage, in CI, that takes longer than 5 s. */
vi.setConfig({ testTimeout: 60_000 });

const DOCS = join(ROOT, 'docs-site/docs');
const PAGES = new Map(readdirSync(DOCS).sort().map((file) =>
  [file.replace(/\.md$/, ''), readFileSync(join(DOCS, file), 'utf8')] as const));
const FEATURES = new Map(CATALOG.map((f) => [f.id, f]));

/** Looked up like attributes, but not for the writer of a graph. */
const INTERNAL_ATTRIBUTES = new Set([
  'attrs', // the name of an argument, in an error message
  'order', // written to the output by `phase`
  '_draw_', // xdot output
]);
/** The element that the parser puts around every label. */
const INTERNAL_HTML = new Set(['HTML']);
/** `<!-- -->` is not an element, so it is in no table. */
const HTML_ELSEWHERE = new Set(['comment']);

/** The features of each grammar rule; null for a rule that only helps others. */
const GRAMMAR_FEATURES: Readonly<Record<string, string[] | null>> = {
  Graph: ['empty-graph'], GraphEof: null, OptStrict: ['strict'], GraphType: ['graph', 'digraph'],
  OptGraphName: null, StmtList: null, Stmt: null, AttrStmt: ['graph-attributes', 'graph-assignment'],
  OptMacroName: null, AttrType: null, AttrListReq: ['attribute-list'],
  AttrList: ['multiple-attribute-lists'], AttrDefs: null, AttrAssignment: null,
  Compound: ['node-group'], Simple: null, NodeList: ['node-list'], Node: ['node', 'port'],
  EdgeChain: ['edge', 'edge-chain'], EdgeOp: ['edge-operator'], Subgraph: ['subgraph'],
  Atom: null, QAtom: ['string-concatenation'], QuotedString: ['quoted-string'],
  QChar: ['line-continuation'], HtmlString: ['html-string'], HtmlContent: null, HtmlChar: null,
  PlainAtom: null, Name: ['unquoted-name'], NumericLiteral: ['number'], StrictKw: null,
  GraphKw: null, DigraphKw: null, NodeKw: null, EdgeKw: null, SubgraphKw: null,
  NameContinue: null, ReservedWord: null, _: null, IgnoredBom: null,
  BlockComment: ['block-comment'], LineComment: ['line-comment'], ShellComment: ['hash-comment'],
};

const planted = (change: Partial<FeatureEntry>): FeatureEntry =>
  ({ ...FEATURES.get('attribute:skew')!, ...change });

describe('the messages', () => {
  it('say what to do about a new attribute', () => {
    const code = lookupsIn('src/common/glow.ts', "const glow = nodeAttr(n, g, 'glow');");
    expect(added('attribute', code, CATALOG)).toEqual([[
      'src/common/glow.ts:1 has the attribute "glow", which the docs do not know.',
      'Add it to docs-site/.vitepress/catalog/attribute.json and name its page in "topic". Then either',
      '  - write its entry on that page (plans/graphviz-docs/page-format.md), or',
      '  - open an issue for that, and add "docsTask": <its number>.',
    ].join('\n')]);
  });

  it('list what is left of a feature that has gone', () => {
    const gone = planted({ id: 'style:glow', kind: 'style', name: 'glow', topic: 'lines' });
    const pages = new Map([
      ['lines', '## glow {#glow}\n\n<KeywordFacts ids="style:glow" />\n'],
      ['fills', 'Not `glows`.\nSee `glow`, or `glow=1`.\n'],
    ]);
    expect(removed('style', new Map(), [gone], pages)).toEqual([[
      'style:glow: the code has no such name any more.',
      'If that was not meant, it is a bug in the code. If it was, take out',
      `  - its entry, docs-site/docs/lines.md#${anchorOf(gone)}`,
      '  - what else speaks of it: docs-site/docs/lines.md:3, docs-site/docs/fills.md:2',
      '  - its entry in docs-site/.vitepress/catalog/style.json',
    ].join('\n')]);
    expect(mentions({ id: 'style:other', name: 'other' }, pages)).toEqual([]);
  });
});

describe('lookupsIn', () => {
  it('finds each way to look up an attribute, and no other call', () => {
    const code = [
      "n.attrs.get('one');", "g.nodeDefaults.has('two');", "aggetGraph(g, 'three');",
      "edgeAttrDeclared(g, 'four');", "colors.get('red');", "n.attrs.get('not a name');",
      "// n.attrs.get('comment')", "log('five');", "e.attrs.get(head ? 'six' : 'seven');",
    ].join('\n');
    expect([...lookupsIn('a.ts', code)]).toEqual([
      ['one', 'a.ts:1'], ['two', 'a.ts:2'], ['three', 'a.ts:3'], ['four', 'a.ts:4'],
      ['six', 'a.ts:9'], ['seven', 'a.ts:9'],
    ]);
  });
});

describe('a feature that is new in the code', () => {
  it('is in the catalog: attributes', () => {
    expect(added('attribute', attributeLookups(), CATALOG, INTERNAL_ATTRIBUTES)).toEqual([]);
  });

  it('is in the catalog: HTML-like labels', () => {
    expect(added('html', htmlNames(), CATALOG, INTERNAL_HTML)).toEqual([]);
  });

  it('is in the catalog: styles', () => {
    expect(added('style', styleNames(), CATALOG)).toEqual([]);
  });

  it('is in the catalog: grammar rules', () => {
    // A new rule: add it to GRAMMAR_FEATURES, with its features or null.
    expect([...grammarRules().keys()].sort()).toEqual(Object.keys(GRAMMAR_FEATURES).sort());
    const features = Object.values(GRAMMAR_FEATURES).flatMap((names) => names ?? []);
    expect(features.filter((name) => !FEATURES.has(`syntax:${name}`))).toEqual([]);
  });
});

describe('a feature that has gone from the code', () => {
  beforeAll(() => setImageSizer(() => ({ w: 40, h: 20 })));
  afterAll(() => setImageSizer(null));

  it('is not in the catalog: HTML-like labels and styles', () => {
    expect(removed('html', htmlNames(), CATALOG, PAGES, HTML_ELSEWHERE)).toEqual([]);
    expect(removed('style', styleNames(), CATALOG, PAGES)).toEqual([]);
  });

  it('is not in the catalog: attributes, also those that change nothing you can see', () => {
    const used = CATALOG.filter(({ status }) => status !== 'ignored');
    expect(removed('attribute', allTexts(), used, PAGES)).toEqual([]);
  });

  /** The output for a graph, or null when it cannot be drawn. */
  const draw = (source: string, engine: string, format: string): string | null => {
    try {
      return render(parse(source), format as OutputFormat, { engine });
    } catch {
      return null;
    }
  };

  /** True when the graph in the catalog that shows the feature does not need it. */
  const doesNothing = (feature: FeatureEntry): boolean => {
    const [, engine, format, source] = /^(\S+) (\S+): ([\s\S]*)$/.exec(feature.evidence.render!)!;
    const drawing = draw(source!, engine!, format!);
    return drawing === null
      || drawing === draw(withoutFeature(source!, feature, CATALOG), engine!, format!);
  };

  it('is not in the catalog: everything that a graph can show', () => {
    const shown = CATALOG.filter(({ status, kind, evidence, noVisibleEffect }) =>
      (status === 'works' || status === 'partial') && evidence.render !== null
      && noVisibleEffect === null && kind !== 'engine' && kind !== 'format');
    expect(shown.length).toBeGreaterThan(400);
    const why = 'the graph in "evidence" looks the same without it.';
    expect(shown.filter(doesNothing).map((f) => removedMessage(f, why, PAGES))).toEqual([]);
  });
});

describe('the text of the pages', () => {
  const attributes = new Set(CATALOG.filter(({ kind }) => kind === 'attribute').map((f) => f.name));
  const htmlAttributes = new Set(CATALOG.filter(({ kind, name }) => kind === 'html' && name.includes('.'))
    .map(({ name }) => name.split('.')[1]!));

  it('sets only attributes that are in the catalog', () => {
    const unknown = [...PAGES].flatMap(([page, md]) => [
      ...readTopicPage(md).samples.flatMap(({ source }) => assignments(source).map(({ name }) => name)),
      ...[...md.matchAll(/`([A-Za-z_][\w-]*)=[^`]*`/g)].map((m) => m[1]!),
    ].filter((name) => !attributes.has(name) && !htmlAttributes.has(name) && name !== 'key')
      .map((name) => `${page}: ${name}`));
    expect([...new Set(unknown)]).toEqual([]);
  });

  it('links only to headings that exist', () => {
    const ids = (md: string): string[] => [...md.matchAll(/\{#([\w-]+)\}\s*$/gm)].map((m) => m[1]!);
    const dead = [...PAGES].flatMap(([page, md]) =>
      [...md.matchAll(/\]\((?:\.\/([\w-]+))?#([\w-]+)\)/g)]
        .filter(([, target, id]) => !ids(PAGES.get(target ?? page) ?? '').includes(id!))
        .map(([link]) => `${page}: ${link}`));
    expect(dead).toEqual([]);
  });
});

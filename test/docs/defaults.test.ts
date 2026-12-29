// SPDX-License-Identifier: EPL-2.0
/**
 * The defaults in the catalog, which the facts tables show: setting an attribute
 * to its default draws the same as leaving it out.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { FeatureEntry } from '../../docs-site/.vitepress/catalog/schema.js';
import { CATALOG } from '../../docs-site/.vitepress/docs-pages.js';
import { setImageSizer } from '../../src/index.js';
import { as, by, drawHere, type Drawn } from '../helpers/docs-render.js';
import { withoutFeature, withValue } from '../helpers/without-feature.js';

/** An engine, the default there, and a graph in which `@` is the place to set it. */
type Case = [engine: string, value: string, dot: string];

const NET = 'a -- b -- c -- d -- a -- c; d -- e';
const PARTS = 'a -- b; c -- d; e -- f';
const table = (cell: string, table = ''): string =>
  `graph { a [label=<<TABLE ${table}><TR><TD ${cell}>x</TD></TR></TABLE>>] }`;

/** Defaults that depend on the place, or that count only beside another setting. */
const CASES: Readonly<Record<string, readonly Case[]>> = {
  // 0.3 * sqrt(5) / 5
  'attribute:T0': [['fdp', '0.134164078649987', `graph { @ ${NET} }`]],
  'attribute:dir': [['dot', 'forward', 'digraph { a -> b [@] }'], ['dot', 'none', 'graph { a -- b [@] }']],
  'attribute:dpi': [['dot', '72', 'graph { @ a }']],
  'attribute:epsilon': [
    ['neato', '0.0001', `graph { @ ${NET} }`],
    ['neato', '0.0005', `graph { mode=KK; @ ${NET} }`],
    ['neato', '0.01', `graph { mode=sgd; @ ${NET} }`],
  ],
  'attribute:fillcolor': [
    ['dot', 'lightgrey', 'graph { a [style=filled @] }'],
    ['dot', 'lightgrey', 'graph { subgraph cluster_x { style=filled; @ a } }'],
    ['dot', 'red', 'digraph { a -> b [color=red @] }'],
  ],
  'attribute:headport': [['dot', 'center', 'digraph { a -> b [@] }']],
  'attribute:tailport': [['dot', 'center', 'digraph { a -> b [@] }']],
  'attribute:inputscale': [
    ['neato', '1', 'graph { @ a [pos="1,1!"]; b [pos="3,2!"] }'],
    ['fdp', '1', 'graph { @ a [pos="1,1!"]; b [pos="3,2!"] }'],
    ['nop', '72', 'graph { @ a [pos="1,1"]; b [pos="99,72"] }'],
  ],
  'attribute:label': [
    ['dot', 'a', 'graph { a [@] }'], ['dot', '', 'graph { @ a -- b }'], ['dot', '', 'graph { a -- b [@] }'],
  ],
  'attribute:labelangle': [['dot', '-25', 'digraph { a -> b [headlabel=h labeldistance=2 @] }']],
  'attribute:labeldistance': [['dot', '1', 'digraph { a -> b [headlabel=h labelangle=60 @] }']],
  'attribute:labelfontcolor': [['dot', 'red', 'digraph { a -> b [headlabel=h fontcolor=red @] }']],
  'attribute:labelfontname': [['dot', 'Courier', 'digraph { a -> b [headlabel=h fontname=Courier @] }']],
  'attribute:labelfontsize': [['dot', '20', 'digraph { a -> b [headlabel=h fontsize=20 @] }']],
  'attribute:labelloc': [
    ['dot', 'b', 'graph { label=x; @ a }'],
    ['dot', 't', 'graph { subgraph cluster_x { label=x; @ a } }'],
    ['dot', 'c', 'graph { a [height=2 @] }'],
  ],
  'attribute:layersep': [['dot', ':\t ', 'graph { layers="one:two"; @ a [layer=one]; b [layer=two] }']],
  'attribute:len': [['neato', '1', 'graph { a -- b [@] }'], ['fdp', '0.3', 'graph { a -- b [@] }']],
  'attribute:margin': [
    ['dot', '0', 'graph { @ a }'],
    ['dot', '8', 'graph { subgraph cluster_x { @ a } }'],
    // 8 and 4 points; the catalog has them rounded, as graphviz.org does.
    ['dot', '0.111111,0.0555556', 'graph { a [label="a long text" @] }'],
  ],
  'attribute:maxiter': [
    ['neato', '200', `graph { @ ${NET} }`],
    ['neato', '30', `graph { mode=sgd; @ ${NET} }`],
    ['neato', '500', `graph { mode=KK; @ ${NET} }`],
    ['fdp', '600', `graph { @ ${NET} }`],
  ],
  'attribute:orientation': [
    ['dot', '0', 'graph { a [shape=box @] }'], ['dot', 'portrait', 'graph { @ a -- b }'],
  ],
  'attribute:overlap': [
    ['fdp', '9:prism', `graph { node [width=2]; @ ${NET} }`],
    ['sfdp', 'prism0', `graph { node [width=2]; @ ${NET} }`],
    ['neato', 'true', `graph { node [width=2]; @ ${NET} }`],
    ['twopi', 'true', `graph { node [width=2]; @ ${NET} }`],
  ],
  'attribute:packmode': [['dot', 'node', `graph { pack=true; @ ${PARTS} }`]],
  'attribute:peripheries': [
    ['dot', '1', 'graph { a [@] }'], ['dot', '2', 'graph { a [shape=doublecircle @] }'],
    ['dot', '1', 'graph { subgraph cluster_x { @ a } }'],
  ],
  'attribute:ranksep': [['dot', '0.5', 'graph { @ a -- b }'], ['twopi', '1', `graph { @ ${NET} }`]],
  'attribute:resolution': [['dot', '72', 'graph { @ a }']],
  'attribute:splines': [['dot', 'true', `graph { @ ${NET} }`], ['neato', 'line', `graph { @ ${NET} }`]],
  'html:TD.BORDER': [['dot', '3', table('@', 'CELLBORDER="3"')], ['dot', '3', table('@', 'BORDER="3"')]],
  'html:TD.CELLPADDING': [['dot', '9', table('@', 'CELLPADDING="9"')]],
};

/** Not a value, but what happens without one: a formula with the lengths in the drawing. */
const NOT_A_VALUE = ['attribute:defaultdist'];

beforeAll(() => setImageSizer(() => ({ w: 40, h: 20 })));
afterAll(() => setImageSizer(null));

const usual = CATALOG.filter((f) => f.default !== null && f.evidence.render !== null
  && (f.status === 'works' || f.status === 'partial') && f.noVisibleEffect === null
  && !(f.id in CASES) && !NOT_A_VALUE.includes(f.id));

/** Sets it in the graph of the catalog that shows the feature. */
function inTheEvidence(feature: FeatureEntry): void {
  const [, engine, format, source] = /^(\S+) (\S+): ([\s\S]*)$/.exec(feature.evidence.render!)!;
  const draw = (dot: string): string => drawHere(as(format!, dot, engine)).text;
  const set = draw(withValue(source!, feature, feature.default!));
  expect(set).not.toBe('');
  expect(set).toBe(draw(withoutFeature(source!, feature, CATALOG)));
}

/** A port is in the title of its edge. */
const withoutTitles = (svg: string): string => svg.replace(/<title>.*?<\/title>/g, '');

function inACase(id: string, [engine, value, dot]: Case): void {
  const name = id.replace(/^\w+:(?:\w+\.)?/, '');
  const end = id.startsWith('attribute:') && /@ \w|@ a/.test(dot) ? ';' : '';
  const draw = (setting: string): Drawn => drawHere(by(engine, dot.replace('@', setting)));
  const set = draw(`${name}="${value}"${end}`);
  expect(set.messages).toBe('');
  expect(withoutTitles(set.text)).toBe(withoutTitles(draw('').text));
}

describe('the default in the catalog draws what leaving it out draws', () => {
  it.each(usual.map((f) => [f.id, f] as const))('%s', (_id, feature) => inTheEvidence(feature));

  it.each(Object.entries(CASES).flatMap(([id, cases]) => cases.map((c) => [id, c[1], c] as const)))(
    '%s=%s', (id, _value, defaultCase) => inACase(id, defaultCase));

  it('and the cases have the values that the catalog names', () => {
    // A default that is a phrase names its numbers and words.
    const named = ['dir', 'dpi', 'inputscale', 'len', 'overlap', 'ranksep', 'splines'];
    const missing = named.flatMap((name) => {
      const { default: text } = CATALOG.find(({ id }) => id === `attribute:${name}`)!;
      return CASES[`attribute:${name}`]!.filter(([, value]) => !text!.includes(value)).map(([, v]) => `${name}: ${v}`);
    });
    expect(missing).toEqual([]);
  });
});

/**
 * A minimum that holds only in some engines is a phrase, and not tested here. One of
 * a `partial` attribute is not either: its bug has a claim.
 */
const withMinimum = CATALOG.filter((f) => f.minimum !== null && !Number.isNaN(Number(f.minimum))
  && f.evidence.render !== null && f.status === 'works' && f.noVisibleEffect === null);

describe('a value below the minimum in the catalog draws what the minimum draws', () => {
  it.each(withMinimum.map((f) => [f.id, f] as const))(
    '%s', (_id, feature) => {
      const [, engine, format, source] = /^(\S+) (\S+): ([\s\S]*)$/.exec(feature.evidence.render!)!;
      const draw = (value: number): Drawn =>
        drawHere(as(format!, withValue(source!, feature, String(value)), engine));
      const minimum = Number(feature.minimum);
      expect(draw(minimum).failed).toBe(false);
      expect(draw(minimum - 1).text).toBe(draw(minimum).text);
    });
});

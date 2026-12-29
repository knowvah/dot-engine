// SPDX-License-Identifier: EPL-2.0
/**
 * Sentences from the docs, tested by drawing: see test/helpers/docs-claims.ts.
 * One that fails is out of date, or the code has a bug.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CATALOG } from '../../docs-site/.vitepress/docs-pages.js';
import { SAMPLE_IMAGES } from '../../docs-site/.vitepress/sample-images.js';
import { setImageSizer } from '../../src/index.js';
import {
  bug, check, claimMessage, differ, fails, higher, isOnPage, lacks, same, shows, silent, warns, wider,
  type Claim,
} from '../helpers/docs-claims.js';
import { TOPIC_PAGES } from '../helpers/docs-pages.js';
import { by, drawHere } from '../helpers/docs-render.js';
import { CLAIMS } from './claims/index.js';

/** Contents and index: they make no claims about drawings. */
const WITHOUT_CLAIMS = ['a-z', 'index', 'plugins'];

const BOX = 'graph { a [shape=box] }';
const PLAIN = 'graph { a }';

beforeAll(() => setImageSizer((src) => SAMPLE_IMAGES[src] ?? null));
afterAll(() => setImageSizer(null));

describe('a claim', () => {
  it.each<[string, Claim]>([
    ['same', same('', PLAIN, 'graph { a [shape=ellipse] }')],
    ['differ', differ('', PLAIN, BOX, by('neato', 'graph { a; b }'))],
    ['shows', shows('', PLAIN, '<ellipse', '>a</text>')],
    ['lacks', lacks('', PLAIN, '<polygon points', 'blue')],
    ['warns', warns('', 'graph { a [shape=hut] }', 'unknown shape hut')],
    ['silent', silent('', PLAIN)],
    ['fails', fails('', 'graph { a -> b }')],
    ['wider', wider('', PLAIN, 'graph { a; b }')],
    ['higher', higher('', PLAIN, 'graph { a -- b }')],
  ])('that is true passes: %s', (_kind, claim) => {
    expect(check(claim, drawHere)).toBeNull();
  });

  it.each<[string, Claim, RegExp]>([
    ['same', same('', PLAIN, BOX), /^the drawings differ$/],
    ['differ', differ('', PLAIN, BOX, PLAIN), /^two drawings are the same$/],
    ['shows', shows('', PLAIN, '<ellipse', 'blue'), /^the output lacks blue$/],
    ['lacks', lacks('', PLAIN, '<ellipse', 'blue'), /^the output has <ellipse$/],
    ['warns', warns('', PLAIN, 'unknown'), /^the messages are ""$/],
    ['silent', silent('', 'graph { a [shape=hut] }'), /^there is a message: .*hut/],
    ['fails', fails('', PLAIN), /^it is drawn$/],
    ['wider', wider('', PLAIN, PLAIN), /^the widths are 62 and 62$/],
    ['higher', higher('', 'graph { a -- b }', PLAIN), /^the heights are 116 and 44$/],
    ['a graph with a mistake', lacks('', 'graph {', 'x'), /^it cannot be drawn: /],
  ])('that is not true says why: %s', (_kind, claim, why) => {
    expect(check(claim, drawHere)).toMatch(why);
  });

  it('is looked up in the page without its line breaks', () => {
    expect(isOnPage(same('one line', PLAIN), 'In\none\nline.')).toBe(true);
    expect(isOnPage(same('one line', PLAIN), 'In one other line.')).toBe(false);
  });

  it('says what to correct', () => {
    const claim = same('Names are red.', PLAIN);
    expect(claimMessage('fonts', claim, 'it is blue').split('\n').slice(0, 2)).toEqual([
      'docs-site/docs/fonts.md says: "Names are red."', 'That is not true any more: it is blue.',
    ]);
    expect(claimMessage('fonts', bug(7, claim), 'it is blue').split('\n')[1])
      .toBe('That was so because of #7, which seems to be fixed: it is blue.');
  });
});

describe('the list of claims', () => {
  it('has every page', () => {
    expect([...Object.keys(CLAIMS), ...WITHOUT_CLAIMS].sort()).toEqual([...TOPIC_PAGES.keys()]);
  });

  it('has every bug that the catalog names', () => {
    const named = CATALOG.flatMap(({ statusNote }) => [...(statusNote ?? '').matchAll(/#(\d+)/g)])
      .map((m) => Number(m[1]));
    const tested = new Set(Object.values(CLAIMS).flat().map(({ issue }) => issue));
    // To test one, write a claim with bug(<issue>, …), so that the docs follow when it is fixed.
    expect([...new Set(named)].filter((issue) => !tested.has(issue))).toEqual([]);
  });
});

describe.each(Object.entries(CLAIMS))('what %s says', (page, claims) => {
  it('is still on the page', () => {
    // The sentence has changed: change `says` too, and look whether the graphs still show it.
    expect(claims.filter((claim) => !isOnPage(claim, TOPIC_PAGES.get(page)!)).map(({ says }) => says))
      .toEqual([]);
  });

  it('is true', () => {
    const messages = claims.flatMap((claim) => {
      const why = check(claim, drawHere);
      return why === null ? [] : [claimMessage(page, claim, why)];
    });
    expect(messages).toEqual([]);
  });
});

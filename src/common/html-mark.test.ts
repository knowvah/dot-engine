// SPDX-License-Identifier: EPL-2.0

/**
 * #385: the html mark is U+DFFF, which no input holds, so a quoted string that
 * starts with the byte 0x01 is plain text, as in C. Expected text is native's
 * (carried 16.1.3, input on stdin): probes h01, h02, h06 of
 * plans/issue-404-scan-refstr-audit, `-Tdot` and `-Tplain`, stdout and stderr.
 * @see lib/cgraph/refstr.c:aghtmlstr, agstrdup_html ; lib/cgraph/scan.l:endstr_html
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { agseterrf } from './agerr.js';
import { GETATTR_HTML_PREFIX, HTML_STRING_MARK, isHtmlValue, markHtml, textOf } from './html-string.js';
import { createGraph, parse, render } from '../index.js';

const C1 = '\x01';

const H01 = `digraph G { a [comment="${C1}x> ; evil=<y"] }`;
const H02 = `digraph G { "${C1}n" [label="${C1}x> ; evil=<y"] }`;
const H06 = `digraph { "${C1}p" -> b [key="${C1}k"]; a:"${C1}p" -> b; "${C1}k" = 1; a ["${C1}attr"=v] }`;

const NO_WIDTH = 'Warning: no value for width of ASCII character 1. Falling back to 0\n';

const native = {
  h01: {
    dot: ['digraph G {', '\tgraph [bb="0,0,54,36"];', '\tnode [label="\\N"];',
      `\ta\t[comment="${C1}x> ; evil=<y",`, '\t\theight=0.5,', '\t\tpos="27,18",', '\t\twidth=0.75];', '}', ''],
    plain: ['graph 1 0.75 0.5', 'node a 0.375 0.25 0.75 0.5 a solid ellipse black lightgrey', 'stop', ''],
    messages: [] as string[],
  },
  h02: {
    dot: ['digraph G {', '\tgraph [bb="0,0,118.05,36"];', '\tnode [label="\\N"];',
      `\t"${C1}n"\t[height=0.5,`, `\t\tlabel="${C1}x> ; evil=<y",`, '\t\tpos="59.024,18",', '\t\twidth=1.6396];', '}', ''],
    plain: ['graph 1 1.6396 0.5',
      `node "${C1}n" 0.81978 0.25 1.6396 0.5 "${C1}x> ; evil=<y" solid ellipse black lightgrey`, 'stop', ''],
    messages: [NO_WIDTH],
  },
  h06: {
    dot: ['digraph {', `\tgraph ["${C1}k"=1,`, '\t\tbb="0,0,126,108"', '\t];', '\tnode [label="\\N"];',
      `\t"${C1}p"\t[height=0.5,`, '\t\tpos="27,90",', '\t\twidth=0.75];',
      '\tb\t[height=0.5,', '\t\tpos="63,18",', '\t\twidth=0.75];',
      `\ta\t["${C1}attr"=v,`, '\t\theight=0.5,', '\t\tpos="99,90",', '\t\twidth=0.75];',
      `\t"${C1}p" -> b\t[key="${C1}k",`,
      '\t\tpos="e,54.696,35.147 35.35,72.765 39.575,64.548 44.808,54.373 49.581,45.093"];',
      `\ta:"${C1}p" -> b\t[pos="e,71.304,35.147 90.65,72.765 86.425,64.548 81.192,54.373 76.419,45.093"];`,
      '}', ''],
    plain: ['graph 1 1.75 1.5',
      `node "${C1}p" 0.375 1.25 0.75 0.5 "${C1}p" solid ellipse black lightgrey`,
      'node b 0.875 0.25 0.75 0.5 b solid ellipse black lightgrey',
      'node a 1.375 1.25 0.75 0.5 a solid ellipse black lightgrey',
      `edge "${C1}p" b 4 0.49097 1.0106 0.54966 0.8965 0.62234 0.75518 0.68862 0.62629 solid black`,
      'edge a b 4 1.259 1.0106 1.2003 0.8965 1.1277 0.75518 1.0614 0.62629 solid black', 'stop', ''],
    messages: [NO_WIDTH, `node a, port ${C1}p unrecognized\n`],
  },
};

const SOURCES = { h01: H01, h02: H02, h06: H06 } as const;

describe('a quoted string that starts with 0x01 is text (#385)', () => {
  const messages: string[] = [];
  beforeEach(() => {
    messages.length = 0;
    agseterrf((s) => {
      messages.push(s);
      return 0;
    });
  });
  afterEach(() => {
    agseterrf(null);
  });

  /** The finished message lines (agerr hands the prefix and the text apart). */
  const lines = (): string[] => messages.filter((m) => m.endsWith('\n'));

  for (const probe of ['h01', 'h02', 'h06'] as const) {
    it(`${probe}: dot, plain and the messages equal native`, () => {
      expect(render(parse(SOURCES[probe]), 'dot', { engine: 'dot' })).toBe(native[probe].dot.join('\n'));
      expect(lines()).toEqual(native[probe].messages);
      messages.length = 0;
      expect(render(parse(SOURCES[probe]), 'plain', { engine: 'dot' })).toBe(native[probe].plain.join('\n'));
    });

    it(`${probe}: xdot, json and svg keep the 0x01 and hold no mark`, () => {
      // xdot and svg write the byte as native does; json writes JSON's escape
      // for it (JSON.stringify), which reads back as the same string.
      const forms = { xdot: [C1, '\\u0001'], svg: [C1, '\\u0001'], json: ['\\u0001', C1] } as const;
      for (const [format, [held, absent]] of Object.entries(forms) as [keyof typeof forms, readonly [string, string]][]) {
        const out = render(parse(SOURCES[probe]), format, { engine: 'dot' });
        expect(out.includes(HTML_STRING_MARK), format).toBe(false);
        expect(out.includes(held), format).toBe(true);
        expect(out.includes(absent), format).toBe(false);
      }
    });
  }

  it('h02: the node is named with its 0x01 and is no html string', () => {
    const g = parse(H02);
    expect([...g.nodes.keys()]).toEqual([`${C1}n`]);
    expect(isHtmlValue(g.nodes.get(`${C1}n`)!.attrs.getRaw('label')!)).toBe(false);
  });

  it('h06: an edge key, a graph attribute name and a node attribute name keep their 0x01', () => {
    const g = parse(H06);
    expect(g.edges[0]!.name).toBe(`${C1}k`);
    expect(g.attrs.get(`${C1}k`)).toBe('1');
    expect(g.nodes.get('a')!.attrs.get(`${C1}attr`)).toBe('v');
  });
});

describe('U+DFFF, the mark', () => {
  it('is what an html literal is stored with', () => {
    const raw = parse('digraph { a [label=<<b>x</b>>] }').nodes.get('a')!.attrs.getRaw('label');
    expect(raw).toBe(markHtml('<b>x</b>'));
    expect(raw!.charCodeAt(0)).toBe(0xdfff);
    expect(textOf(raw!)).toBe('<b>x</b>');
  });

  it('in a string given to parse is read as U+FFFD, never as html', () => {
    const g = parse('digraph { a [label="\uDFFF<b>x</b>"] }');
    expect(g.nodes.get('a')!.attrs.getRaw('label')).toBe('�<b>x</b>');
    const plain = render(g, 'plain', { engine: 'dot' });
    expect(plain).toContain('"�<b>x</b>"');
  });

  it('in a value given to setAttr is read as U+FFFD, never as html', () => {
    const b = createGraph();
    b.addNode('a').setAttr('label', '\uDFFF<b>x</b>');
    expect(b.graph.nodes.get('a')!.attrs.getRaw('label')).toBe('�<b>x</b>');
  });
});

describe('the builder boundary (AD-8)', () => {
  it('getAttr reports an html value as U+0001 + markup; setHtmlAttr stores the mark', () => {
    expect(GETATTR_HTML_PREFIX).toBe('\u0001'); // the #385 ruling
    const b = createGraph();
    const n = b.addNode('a');
    n.setHtmlAttr('label', '<b>x</b>');
    expect(n.getAttr('label')).toBe(`${GETATTR_HTML_PREFIX}<b>x</b>`);
    expect(b.graph.nodes.get('a')!.attrs.getRaw('label')).toBe(markHtml('<b>x</b>'));
  });

  it('setAttr(k, getAttr(k)) gives the plain text, U+0001 included', () => {
    const b = createGraph();
    const n = b.addNode('a');
    n.setHtmlAttr('label', '<b>x</b>');
    n.setAttr('label', n.getAttr('label')!);
    expect(isHtmlValue(b.graph.nodes.get('a')!.attrs.getRaw('label')!)).toBe(false);
    const plain = render(b.graph, 'plain', { engine: 'dot' });
    expect(plain).toContain(`"${C1}<b>x</b>"`);
  });

  it('edges and graphs report the same way', () => {
    const b = createGraph();
    b.setHtmlAttr('label', '<i>g</i>');
    const e = b.addEdge('a', 'b');
    e.setHtmlAttr('label', '<i>e</i>');
    expect(b.getAttr('label')).toBe(`${GETATTR_HTML_PREFIX}<i>g</i>`);
    expect(e.getAttr('label')).toBe(`${GETATTR_HTML_PREFIX}<i>e</i>`);
    e.setAttr('color', 'red');
    expect(e.getAttr('color')).toBe('red');
    expect(e.getAttr('missing')).toBeUndefined();
  });
});

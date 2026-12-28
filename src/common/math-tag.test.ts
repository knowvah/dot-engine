// SPDX-License-Identifier: EPL-2.0
/** The `<MATH>` tag of HTML-like labels, end to end with a fake renderer (ADR-0011). */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  agseterrf, parse, render, renderSvg, setMathRenderer, setTextMeasurer, EstimateTextMeasurer,
} from '../index.js';
import { parseHtmlLabel } from './htmltable-parse.js';
import type { MathOptions, MathRenderer, MathResult } from '../index.js';

const DRAWING = { width: 50, height: 40, depth: 10, svg: '<path d="M0 0"/>' };
const NO_RENDERER = 'Error: no math renderer: set one with setMathRenderer\nin label of node a\n';

interface Call { source: string; options: MathOptions }

function fake(result: (source: string) => MathResult = () => DRAWING): MathRenderer & { calls: Call[] } {
  const calls: Call[] = [];
  return { calls, render(source, options) { calls.push({ source, options }); return result(source); } };
}

let messages = '';
beforeEach(() => {
  messages = '';
  agseterrf((m) => { messages += m; });
  setTextMeasurer(new EstimateTextMeasurer());
});
afterEach(() => {
  setMathRenderer(null);
  setTextMeasurer(undefined);
  agseterrf(null);
});

const svgOf = (label: string, attrs = ''): string =>
  renderSvg(`graph { a [shape=box, label=<${label}>${attrs}] }`, 'dot');

/** The source handed to the renderer for a node with `label`. */
function sourceOf(label: string): string[] {
  const r = fake();
  setMathRenderer(r);
  svgOf(label);
  expect(messages).toBe('');
  return r.calls.map((c) => c.source);
}

interface Placed { x: number; y: number }
const mathAt = (svg: string): Placed[] =>
  [...svg.matchAll(/<g color=[^>]*translate\(([-\d.]+) ([-\d.]+)\)">/g)].map((m) => ({ x: +m[1]!, y: +m[2]! }));
const textAt = (svg: string): Placed[] =>
  [...svg.matchAll(/<text [^>]*x="([-\d.]+)" y="([-\d.]+)"/g)].map((m) => ({ x: +m[1]!, y: +m[2]! }));
/** Top and bottom of the node's box. */
function boxOf(svg: string): { top: number; bottom: number } {
  const ys = /<polygon fill="none" stroke="black" points="([^"]*)"/.exec(svg)![1]!
    .split(' ').map((p) => +p.split(',')[1]!);
  return { top: Math.min(...ys), bottom: Math.max(...ys) };
}

describe('<MATH>', () => {
  it('is drawn inline, next to text and on its baseline', () => {
    const r = fake();
    setMathRenderer(r);
    const svg = svgOf('Energy: <MATH>E = mc^2</MATH> or so');
    expect(r.calls).toEqual([
      { source: 'E = mc^2', options: { format: 'latex', fontsize: 14, display: false } },
    ]);
    const [math] = mathAt(svg);
    const [before, after] = textAt(svg);
    expect(math!.y).toBe(before!.y);
    expect(math!.y).toBe(after!.y);
    expect(after!.x - math!.x).toBeCloseTo(DRAWING.width, 1);
    expect(math!.x).toBeGreaterThan(before!.x);
    expect(svg).toContain(DRAWING.svg);
    expect(messages).toBe('');
  });

  it.each([
    ['alone', '<MATH>x</MATH>'],
    ['with text', 'a <MATH>x</MATH>'],
    ['above a line of text', '<MATH>x</MATH><BR/>text'],
    ['below a line of text', 'text<BR/><MATH>x</MATH>'],
    ['in a cell', '<TABLE><TR><TD><MATH>x</MATH></TD></TR></TABLE>'],
  ])('has room for its height and depth %s', (_where, label) => {
    setMathRenderer(fake());
    const svg = svgOf(label, ', margin=0');
    const { top, bottom } = boxOf(svg);
    const baseline = mathAt(svg)[0]!.y;
    expect(baseline - (DRAWING.height - DRAWING.depth)).toBeGreaterThanOrEqual(top - 0.01);
    expect(baseline + DRAWING.depth).toBeLessThanOrEqual(bottom + 0.01);
  });

  it('does not overlap the lines above and below it', () => {
    setMathRenderer(fake());
    const svg = svgOf('one<BR/>two <MATH>x</MATH><BR/>three');
    const [one, two, three] = textAt(svg);
    expect(mathAt(svg)[0]!.y).toBe(two!.y);
    expect(two!.y - (DRAWING.height - DRAWING.depth)).toBeGreaterThanOrEqual(one!.y);
    expect(three!.y - two!.y).toBeGreaterThanOrEqual(DRAWING.depth + 10);
  });

  it('keeps small math on a line as high as text', () => {
    setMathRenderer(fake(() => ({ ...DRAWING, height: 2, depth: -3 })));
    const withMath = boxOf(svgOf('ab <MATH>-</MATH>', ', margin=0, height=0'));
    const withText = boxOf(svgOf('ab c', ', margin=0, height=0'));
    expect(withMath.bottom - withMath.top).toBeCloseTo(withText.bottom - withText.top, 5);
  });

  it('works on nodes, edges, clusters and the graph', () => {
    const r = fake();
    setMathRenderer(r);
    const l = (s: string): string => `<<MATH>${s}</MATH>>`;
    const svg = renderSvg(`digraph { label=${l('g')}
      subgraph cluster_0 { label=${l('k')}; a [label=${l('n')}, xlabel=${l('nx')}] }
      a -> b [label=${l('e')}, xlabel=${l('ex')}, headlabel=${l('h')}, taillabel=${l('t')}] }`, 'dot');
    expect(new Set(r.calls.map((c) => c.source))).toEqual(new Set(['g', 'k', 'n', 'nx', 'e', 'ex', 'h', 't']));
    expect(mathAt(svg)).toHaveLength(8);
  });

  it.each(['neato', 'fdp', 'sfdp', 'twopi', 'circo', 'osage', 'patchwork'] as const)('works with %s', (engine) => {
    setMathRenderer(fake());
    const svg = renderSvg('graph { node [label=<<MATH>x</MATH>>]; a -- b }', engine);
    expect(mathAt(svg)).toHaveLength(2);
  });

  it('takes the size and colour of the font around it, and no other style', () => {
    const r = fake();
    setMathRenderer(r);
    const svg = svgOf('<FONT COLOR="red" POINT-SIZE="20"><B><SUP><MATH>x</MATH></SUP></B></FONT><MATH>y</MATH>', ', fontcolor=blue');
    expect(r.calls.map((c) => c.options.fontsize)).toEqual([20, 14]);
    expect(svg.match(/<g color="[^"]*"/g)).toEqual(['<g color="red"', '<g color="blue"']);
  });

  it('takes the font face around it for the text of an error', () => {
    expect(svgOf('<FONT FACE="Courier"><MATH>x</MATH></FONT>')).toMatch(/font-family="Courier[^>]*>Install a math renderer</);
  });

  it('takes the font around its table', () => {
    const r = fake();
    setMathRenderer(r);
    const svg = svgOf('<FONT COLOR="red" POINT-SIZE="20"><TABLE><TR><TD><MATH>x</MATH></TD></TR></TABLE></FONT>');
    expect(r.calls.map((c) => c.options.fontsize)).toEqual([20]);
    expect(svg).toContain('<g color="red"');
  });

  it('leaves a plain label on the edge with labelaligned, and is upright itself', () => {
    setMathRenderer(fake());
    const svg = renderSvg('digraph { a -> b [labelaligned=true, label=plain, headlabel=<<MATH>y</MATH>>] }', 'dot');
    expect(svg).toMatch(/<textPath[^>]*>[^]*plain/);
    expect(mathAt(svg)[0]!.y).toBeLessThan(-30); // between the nodes, not at the origin
  });

  it('gives xdot the source in the space of the drawing', () => {
    setMathRenderer(fake());
    const out = render(parse('graph { a [label=<a <MATH>\\frac{b}{c}</MATH>>] }'), 'xdot', { engine: 'dot' });
    expect(out.replace(/\\\n/g, '')).toMatch(/-1 50 11 -\\+frac\{b\}\{c\}/);
  });
});

describe('the source in <MATH>', () => {
  it.each([
    ['the tag in lower case', '<math>x</math>', ['x']],
    ['entities', '<MATH>a &amp; b &lt; c &#945; &alpha;</MATH>', ['a & b < c \u03b1 \u03b1']],
    ['CDATA', '<MATH><![CDATA[a & b < c > d &amp; e]]></MATH>', ['a & b < c > d &amp; e']],
    ['brackets in CDATA', '<MATH><![CDATA[[0,1]<x>]]></MATH>', ['[0,1]<x>']],
    ['CDATA next to text', '<MATH>a<![CDATA[&]]>b</MATH>', ['a&b']],
    ['a comment', '<MATH>a<!-- no -->b</MATH>', ['ab']],
    ['new lines, which end a command', '<MATH>\\alpha\nx\\\\\ty</MATH>', ['\\alpha\nx\\\\\ty']],
    ['no DOT escapes', '<MATH>\\N \\n \\Gamma</MATH>', ['\\N \\n \\Gamma']],
    ['two formulas', '<MATH>a</MATH><MATH>b</MATH>', ['a', 'b']],
    ['only blanks', 'a<MATH> \n </MATH>', []],
  ])('%s', (_what, label, sources) => {
    expect(sourceOf(label)).toEqual(sources);
  });

  it('does not change the text around it', () => {
    setMathRenderer(fake());
    expect(svgOf('a\nb<MATH>x</MATH>c\nd')).toMatch(/>ab<\/text>[^]*>cd<\/text>/);
  });
});

describe('errors of <MATH>', () => {
  it('puts a text in place of the formula and keeps the rest', () => {
    setMathRenderer(fake((s) => (s === 'bad' ? { error: 'why' } : DRAWING)));
    const svg = svgOf('one <MATH>bad</MATH> two <MATH>x</MATH>');
    expect([...svg.matchAll(/>([^<>]+)<\/text>/g)].map((m) => m[1])).toEqual(['one ', 'Invalid LaTeX', ' two ']);
    expect(mathAt(svg)).toHaveLength(1);
    expect(messages).toBe('Error: invalid LaTeX: why\nin label of node a\n');
  });

  it('asks for a renderer, once a label', () => {
    const svg = svgOf('one <MATH>x</MATH> <MATH>y</MATH>');
    expect(svg.match(/>Install a math renderer<\/text>/g)).toHaveLength(2);
    expect(svg).toContain('>one </text>');
    expect(messages).toBe(NO_RENDERER);
  });

  it.each([
    ['another tag', '<MATH>a<B>b</B></MATH>'],
    ['nothing', '<MATH></MATH>'],
    ['nothing', '<MATH/>'],
    ['a table', '<MATH><TABLE><TR><TD>a</TD></TR></TABLE></MATH>'],
  ])('is a syntax error with %s in it: %s', (_what, label) => {
    setMathRenderer(fake());
    svgOf(label);
    expect(messages).toMatch(/^Error: syntax error in line 1 \n\.\.\. .* \.\.\.\nin label of node a\n$/);
  });

  it('ignores an attribute, with a warning', () => {
    setMathRenderer(fake());
    expect(mathAt(svgOf('<MATH display="block">x</MATH>'))).toHaveLength(1);
    expect(messages).toBe('Warning: Illegal attribute display in <MATH> - ignored\nin label of node a\n');
  });

  it('is quiet in a caller that only inspects the label', () => {
    const label = parseHtmlLabel('a <MATH>x</MATH>');
    expect(label).toEqual({ kind: 'text', texts: [{ kind: 'text', items: [{ text: 'a ' }, { text: 'x' }] }] });
    expect(messages).toBe('');
  });

  it('is not allowed between the cells of a table', () => {
    setMathRenderer(fake());
    svgOf('<TABLE><TR><MATH>x</MATH><TD>a</TD></TR></TABLE>');
    expect(messages).toContain('Error: syntax error in line 1');
  });
});

// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import { DOMParser } from '@xmldom/xmldom';
import type { MathDrawing, MathOptions } from '@knowvah/dot-engine';
import { createMathRenderer } from '../src/index.js';
import { MAX_SIZE_EM, MAX_SOURCE_LENGTH } from '../src/limits.js';

const DISPLAY: MathOptions = { format: 'latex', fontsize: 14, display: true };
const renderer = createMathRenderer();

function draw(source: string, options: MathOptions = DISPLAY): MathDrawing {
  const r = renderer.render(source, options);
  if ('error' in r) throw new Error(`${source}: ${r.error}`);
  return r;
}

function errorOf(source: string, options: MathOptions = DISPLAY): string {
  const r = renderer.render(source, options);
  if (!('error' in r)) throw new Error(`${source}: drawn, not refused`);
  return r.error;
}

const FORMULAS = [
  'x', '-', String.raw`\Gamma = \frac{a}{b}`, String.raw`\sqrt[3]{\frac{a}{b}}`,
  String.raw`\begin{pmatrix}a&b\\c&d\end{pmatrix}`, String.raw`\begin{align}a&=b\\c&=d\end{align}`,
  String.raw`\left(\begin{matrix}a\\b\\c\\d\\e\end{matrix}\right\}`, String.raw`\overbrace{abcdefghijklm}^x`,
  String.raw`\widehat{abcdefg}`, String.raw`\boxed{x}`, String.raw`a \pmod{n}`, String.raw`\varliminf x`,
  String.raw`\begin{array}{|c:c|}\hline a&b\\\hdashline c&d\end{array}`, String.raw`\rule{1em}{2em}`,
  String.raw`\text{a\_b \{\} \$ \& \# \% \^{} \~{}}`, String.raw`\text{é 日本 <b> "}`,
  String.raw`\mathbb{R}\mathfrak{g}\mathcal{L}\oint`, String.raw`\label{e} x`, 'x % comment',
];

describe('drawings', () => {
  it.each(FORMULAS)('%s is well-formed, and has only what a label may hold', (source) => {
    const { svg, width, height } = draw(source);
    const problems: string[] = [];
    const onError = (_level: string, message: string): void => { problems.push(message); };
    new DOMParser({ onError }).parseFromString(`<g>${svg}</g>`, 'image/svg+xml');
    expect(problems).toEqual([]);
    expect(svg).not.toMatch(/ (?:id|class|style|href|on\w+|data-[\w-]+)=/);
    expect(svg).not.toMatch(/black/);
    expect(svg).toContain('currentColor');
    expect(width).toBeGreaterThan(0);
    expect(height).toBeGreaterThan(0);
  });

  it('gives sizes in points, in proportion to the font size', () => {
    const small = draw('x', { ...DISPLAY, fontsize: 10 });
    const large = draw('x', { ...DISPLAY, fontsize: 20 });
    // The advance of the italic x of the TeX fonts is 0.572 em.
    expect(small.width).toBeCloseTo(5.72, 5);
    expect(large.width).toBeCloseTo(11.44, 5);
    expect(large.height).toBeCloseTo(2 * small.height, 5);
    expect(large.depth).toBeCloseTo(2 * small.depth, 5);
    expect(small.svg).toContain('<g transform="scale(0.01)">');
  });

  it('measures the depth from the baseline', () => {
    expect(draw('y').depth).toBeCloseTo(0.205 * 14, 1);
    expect(draw(String.raw`\rule{1em}{2em}`)).toMatchObject({ width: 14, height: 28 });
    expect(draw(String.raw`\rule{1em}{2em}`).depth).toBeCloseTo(0, 5);
  });

  it('sets display style larger than inline style', () => {
    const inline = draw(String.raw`\frac{a}{b}`, { ...DISPLAY, display: false });
    expect(draw(String.raw`\frac{a}{b}`).height).toBeGreaterThan(inline.height);
  });

  it.each([
    ['c:c', '', 'line', ' stroke-dasharray="140"'],
    [':c:', String.raw`\hdashline`, 'rect', ' stroke-dasharray="140"'],
    ['|c|', String.raw`\hline`, 'rect', ''],
  ])('draws the lines of {%s}, which MathJax leaves to its style sheet', (columns, rule, element, dashes) => {
    const row = columns === 'c:c' ? 'a&b' : 'a';
    const { svg } = draw(String.raw`\begin{array}{${columns}}${rule} ${row}\\${rule}\end{array}`);
    const lines = svg.match(new RegExp(`<${element} [^>]*>`, 'g'))!;
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(` fill="none" stroke-width="70"${dashes}`);
    expect(lines[0]!.includes('stroke-dasharray')).toBe(dashes !== '');
  });

  it('makes a multline only as wide as its rows need', () => {
    const { width } = draw(String.raw`\begin{multline}a\\b\end{multline}`);
    expect(width).toBeGreaterThan(draw('a').width);
    expect(width).toBeLessThan(4 * 14);
  });

  it('keeps nothing from one formula to the next', () => {
    const first = draw(String.raw`\label{e} x`);
    expect(errorOf(String.raw`\frac{a}{`)).toBe('Missing close brace');
    expect(draw(String.raw`\label{e} x`)).toEqual(first);
    expect(createMathRenderer().render('x', DISPLAY)).toEqual(draw('x'));
  });
});

describe('errors', () => {
  it.each([
    [String.raw`\frac{a}{`, 'Missing close brace'],
    [String.raw`\ny`, String.raw`Undefined control sequence \ny`],
    [String.raw`x \tag{1}`, String.raw`\tag is not supported`],
    [String.raw`x \tag*{1}`, String.raw`\tag is not supported`],
    [String.raw`x \nonumber`, 'a formula as wide as the page is not supported'],
  ])('%s: %s', (source, message) => {
    expect(errorOf(source)).toBe(message);
  });

  it('reports a format it does not know', () => {
    expect(errorOf('x', { ...DISPLAY, format: 'mathml' as 'latex' })).toBe('unknown math format "mathml"');
  });
});

describe('untrusted input', () => {
  it.each([
    [String.raw`\ref{a}`, String.raw`\ref is not supported`],
    [String.raw`\eqref{a}`, String.raw`\eqref is not supported`],
    [String.raw`\DeclareMathOperator{\q}{q}`, String.raw`\DeclareMathOperator is not supported`],
    [String.raw`\text{\ref{a}}`, '<a> is not allowed in a formula'],
    [String.raw`\mmlToken{mi}[href="javascript:alert(1)"]{y}`, '<a> is not allowed in a formula'],
    [String.raw`\text{\mmlToken{mi}[href="javascript:alert(1)"]{y}}`, '<a> is not allowed in a formula'],
    [String.raw`\mmlToken{mi}[id="q"]{y}`, 'id="q" is not allowed in a formula'],
    [String.raw`\mmlToken{mi}[class="q"]{y}`, 'class="q" is not allowed in a formula'],
    [String.raw`\mmlToken{mi}[style="color:red"]{y}`, 'style="color: red;" is not allowed in a formula'],
    [String.raw`\mmlToken{mi}[mathcolor="url(http://e/)"]{y}`, 'fill="url(http://e/)" is not allowed in a formula'],
  ])('refuses %s', (source, message) => {
    expect(errorOf(source)).toBe(message);
  });

  it.each([
    'href', 'class', 'cssId', 'style', 'color', 'unicode', 'require', 'def', 'let', 'newcommand', 'includegraphics',
  ])('does not know \\%s', (name) => {
    expect(errorOf(`\\${name}{a}{b}`)).toBe(`Undefined control sequence \\${name}`);
  });

  it('does not let a formula define a command', () => {
    errorOf(String.raw`\DeclareMathOperator{\q}{q}\q`);
    expect(errorOf(String.raw`\q`)).toBe(String.raw`Undefined control sequence \q`);
  });

  it('refuses characters that XML cannot hold', () => {
    expect(errorOf('\u0001')).toBe('U+0001 is not allowed in a formula');
    expect(errorOf('\\text{\ud800}')).toBe('U+D800 is not allowed in a formula');
  });

  it('limits the length of the source', () => {
    const longest = 'x'.padEnd(MAX_SOURCE_LENGTH);
    expect(draw(longest).width).toBe(draw('x').width);
    expect(errorOf(`${longest} `)).toBe(`longer than ${MAX_SOURCE_LENGTH} characters`);
  });

  it('limits the size of the drawing', () => {
    expect(draw(`\\rule{${MAX_SIZE_EM}em}{1em}`).width).toBe(MAX_SIZE_EM * 14);
    const message = `larger than ${MAX_SIZE_EM} em`;
    expect(errorOf(`\\rule{${MAX_SIZE_EM + 1}em}{1em}`)).toBe(message);
    expect(errorOf(`\\rule{1em}{${MAX_SIZE_EM + 1}em}`)).toBe(message);
  });

  it('survives deep nesting', () => {
    const depth = Math.floor((MAX_SOURCE_LENGTH - 1) / 3);
    renderer.render(`${'x^{'.repeat(Math.floor((MAX_SOURCE_LENGTH - 1) / 4))}x`, DISPLAY);
    renderer.render(`${'{'.repeat(depth)}x${'}'.repeat(depth)}`, DISPLAY);
    expect(draw('x').width).toBeCloseTo(0.572 * 14, 5);
  });
});

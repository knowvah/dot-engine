// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import { parse } from '../parser/index.js';
import type { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import { splitMathSource, texText } from './math-source.js';

const graph = parse('digraph G1 { "a_b" -> c [label="on"] }');
const node = [...graph.nodes.values()][0] as Node;
const edge = [...graph.edges][0] as Edge;
const lines = (s: string): unknown => splitMathSource(s, node).lines;

describe('splitMathSource (ADR-0011 items 6 and 7)', () => {
  it.each([
    ['\\Gamma = \\frac{a}{b}'],
    ['\\nu\\lambda\\rho\\Theta\\Eta\\Lambda'],
    ['a & b \\\\ c & d'],
    ['x\\ny'],
    ['\\\\n'],
    ['\\{x\\}\\,y'],
    ['a\nb'],
    ['x\\'],
  ])('passes %j to the renderer unchanged', (src) => {
    expect(lines(src)).toEqual([{ text: src, just: 'n' }]);
  });

  it('ends a line at \\n, \\l and \\r that stand alone, with their justification', () => {
    expect(lines('a\\n b\\l{c}\\r')).toEqual([
      { text: 'a', just: 'n' }, { text: ' b', just: 'l' }, { text: '{c}', just: 'r' },
    ]);
  });

  it('puts names in as text', () => {
    expect(lines('\\N^2 \\G')).toEqual([{ text: '\\text{a\\_b}^2 \\text{G1}', just: 'n' }]);
    expect(splitMathSource('\\T\\to \\H', edge).lines).toEqual([
      { text: '\\text{a\\_b}\\to \\text{c}', just: 'n' },
    ]);
  });

  it('leaves an escape that names nothing here to the renderer', () => {
    expect(lines('\\T')).toEqual([{ text: '\\T', just: 'n' }]);
  });

  it('gives no line for an empty source', () => {
    expect(lines('')).toEqual([]);
  });

  it('keeps the source with its line ends as the text of the label', () => {
    expect(splitMathSource('\\N\\lx', node).text).toBe('\\text{a\\_b}\\lx');
  });
});

describe('texText', () => {
  it.each([
    ['plain name', '\\text{plain name}'],
    ['{$&#_%}', '\\text{\\{\\$\\&\\#\\_\\%\\}}'],
    ['a^b~c', '\\text{a\\^{}b\\~{}c}'],
    ['a\\b', '{\\text{a}\\backslash\\text{b}}'],
    ['two\nlines', '\\text{two lines}'],
    ['', ''],
  ])('writes %j as %j', (name, tex) => {
    expect(texText(name)).toBe(tex);
  });

  it('cannot be left by a name that holds LaTeX', () => {
    expect(texText('}\\input{x')).toBe('{\\text{\\}}\\backslash\\text{input\\{x}}');
  });
});

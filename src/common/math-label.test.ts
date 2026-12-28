// SPDX-License-Identifier: EPL-2.0
/** `labelformat=latex` end to end with a fake renderer (ADR-0011). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  agseterrf, parse, render, renderSvg, renderSvgAsync, renderWithContext, setMathRenderer,
  setTextMeasurer, EstimateTextMeasurer,
} from '../index.js';
import type { MathOptions, MathRenderer, MathResult } from '../index.js';
import { createDefaultContext } from '../gvc/default-context.js';
import type { TextlabelT } from './types.js';
import type { TextSpan } from './emit-types.js';

const WIDTH = 50;
const HEIGHT = 40;
const DEPTH = 10;
const FONTSIZE = 14;
const MARK = '<path d="M0 0"/>';

interface Call { source: string; options: MathOptions }

function fake(result: (source: string) => MathResult = () => (
  { width: WIDTH, height: HEIGHT, depth: DEPTH, svg: MARK })): MathRenderer & { calls: Call[] } {
  const calls: Call[] = [];
  return {
    calls,
    render(source, options) { calls.push({ source, options }); return result(source); },
  };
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

const mathGroups = (svg: string): string[] => svg.match(/<g color=.*<\/g>/g) ?? [];

function nodeLabel(src: string): TextlabelT {
  const g = parse(src);
  const ctx = createDefaultContext();
  ctx.layout(g, 'dot');
  return [...g.nodes.values()][0]!.info.label as TextlabelT;
}

describe('labelformat=latex', () => {
  it('draws the math of a node and passes the source and options', () => {
    const r = fake();
    setMathRenderer(r);
    const svg = renderSvg('graph { a [labelformat=latex, label="\\Gamma", fontsize=20] }', 'dot');
    expect(r.calls).toEqual([
      { source: '\\Gamma', options: { format: 'latex', fontsize: 20, display: true } },
    ]);
    expect(mathGroups(svg)).toHaveLength(1);
    expect(mathGroups(svg)[0]).toContain(MARK);
    expect(svg).not.toContain('<text');
    expect(messages).toBe('');
  });

  it('covers label, xlabel, headlabel and taillabel of nodes, edges, clusters and the graph', () => {
    const r = fake();
    setMathRenderer(r);
    const svg = renderSvg(`digraph { labelformat=latex; label=g; node [labelformat=latex]; edge [labelformat=latex]
      subgraph cluster_0 { label=k; a [label=n, xlabel=nx] }
      a -> b [label=e, xlabel=ex, headlabel=h, taillabel=t]; b [label=m] }`, 'dot');
    expect(new Set(r.calls.map((c) => c.source))).toEqual(new Set(['g', 'k', 'n', 'nx', 'm', 'e', 'ex', 'h', 't']));
    expect(mathGroups(svg)).toHaveLength(9);
    expect(svg).not.toContain('<text');
  });

  it.each(['neato', 'fdp', 'sfdp', 'twopi', 'circo', 'osage', 'patchwork'] as const)('works with %s', (engine) => {
    setMathRenderer(fake());
    const svg = renderSvg('graph { node [labelformat=latex]; a -- b }', engine);
    expect(mathGroups(svg)).toHaveLength(2);
  });

  it('puts the default label \\N in as text', () => {
    const r = fake();
    setMathRenderer(r);
    renderSvg('graph { a_b [labelformat=latex] }', 'dot');
    expect(r.calls[0]!.source).toBe('\\text{a\\_b}');
  });

  it('reads the bytes of a latin1 graph as latin1', () => {
    const r = fake();
    setMathRenderer(r);
    const src = 'graph { charset=latin1; a [labelformat=latex, label="\\text{\xe9}"] }';
    render(parse(Uint8Array.from(src, (c) => c.charCodeAt(0))), 'svg');
    expect(r.calls[0]!.source).toBe('\\text{\u00e9}');
  });

  it('does not decode entities', () => {
    const r = fake();
    setMathRenderer(r);
    renderSvg('graph { a [labelformat=latex, label="a&amp;b"] }', 'dot');
    expect(r.calls[0]!.source).toBe('a&amp;b');
  });

  it('sizes the node by the drawing', () => {
    setMathRenderer(fake());
    const label = nodeLabel('graph { a [labelformat=latex, label="x"] }');
    expect(label.dimen).toMatchObject({ x: expect.any(Number) });
    expect((label.u as { span: TextSpan[] }).span[0]!.size).toEqual({ x: WIDTH, y: HEIGHT });
  });

  it('gives low math the line height and baseline of text', () => {
    setMathRenderer(fake(() => ({ width: 5, height: 4, depth: 0, svg: MARK })));
    const math = (nodeLabel('graph { a [labelformat=latex, label="x"] }').u as { span: TextSpan[] }).span[0]!;
    const text = (nodeLabel('graph { a [label="x"] }').u as { span: TextSpan[] }).span[0]!;
    expect(math.size.y).toBeCloseTo(text.size.y, 9);
    expect(math.yoffset_centerline).toBeCloseTo(text.yoffset_centerline, 9);
  });

  it('places the baseline so that the drawing fills its box', () => {
    setMathRenderer(fake());
    const svg = renderSvg('graph { a [labelformat=latex, label="x", shape=plaintext, margin=0, width=0, height=0] }', 'dot');
    const [, x, y] = /<g color="black" transform="translate\((\S+) (\S+)\)/.exec(svg)!.map(Number);
    // The only node: its box is 50 x 40 with the lower left corner at the origin.
    expect(x).toBeCloseTo(0, 1);
    expect(y).toBeCloseTo(-DEPTH, 1);
  });

  it('places \\l and \\r lines at the sides, one formula per line', () => {
    const r = fake((s) => ({ width: s.trim().length * 10, height: HEIGHT, depth: DEPTH, svg: MARK }));
    setMathRenderer(r);
    const svg = renderSvg('graph { a [labelformat=latex, label="wwwww\\l x\\l y\\r", shape=plaintext, margin=0, width=0, height=0] }', 'dot');
    const at = [...svg.matchAll(/<g color="[^"]*" transform="translate\((\S+) (\S+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(r.calls.map((c) => c.source)).toEqual(['wwwww', ' x', ' y']);
    expect(at[1]![0]).toBeCloseTo(at[0]![0]!, 1);
    expect(at[2]![0]).toBeCloseTo(at[0]![0]! + 40, 1);
    expect(at[1]![1]! - at[0]![1]!).toBeCloseTo(HEIGHT, 1);
  });

  it('keeps an empty line between two formulas', () => {
    const r = fake();
    setMathRenderer(r);
    const label = nodeLabel('graph { a [labelformat=latex, label="x\\n\\n y"] }');
    expect(r.calls).toHaveLength(2);
    expect((label.u as { span: TextSpan[] }).span[1]!.size).toEqual({ x: 0, y: Math.trunc(FONTSIZE * 1.2) });
  });

  it('colours the drawing with fontcolor, and says black when there is none', () => {
    setMathRenderer(fake());
    const svg = renderSvg('graph { node [labelformat=latex]; a [fontcolor=red]; b; c [fontcolor="#ff00007f"] }', 'dot');
    expect(mathGroups(svg).map((m) => /^<g ([^>]*?) transform/.exec(m)![1])).toEqual([
      'color="red"', 'color="black"', 'color="#ff0000" opacity="0.498039"',
    ]);
  });

  it('draws math upright on an edge with labelaligned', () => {
    setMathRenderer(fake());
    const svg = renderSvg('digraph { a -> b [labelformat=latex, label=x, labelaligned=true] }', 'dot');
    expect(mathGroups(svg)).toHaveLength(1);
    expect(svg).not.toContain('textPath');
    const y = Number(/<g color="[^"]*" transform="translate\(\S+ (\S+)\)/.exec(svg)![1]);
    expect(y).toBeLessThan(-30); // between the two nodes, not at the origin
  });

  it('writes the source as text in xdot, in the width of the drawing, and leaves the label alone', () => {
    setMathRenderer(fake());
    const g = parse('graph { a [labelformat=latex, label="\\Gamma"] }');
    const out = render(g, 'xdot');
    expect(out).toMatch(new RegExp(`T \\S+ \\S+ 0 ${WIDTH} 6 -\\\\\\\\Gamma`));
    expect(out).toContain('label="\\Gamma"');
    expect(render(parse('graph { a [labelformat=latex, label="\\Gamma"] }'), 'plain')).toContain('"\\Gamma"');
  });
});

describe('labelformat errors and warnings', () => {
  it('shows a short text when the LaTeX is invalid, and names the object', () => {
    setMathRenderer(fake(() => ({ error: 'Missing argument for \\frac' })));
    const svg = renderSvg('digraph { a -> b [labelformat=latex, label="\\frac{a}"] }', 'dot');
    expect(svg).toContain('>Invalid LaTeX</text>');
    expect(messages).toBe('Error: invalid LaTeX: Missing argument for \\frac\nin label of edge a -> b\n');
  });

  it.each([
    [{ width: NaN, height: 1, depth: 0, svg: '' }],
    [{ width: 1, height: Infinity, depth: 0, svg: '' }],
    [{ width: -1, height: 1, depth: 0, svg: '' }],
    [{ width: 1, height: 1, depth: NaN, svg: '' }],
  ])('treats the size %j as an error', (bad) => {
    setMathRenderer(fake(() => bad));
    expect(renderSvg('graph { a [labelformat=latex] }', 'dot')).toContain('>Invalid LaTeX</text>');
    expect(messages).toContain('the math renderer gave no usable size');
  });

  it('keeps the good lines beside a bad one', () => {
    setMathRenderer(fake((s) => (s === ' bad' ? { error: 'no' } : { width: 9, height: 9, depth: 0, svg: MARK })));
    const svg = renderSvg('graph { a [labelformat=latex, label="x\\n bad"] }', 'dot');
    expect(mathGroups(svg)).toHaveLength(1);
    expect(svg).toContain('>Invalid LaTeX</text>');
  });

  it('asks for a renderer when there is none, once per label', () => {
    const svg = renderSvg('graph { a [labelformat=latex, label="x\\n y"] }', 'dot');
    expect(svg.match(/>Install a math renderer<\/text>/g)).toHaveLength(1);
    expect(messages).toBe('Error: no math renderer: set one with setMathRenderer\nin label of node a\n');
  });

  it('warns about an unknown value once and draws plain text', () => {
    setMathRenderer(fake());
    const svg = renderSvg('graph { node [labelformat=tex]; a; b }', 'dot');
    expect(svg.match(/<text/g)).toHaveLength(2);
    expect(messages).toBe('Warning: unknown labelformat "tex" ignored\n');
  });

  it('needs no renderer for a label of blank lines', () => {
    expect(renderSvg('graph { a [labelformat=latex, label="\\n "] }', 'dot')).not.toContain('Install');
    expect(messages).toBe('');
  });

  it('ignores an empty value silently', () => {
    expect(renderSvg('graph { a [labelformat=""] }', 'dot')).toContain('>a</text>');
    expect(messages).toBe('');
  });

  it('has no effect on an HTML-like label, with a warning', () => {
    const r = fake();
    setMathRenderer(r);
    expect(renderSvg('graph { a [labelformat=latex, label=<b>] }', 'dot')).toContain('>b</text>');
    expect(r.calls).toEqual([]);
    expect(messages).toBe('Warning: labelformat has no effect on HTML-like labels\nin label of node a\n');
  });

  it('has no effect on a record node, with one warning', () => {
    const r = fake();
    setMathRenderer(r);
    expect(renderSvg('graph { a [shape=record, labelformat=latex, label="b|c"] }', 'dot')).toContain('>b</text>');
    expect(r.calls).toEqual([]);
    expect(messages).toBe('Warning: labelformat has no effect on record nodes\nin label of node a\n');
  });
});

describe('where the renderer comes from', () => {
  const SRC = 'graph { a [labelformat=latex] }';

  it('prefers the one of the context', () => {
    const global = fake();
    const own = fake();
    setMathRenderer(global);
    const g = parse(SRC);
    const ctx = createDefaultContext();
    ctx.mathRenderer = own;
    ctx.layout(g, 'dot');
    expect(renderWithContext(ctx, g, 'svg')).toContain(MARK);
    expect([global.calls.length, own.calls.length]).toEqual([0, 1]);
  });

  it('is an option of the async functions', async () => {
    const own = fake();
    const { svg } = await renderSvgAsync(SRC, 'dot', { mathRenderer: own });
    expect(svg).toContain(MARK);
    expect(own.calls).toHaveLength(1);
  });

  it('rejects something that is not a renderer', async () => {
    const bad = {} as MathRenderer;
    expect(() => setMathRenderer(bad)).toThrow(expect.objectContaining({ code: 'ERR_INVALID_ARG_TYPE' }));
    await expect(renderSvgAsync(SRC, 'dot', { mathRenderer: bad })).rejects.toMatchObject({ code: 'ERR_INVALID_ARG_TYPE' });
  });

  it('is not called for graphs without math', () => {
    const r = fake();
    setMathRenderer(r);
    const spy = vi.spyOn(r, 'render');
    renderSvg('graph { a [label="$x$ \\G"] }', 'dot');
    expect(spy).not.toHaveBeenCalled();
  });
});

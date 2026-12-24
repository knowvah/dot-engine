// SPDX-License-Identifier: EPL-2.0
// Graphs whose positions are given (`neato -n`, the nop engines) and fdp's
// splines=compound, drawn as Graphviz draws them. regenerate.mjs says how
// expected.json is made.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse, render, renderAsync, RenderError } from '../../src/index.js';
import { svgCanvas, svgFromGraph0 } from '../helpers/svg-body.js';
import { getNop, type NopLevel } from '../../src/common/nop.js';

interface Drawing { graph: string; engine: string; nop?: NopLevel; messages: string; svg: string }

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const source = (graph: string): string => read(`./graphs/${graph}.gv`);
const cases = JSON.parse(read('./expected.json')) as Drawing[];
const drawn = cases.filter((c) => c.svg !== '');

const NUMBER = /-?\d+(?:\.\d+)?/g;
/** The conformance limit of 0.01 points, and the last digit both sides round. */
const TOLERANCE = 0.0101;

/** The canvas and the graph; the lines before them name the program. */
const body = (svg: string): string => JSON.stringify(svgCanvas(svg)) + svgFromGraph0(svg);

function expectSameDrawing(gotSvg: string, wantSvg: string): void {
  const [got, want] = [body(gotSvg), body(wantSvg)];
  expect(got.replace(NUMBER, '#')).toBe(want.replace(NUMBER, '#'));
  const numbers = got.match(NUMBER)!.map(Number);
  const wanted = want.match(NUMBER)!.map(Number);
  expect(Math.max(...numbers.map((v, i) => Math.abs(v - wanted[i]!)))).toBeLessThanOrEqual(TOLERANCE);
}

/** Collects what is printed, as native prints it on stderr. */
function messages(): () => string {
  const lines: string[] = [];
  for (const channel of ['warn', 'error'] as const) {
    vi.spyOn(console, channel).mockImplementation((line: string) => void lines.push(line));
  }
  return () => lines.join('\n').trim();
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('drawings', () => {
  it.each(drawn)('draws what native draws: $graph, $engine, nop $nop', ({ graph, engine, nop, messages: said, svg }) => {
    const printed = messages();
    const got = render(parse(source(graph)), 'svg', { engine, ...(nop === undefined ? {} : { nop }) });
    expectSameDrawing(got, svg);
    expect(printed()).toBe(said);
  });
});

describe('the nop option', () => {
  const svgOf = (graph: string, nop: NopLevel): string =>
    cases.find((c) => c.graph === graph && c.nop === nop)!.svg;

  it('throws where native exits: a node without a position', () => {
    const { graph, messages: said } = cases.find((c) => c.svg === '')!;
    const printed = messages();
    let caught: unknown;
    try {
      render(parse(source(graph)), 'svg', { engine: 'neato', nop: 2 });
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(RenderError);
    expect((caught as RenderError).code).toBe('RENDER_ERROR');
    expect((caught as RenderError).message).toBe('node b in graph %1 has no position, which a nop layout needs');
    expect(printed()).toBe(said);
    expect(getNop()).toBe(0);
  });

  it('works with layout=neato in the graph, and in renderAsync', async () => {
    const withLayout = source('some').replace('graph {', 'graph { layout=neato;');
    expectSameDrawing(render(parse(withLayout), 'svg', { nop: 2 }), svgOf('some', 2));
    const later = await renderAsync(parse(source('some')), 'svg', { engine: 'neato', nop: 2 });
    expectSameDrawing(later.output, svgOf('some', 2));
  });

  it('does nothing for another engine, and nothing after the call', () => {
    const plain = render(parse(source('some')), 'svg', { engine: 'dot' });
    expect(render(parse(source('some')), 'svg', { engine: 'dot', nop: 2 })).toBe(plain);
    const neato = render(parse(source('some')), 'svg', { engine: 'neato' });
    render(parse(source('some')), 'svg', { engine: 'neato', nop: 2 });
    expect(render(parse(source('some')), 'svg', { engine: 'neato' })).toBe(neato);
  });

  it.each([0, 4, '1', null])('refuses %j', (nop) => {
    let caught: unknown;
    try {
      render(parse('graph { a }'), 'svg', { engine: 'neato', nop: nop as unknown as NopLevel });
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(TypeError);
    expect((caught as { code?: string }).code).toBe('ERR_INVALID_ARG_VALUE');
  });

  it('keeps edge labels where native reads freed memory: ratio with -n2', () => {
    const text = source('plain').replace('graph [', 'graph [ratio=2, size="8,8", ');
    expect(render(parse(text), 'svg', { engine: 'neato', nop: 2 })).toContain('>x</text>');
  });
});

describe('fdp splines=compound', () => {
  it('ends, where native does not, when an edge starts inside another node', () => {
    const printed = messages();
    const pinned = 'a[pos="0,0!"] b[pos="0.2,0!"] c[pos="3,1!"]';
    const svg = render(parse(`graph { splines=compound; overlap=true; ${pinned} a -- c }`), 'svg', { engine: 'fdp' });
    expect(svg.match(/class="edge"/g)).toHaveLength(1);
    expect(printed()).toBe('');
  });
});

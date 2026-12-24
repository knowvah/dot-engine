// SPDX-License-Identifier: EPL-2.0
// The graph attributes labelaligned, center and xdotversion, and the yInvert option
// (`dot -y`), written as Graphviz writes them. regenerate.mjs says how expected.json is made.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse, render, renderAsync, type OutputFormat } from '../../src/index.js';
import { captureAgerr } from '../helpers/stderr.js';
import { svgCanvas } from '../helpers/svg-body.js';

interface Written {
  graph: string; version?: string; engine: string; format: OutputFormat; yInvert: boolean;
  messages: string; output: string;
}

const read = (path: string): string => readFileSync(new URL(path, import.meta.url), 'utf8');
const cases = JSON.parse(read('./expected.json')) as Written[];

function source({ graph, version }: Pick<Written, 'graph' | 'version'>): string {
  const text = read(`./graphs/${graph}.gv`);
  return version === undefined ? text : text.replace('xdotversion=none', `xdotversion="${version}"`);
}

const NUMBER = /-?\d+(?:\.\d+)?/g;
/** The conformance limit of 0.01 points, and the last digit both sides round. */
const TOLERANCE = 0.0101;

/** What does not depend on who wrote it. The order of keys in json is not compared. */
function comparable(text: string, format: OutputFormat): string {
  if (format === 'json') return JSON.stringify(sorted(JSON.parse(text)));
  return format === 'svg' ? JSON.stringify(svgCanvas(text)) + text.slice(text.indexOf('<g ')) : text;
}

function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sorted(v)]));
}

function expectSame(got: string, want: string): void {
  expect(got.replace(NUMBER, '#')).toBe(want.replace(NUMBER, '#'));
  const numbers = got.match(NUMBER)!.map(Number);
  const wanted = want.match(NUMBER)!.map(Number);
  expect(Math.max(...numbers.map((v, i) => Math.abs(v - wanted[i]!)))).toBeLessThanOrEqual(TOLERANCE);
}

describe('output', () => {
  it.each(cases)('is what native writes: $graph $version, $engine, $format, yInvert $yInvert', (c) => {
    const { result, stderr } = captureAgerr(() => render(parse(source(c)), c.format, { engine: c.engine, yInvert: c.yInvert }));
    expectSame(comparable(result, c.format), comparable(c.output, c.format));
    expect(stderr.trim()).toBe(c.messages);
  });
});

describe('yInvert', () => {
  const inverted = cases.filter((c) => c.yInvert && c.graph === 'fills');

  it.each(inverted)('works in renderAsync: $format', async (c) => {
    const { output } = await renderAsync(parse(source(c)), c.format, { yInvert: true });
    expectSame(comparable(output, c.format), comparable(c.output, c.format));
  });

  it.each(['svg', 'cmapx', 'imap'] as const)('does not change %s', (format) => {
    const text = source({ graph: 'fills' });
    expect(render(parse(text), format, { yInvert: true })).toBe(render(parse(text), format));
  });

  it('ends with the call', () => {
    const text = source({ graph: 'fills' });
    const before = render(parse(text), 'xdot');
    expect(render(parse(text), 'xdot', { yInvert: true })).not.toBe(before);
    expect(render(parse(text), 'xdot')).toBe(before);
  });
});

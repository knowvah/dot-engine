// SPDX-License-Identifier: EPL-2.0
//
// The emit.c audit (#402): whole outputs and messages of native 16.1.3 with this
// repo's oracle patches, for inputs the port drew differently before. They cover
// `margin` with `dpi` (#306) and the numbers `margin` and `pad` accept, the order
// of style tokens, `style=invisible`, layers, `pagedir`, and edge colour lists.
// Each fixture holds the source and what `dot -Kdot -T<format>` printed.
// @see lib/common/emit.c:init_job_pagination, init_layering, emit_edge_graphics
// @see lib/gvc/gvrender.c:gvrender_set_style
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RenderError } from '../errors.js';
import { parse, render } from '../index.js';

interface NativeCase {
  readonly format: 'svg' | 'xdot' | 'json' | 'plain' | 'cmapx';
  readonly src: string;
  /** Native's stdout; an svg from its `<svg` tag on. */
  readonly out: string;
  readonly stderr: string;
}

const CASES = Object.entries(JSON.parse(
  readFileSync(new URL('./__fixtures__/emit-audit-native.json', import.meta.url), 'utf8'),
) as Record<string, NativeCase>);

/** What the two outputs must share: json's key order and an svg's indents do not count. */
function comparable(format: string, out: string): unknown {
  if (format === 'json') return JSON.parse(out);
  if (format !== 'svg') return out.trim();
  return out.slice(out.indexOf('<svg ')).replace(/\n\s+(viewBox|xmlns)/g, ' $1').replace(/[ ]+(viewBox|xmlns)/g, ' $1').trim();
}

afterEach(() => { vi.restoreAllMocks(); });

describe('emit.c audit: output and messages equal native', () => {
  it.each(CASES)('%s', (_name, { format, src, out, stderr }) => {
    const lines: string[] = [];
    const sink = (...a: unknown[]): void => { lines.push(a.map(String).join(' ')); };
    vi.spyOn(console, 'error').mockImplementation(sink);
    vi.spyOn(console, 'warn').mockImplementation(sink);
    expect(comparable(format, render(parse(src), format, { engine: 'dot' }))).toEqual(comparable(format, out));
    expect(lines.join('\n').trim()).toBe(stderr);
  });
});

describe('a gradient of one stop in _background', () => {
  // Native reads a second stop past the end of the array and segfaults.
  it.each(['[0 0 1 1 1 0 3 -red', '(0 0 0 1 1 1 1 0 3 -red'])('throws a RenderError: %s', (spec) => {
    const close = spec.startsWith('[') ? ']' : ')';
    const op = `${spec}${close}`;
    const src = `digraph { _background="C ${op.length} -${op} P 3 0 0 10 0 0 10"; a }`;
    expect(() => render(parse(src), 'svg')).toThrow(RenderError);
    expect(() => render(parse(src), 'svg')).toThrow('has 1 color stop(s); give it at least 2');
  });
});

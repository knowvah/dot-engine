// SPDX-License-Identifier: EPL-2.0

/**
 * The call rules the RendererPlugin comments state, seen by a plugin that a
 * caller registers: it gets what device.ts sends, and nothing the built-in
 * renderers do for themselves.
 *
 * @see src/gvc/renderer-plugin.ts
 */

import { describe, expect, it } from 'vitest';
import type { TextMeasurer } from '../common/textmeasure.js';
import type { Point } from '../model/geom.js';
import type { TextSpan } from '../common/emit-types.js';
import { DOT_LAYOUT_ENGINE } from '../layout/dot/index.js';
import { parse } from '../parser/index.js';
import { GvcContext, type RendererPlugin } from './context.js';
import { render } from './device.js';
import type { RenderJob } from './job.js';

const FORMAT = 'record';
const measurer: TextMeasurer = { measure: () => ({ w: 10, h: 10 }) };

class RecordingPlugin implements RendererPlugin {
  readonly type = FORMAT;
  readonly quality = 1;
  readonly calls: string[] = [];
  readonly minY = { shape: Infinity, text: Infinity };

  constructor(private readonly flipY = false) {}

  beginGraph(_g: unknown, job: RenderJob): void {
    if (this.flipY) job.devscale = { x: 1, y: -1 };
  }
  endGraph(_g: unknown, job: RenderJob): void { job.write('written'); }
  beginNode(): void { this.calls.push('beginNode'); }
  endNode(): void { this.calls.push('endNode'); }
  beginEdge(): void { this.calls.push('beginEdge'); }
  endEdge(): void { this.calls.push('endEdge'); }
  comment(text: string): void { this.calls.push(`comment ${text}`); }
  textspan(pos: Point, span: TextSpan): void {
    this.calls.push(`textspan ${span.str}`);
    this.minY.text = Math.min(this.minY.text, pos.y);
  }
  ellipse(center: Point): void { this.shape([center]); }
  polygon(pts: Point[]): void { this.shape(pts); }
  bezier(pts: Point[]): void { this.shape(pts); }
  polyline(pts: Point[]): void { this.shape(pts); }

  private shape(pts: Point[]): void {
    this.minY.shape = Math.min(this.minY.shape, ...pts.map((p) => p.y));
  }
}

/** Lays `src` out with dot and renders it through `plugin`. */
function renderWith(plugin: RecordingPlugin, src: string): string {
  const ctx = new GvcContext(measurer);
  ctx.register(DOT_LAYOUT_ENGINE);
  ctx.register(plugin);
  const g = parse(src);
  ctx.layout(g, 'dot');
  return render(ctx, g, FORMAT);
}

function callsFor(src: string): string[] {
  const plugin = new RecordingPlugin();
  renderWith(plugin, src);
  return plugin.calls;
}

describe('RendererPlugin: what a registered plugin receives', () => {
  it('returns what the plugin wrote', () => {
    expect(renderWith(new RecordingPlugin(), 'digraph { a }')).toBe('written');
  });

  it('calls endEdge right after beginEdge and sends no edge label', () => {
    const calls = callsFor('digraph { a -> b [label="L" headlabel="H"] }');
    expect(calls.slice(calls.indexOf('beginEdge'), calls.indexOf('beginEdge') + 2)).toEqual(['beginEdge', 'endEdge']);
    expect(calls.filter((c) => c.startsWith('textspan')).sort()).toEqual(['textspan a', 'textspan b']);
  });

  it('comments an invisible object that gets no begin hook, unescaped', () => {
    expect(callsFor('digraph { "<a>" [style=invis comment="x & y"] }')).toEqual(['comment <a>', 'comment x & y']);
  });

  it.each([['digraph', '->'], ['graph', '--']])('names an edge of a %s with %s', (kind, op) => {
    expect(callsFor(`${kind} { a ${op} b }`)).toContain(`comment a${op}b`);
  });

  it('sends no textspan for an empty line', () => {
    const calls = callsFor('digraph { a [label="one\\n\\ntwo"] }');
    expect(calls.filter((c) => c.startsWith('textspan'))).toEqual(['textspan one', 'textspan two']);
  });

  it('scales shape points by job.devscale, and not textspan positions', () => {
    const plain = new RecordingPlugin();
    const flipped = new RecordingPlugin(true);
    renderWith(plain, 'digraph { a -> b }');
    renderWith(flipped, 'digraph { a -> b }');
    expect(plain.minY.shape).toBeGreaterThanOrEqual(0);
    expect(flipped.minY.shape).toBeLessThan(0);
    expect(flipped.minY.text).toBe(plain.minY.text);
  });
});

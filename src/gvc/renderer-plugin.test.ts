// SPDX-License-Identifier: EPL-2.0

/**
 * The call rules the RendererPlugin comments state, seen by a plugin that a
 * caller registers: it gets what device.ts sends, edge labels included, and
 * nothing the built-in renderers do for themselves (an edge's spline).
 *
 * @see src/gvc/renderer-plugin.ts
 */

import { describe, expect, it } from 'vitest';
import type { TextMeasurer } from '../common/textmeasure.js';
import type { Point } from '../model/geom.js';
import type { TextSpan } from '../common/emit-types.js';
import type { TextlabelT } from '../common/types.js';
import { DOT_LAYOUT_ENGINE } from '../layout/dot/index.js';
import { parse } from '../parser/index.js';
import { GvcContext, type RendererPlugin } from './context.js';
import { render } from './device.js';
import { ObjType, type RenderJob } from './job.js';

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

/** A plugin that also has the optional hooks an edge label can reach. */
class LabelHookPlugin extends RecordingPlugin {
  attachmentPolyline(pts: Point[], pencolor: string): void {
    this.calls.push(`attachmentPolyline ${pts.length} ${pencolor}`);
  }
  mapLabel(lab: TextlabelT): void { this.calls.push(`mapLabel ${lab.text}`); }
  beginAnchor(href: string, tooltip: string, target: string, id: string): void {
    this.calls.push(`beginAnchor ${href} ${tooltip} ${target} ${id}`);
  }
  endAnchor(): void { this.calls.push('endAnchor'); }
}

/** A plugin that also records what the cells of an html label reach. */
class HtmlLabelPlugin extends LabelHookPlugin {
  override polygon(pts: Point[], filled = false, job?: RenderJob): void {
    super.polygon(pts);
    this.calls.push(`polygon ${pts.length} ${filled} type ${job?.obj?.type}`);
  }
  emitMapRect(): void { this.calls.push('emitMapRect'); }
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

function callsFor(src: string, plugin = new RecordingPlugin()): string[] {
  renderWith(plugin, src);
  return plugin.calls;
}

/**
 * The calls of the first edge, from its begin hook to its end hook.
 * Code review: a call after `endEdge` is not in the slice. The four-label test
 * looks at the whole list. Revisit if renderEdge gets a second place that emits.
 */
function edgeCalls(src: string, plugin?: RecordingPlugin): string[] {
  const calls = callsFor(src, plugin);
  return calls.slice(calls.indexOf('beginEdge'), calls.indexOf('endEdge') + 1);
}

describe('RendererPlugin: what a registered plugin receives', () => {
  it('returns what the plugin wrote', () => {
    expect(renderWith(new RecordingPlugin(), 'digraph { a }')).toBe('written');
  });

  it('sends the edge labels between beginEdge and endEdge', () => {
    expect(edgeCalls('digraph { a -> b [label="L" headlabel="H"] }'))
      .toEqual(['beginEdge', 'textspan L', 'textspan H', 'endEdge']);
  });

  it('sends the four labels in C order, each once', () => {
    const calls = callsFor('digraph { a -> b [taillabel="T" headlabel="H" xlabel="X" label="L"] }');
    // The edge is drawn last, so this is everything from its begin hook on.
    expect(calls.slice(calls.indexOf('beginEdge')))
      .toEqual(['beginEdge', 'textspan L', 'textspan X', 'textspan H', 'textspan T', 'endEdge']);
  });

  it('sends the cells of an html label through the shape and map methods', () => {
    const src = 'digraph { a -> b [label=<<table border="0" cellborder="1"><tr><td href="c">x</td></tr></table>>] }';
    // The border is drawn with the shared paint state, whose type is Node.
    expect(edgeCalls(src, new HtmlLabelPlugin())).toEqual([
      'beginEdge', 'emitMapRect', 'beginAnchor c <TABLE>  edge1_0', `polygon 4 false type ${ObjType.Node}`,
      'textspan x', 'endAnchor', 'endEdge',
    ]);
  });

  it('sends only the comments of an edge with style=invis, not its label', () => {
    const calls = callsFor('digraph { a -> b [style=invis label="L" comment="c"] }');
    expect(calls.filter((c) => /Edge|a->b|comment c|textspan L/.test(c))).toEqual(['comment a->b', 'comment c']);
  });

  it('calls endEdge right after beginEdge when the edge has no label', () => {
    expect(edgeCalls('digraph { a -> b }')).toEqual(['beginEdge', 'endEdge']);
  });

  it('sends the attachment line of a decorated label after its text', () => {
    expect(edgeCalls('digraph { a -> b [label="L" decorate=true fontcolor=red] }', new LabelHookPlugin()))
      .toEqual(['beginEdge', 'textspan L', 'attachmentPolyline 3 red', 'endEdge']);
  });

  it('opens a hot spot around a label that has a url', () => {
    expect(edgeCalls('digraph { a -> b [label="L" labelURL="lu"] }', new LabelHookPlugin()))
      .toEqual(['beginEdge', 'mapLabel L', 'beginAnchor lu L  edge1-label', 'textspan L', 'endAnchor', 'endEdge']);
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

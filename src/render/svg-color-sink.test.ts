// SPDX-License-Identifier: EPL-2.0
//
// The svg colour sink (#319 review F50, maintainer ruling 2026-12-11): a
// colour list keeps its whole string for svg, so a `"` in a later item used
// to break out of fill="…". The port escapes it; native writes the raw bytes.
// See docs/known-divergences.md A15.

import { describe, expect, it } from 'vitest';
import { parse, render } from '../index.js';
import { colorPaint, textFillAttrs } from './color-resolve.js';

/** plans/issue-319-render-audit/harness/probes/review/color-sink.gv */
const COLOR_SINK =
  'digraph { a [shape=point fillcolor="red:\\" onclick=\\"x"]; ' +
  'b -> c [fillcolor="red:\\" onclick=\\"y"] }';

describe('svg colour sink escaping (A15)', () => {
  it('escapes a quote-bearing colour list in point-node and arrowhead fills', () => {
    const svg = render(parse(COLOR_SINK), 'svg');
    expect(svg).not.toMatch(/onclick="/);
    expect(svg).toContain('<ellipse fill="red:&quot; onclick=&quot;x" stroke="black"');
    expect(svg).toContain('<polygon fill="red:&quot; onclick=&quot;y" stroke="black"');
  });

  it('escapes &, < and > in a kept list string, leaving an entity alone', () => {
    expect(colorPaint({ type: 'string', s: 'red:<a>&b' })).toBe('red:&lt;a&gt;&amp;b');
    expect(colorPaint({ type: 'string', s: 'red:&amp;' })).toBe('red:&amp;');
  });

  it('keeps a colour string without " & < > byte-identical', () => {
    expect(colorPaint({ type: 'string', s: "red:it's-blue" })).toBe("red:it's-blue");
    expect(colorPaint({ type: 'string', s: 'red:' })).toBe('red:');
  });

  it('escapes the text fill the same way', () => {
    expect(textFillAttrs('red')).toBe(' fill="red"');
  });
});

// SPDX-License-Identifier: EPL-2.0
//
// Issues #252 and #280: C's emit_end_edge emits an edge's labels for every
// renderer (emit_edge_label → emit_label → emit_html_label), so the map
// renderer writes an html edge label's cell areas, and the cells take the
// anchor counter after any first render. Expected text is the carried 16.1.2
// oracle's (`harness/twice/native/` of plans/issue-319-render-audit).

import { describe, expect, it } from 'vitest';
import { renderFormat } from '../../test/helpers/render-format.js';
import { parse } from '../index.js';
import { createDefaultContext } from '../gvc/default-context.js';
import { render as deviceRender } from '../gvc/device.js';
import type { RendererPlugin } from '../gvc/context.js';

const EDGEHTML = 'digraph G { a -> b [label=<<b>bold</b>>, labelURL="lu"]; '
  + 'b -> c [label=<<table><tr><td href="cell">x</td></tr></table>>, URL="u"]; }';

describe('map areas of edge labels (#252)', () => {
  it('cmapx: the cell area precedes the label area, after the spline', () => {
    expect(renderFormat(parse(EDGEHTML), 'cmapx')).toBe('<map id="G" name="G">\n'
      + '<area shape="rect" id="edge1-label" href="lu" title="&lt;b&gt;bold&lt;/b&gt;" alt="" coords="41,77,77,100"/>\n'
      + '<area shape="poly" id="edge2" href="u" title="&lt;TABLE&gt;" alt="" coords="43,170,44,243,39,243,39,174"/>\n'
      + '<area shape="rect" id="edge2_0" href="cell" title="&lt;TABLE&gt;" alt="" coords="45,200,63,230"/>\n'
      + '<area shape="rect" id="edge2-label" href="u" title="&lt;TABLE&gt;" alt="" coords="41,196,67,234"/>\n'
      + '</map>\n');
  });

  it('imap: the same order', () => {
    expect(renderFormat(parse(EDGEHTML), 'imap')).toBe('base referer\n'
      + 'rect lu 41,77 77,100\n'
      + 'poly u 43,170 44,243 39,243 39,174\n'
      + 'rect cell 45,200 63,230\n'
      + 'rect u 41,196 67,234\n');
  });

  it('cmapx: label, xlabel, head and tail label areas', () => {
    const src = 'digraph G { a -> b [headlabel="h" taillabel="t" headURL="hu" '
      + 'tailtooltip="tt" label="L" labelURL="lu" xlabel="X"]; }';
    expect(renderFormat(parse(src), 'cmapx')).toBe('<map id="G" name="G">\n'
      + '<area shape="rect" id="edge1-label" href="lu" title="L" alt="" coords="41,77,53,100"/>\n'
      + '<area shape="rect" id="edge1-label" href="lu" title="L" alt="" coords="28,66,41,88"/>\n'
      + '<area shape="rect" id="edge1-headlabel" href="hu" title="h" alt="" coords="32,101,41,123"/>\n'
      + '<area shape="rect" id="edge1-taillabel" title="tt" alt="" coords="36,54,41,76"/>\n'
      + '</map>\n');
  });
});

/** The cell anchor ids of an svg rendered after `first` on the same layout. */
function svgIdsAfter(src: string, first: string): string[] {
  const g = parse(src);
  const ctx = createDefaultContext();
  ctx.layout(g, 'dot');
  deviceRender(ctx, g, first);
  const svg = deviceRender(ctx, g, 'svg');
  ctx.freeLayout(g, 'dot');
  return [...svg.split('<g id="a_').slice(1)].map((rest) => rest.slice(0, rest.indexOf('"')));
}

const OBJS = 'digraph { label=<<table><tr><td href="g">G</td></tr></table>>; '
  + 'a [label=<<table><tr><td href="x">1</td></tr></table>>]; '
  + 'a -> b [label=<<table><tr><td href="e" target="_top">E</td></tr></table>>] }';

/** Every registered renderer's format: renderEdge emits the labels for all of
 * them, so the counter advances once. A renderer that also emits them itself
 * fails here. */
function registeredFormats(): string[] {
  // Reads GvcContext's `private readonly renderers` (context.ts), which has no
  // public accessor; a rename there fails this cast at run time, not compile time.
  const ctx = createDefaultContext() as unknown as { renderers: readonly RendererPlugin[] };
  return [...new Set(ctx.renderers.map((r) => r.type.split(':')[0]!))];
}

describe('every renderer takes the edge label cells from the counter (#280)', () => {
  // Native (twice-native seq:l,<fmt>,svg): every format advances the counter
  // once (dot, xdot, plain-ext, cmapx_np, imap_np, canon included) except json,
  // which counts twice (its inner xdot pass, then its own walk).
  const once = ['graph0_3', 'node1_4', 'edge1_5'];
  const twice = ['graph0_6', 'node1_7', 'edge1_8'];
  for (const first of registeredFormats()) {
    it(`svg after ${first}`, () => {
      expect(svgIdsAfter(OBJS, first)).toEqual(first === 'json' ? twice : once);
    });
  }
});

// SPDX-License-Identifier: EPL-2.0
// json takes an edge's layout from the xdot text it wrote and read back. The text
// lists the edges of a subgraph before the root's, so two edges with the same ends
// change places in it, and a strict graph's second edge can repeat the first when it
// is read in that order. Expected values are native 16.1.3's (`dot -Tjson` of the
// probes k22 and k23 of plans/issue-321-cgraph-names-audit/harness).
// @see plugin/core/gvrender_core_json.c:write_edge
import { describe, expect, it } from 'vitest';
import { probeHarness } from '../../test/helpers/native-probe.js';
import { renderFormat } from '../../test/helpers/render-format.js';
import { parse } from '../parser/index.js';

const harness = probeHarness(new URL('../../plans/issue-321-cgraph-names-audit/harness/', import.meta.url));

interface JsonEdge { color?: string; pos?: string; tailport?: string; headport?: string }

const edgesOf = (src: string): JsonEdge[] =>
  (JSON.parse(renderFormat(parse(src), 'json', 'dot')) as { edges: JsonEdge[] }).edges;
const drawn = (src: string): (string | undefined)[][] => edgesOf(src).map((e) => [e.color, e.pos]);

describe('json edges with ports', () => {
  it('keeps an edge without a port, or with an empty one, free of a later default', () => {
    // Native's `dot -Tjson`: only c -> d has a tailport.
    const src = 'digraph { a -> b; edge [tailport=n, headport=s]; c -> d; e:"" -> f:"" }';
    expect(edgesOf(src).map((e) => [e.tailport, e.headport])).toEqual([
      [undefined, undefined], ['n', 's'], [undefined, undefined],
    ]);
  });
});

describe('json edges with the same ends', () => {
  it('gives each the layout it has, whatever order the text wrote them in', () => {
    expect(drawn(harness.source('dot-k22-jsonorder'))).toEqual([
      ['blue', 'e,21.138,35.789 21.122,72.055 20.328,64.574 20.076,55.579 20.367,47.137'],
      ['red', 'e,32.862,35.789 32.878,72.055 33.672,64.574 33.924,55.579 33.633,47.137'],
    ]);
  });

  it('keeps every edge of a strict graph that holds two of a pair', () => {
    expect(drawn(harness.source('dot-k23-jsonstrict'))).toEqual([
      [undefined, '21.122,72.055 19.954,61.049 19.959,46.764 21.138,35.789'],
      ['red', '46.895,102.43 59.688,105.68 72,101.53 72,90 72,78.469 59.688,74.325 46.895,77.568'],
      ['red', '32.862,35.789 34.041,46.764 34.046,61.049 32.878,72.055'],
    ]);
  });

  it('prints what a statement says before the defaults, as the corpus outputs do', () => {
    const [edge] = edgesOf('digraph { edge [color=red, style=dashed]; a -> b:n [weight=2] }');
    const stated = Object.keys(edge!).filter((k) => ['color', 'style', 'weight', 'headport'].includes(k));
    expect(stated).toEqual(['weight', 'headport', 'color', 'style']);
  });
});

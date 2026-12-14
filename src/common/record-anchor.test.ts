// SPDX-License-Identifier: EPL-2.0
//
// Issue #250: record_gencode's doMap anchor. Expected text is the carried
// 16.1.2 oracle's output.

import { describe, expect, it } from 'vitest';
import { renderFormat } from '../../test/helpers/render-format.js';
import { parse } from '../index.js';
import type { EngineName } from '../index.js';

const TIP = 'digraph G { a [shape=record label="<p>x|y" tooltip="tt"]; '
  + 'b [shape=Mrecord label="q|{r|s}" URL="m" target="_t"]; }';
const ENGINES = 'digraph G { a [shape=record label="<p>x|y" URL="n" tooltip="t\\N"]; '
  + 'b [shape=Mrecord label="q|{r|s}" URL="m" target="_t"]; a -> b }';

function anchorLines(svg: string): string[] {
  return svg.split('\n').filter((l) => l.includes('<a ') || l === '</a>');
}

describe('record_gencode doMap anchor (#250)', () => {
  it('cmapx: a record with URL gets its rect area', () => {
    const out = renderFormat(parse('digraph G { a [shape=record label="<p>x|y" URL="n"]; }'), 'cmapx');
    expect(out).toBe('<map id="G" name="G">\n'
      + '<area shape="rect" id="node1" href="n" title="&lt;p&gt;x|y" alt="" coords="5,5,77,55"/>\n'
      + '</map>\n');
  });

  it('cmapx: an explicit tooltip alone, and an Mrecord target', () => {
    expect(renderFormat(parse(TIP), 'cmapx')).toBe('<map id="G" name="G">\n'
      + '<area shape="rect" id="node1" title="tt" alt="" coords="5,14,77,64"/>\n'
      + '<area shape="rect" id="node2" href="m" target="_t" title="q|{r|s}" alt="" coords="101,5,173,73"/>\n'
      + '</map>\n');
  });

  it('svg: the anchor wraps the box and fields', () => {
    expect(anchorLines(renderFormat(parse(TIP), 'svg'))).toEqual([
      '<g id="a_node1"><a xlink:title="tt">',
      '</a>',
      '<g id="a_node2"><a xlink:href="m" xlink:title="q|{r|s}" target="_t">',
      '</a>',
    ]);
  });

  it('svg: no anchor without url or tooltip', () => {
    const svg = renderFormat(parse('digraph G { a [shape=record label="x|y"]; }'), 'svg');
    expect(anchorLines(svg)).toEqual([]);
  });

  const native: Record<string, string> = {
    neato: '100,10,172,78',
    fdp: '93,9,165,77',
  };
  for (const [engine, coords] of Object.entries(native)) {
    it(`cmapx under ${engine}`, () => {
      expect(renderFormat(parse(ENGINES), 'cmapx', engine as EngineName)).toBe('<map id="G" name="G">\n'
        + '<area shape="rect" id="node1" href="n" title="tN" alt="" coords="5,5,77,55"/>\n'
        + `<area shape="rect" id="node2" href="m" target="_t" title="q|{r|s}" alt="" coords="${coords}"/>\n`
        + '</map>\n');
    });
  }
});

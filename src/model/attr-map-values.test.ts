// SPDX-License-Identifier: EPL-2.0

/**
 * An html value read where C reads `agxget` is its text (#404, AD-3): probes
 * v01 and h15 of plans/issue-404-scan-refstr-audit. Expected output is native's
 * (carried 16.1.3, `dot -Tplain` / `-Tsvg`, input on stdin), with no message.
 * @see lib/cgraph/attr.c:agxget
 */

import { HTML_STRING_MARK } from '../common/html-string.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse, render } from '../index.js';

const V01 = 'digraph { a [width=<2> color=<red> shape=<box> fontname=<Courier> style=<filled> '
  + 'fillcolor=<yellow>]; a -> b [arrowhead=<dot> penwidth=<3>]; rankdir=<LR> }';

const V01_PLAIN = [
  'graph 1 3.25 0.5',
  'node a 1 0.25 2 0.5 a filled box red yellow',
  'node b 2.875 0.25 0.75 0.5 b solid ellipse black lightgrey',
  'edge a b 4 2.0024 0.25 2.1211 0.25 2.2384 0.25 2.3464 0.25 solid black',
  'stop',
  '',
].join('\n');

describe('html values read as text', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('v01: width, color, shape, style, fillcolor, arrowhead, penwidth, rankdir', () => {
    const warn = vi.spyOn(console, 'warn');
    const error = vi.spyOn(console, 'error');
    expect(render(parse(V01), 'plain', { engine: 'dot' })).toBe(V01_PLAIN);
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it('h15: URL and tooltip print their text in svg', () => {
    const svg = render(parse('digraph { a [label=<x> URL=<u> tooltip=<t>]; <%1> -> b }'), 'svg', { engine: 'dot' });
    expect(svg).toContain('xlink:href="u"');
    expect(svg).toContain('xlink:title="t"');
    expect(svg).not.toContain(HTML_STRING_MARK);
  });
});

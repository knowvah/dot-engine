// SPDX-License-Identifier: EPL-2.0

/**
 * Fitness test for the html mark (#404, #206, #385): the mark is how the port
 * stores cgraph's html flag, never text, so no output and no message may hold
 * it. Each graph holds html names or values, the later ones the byte 0x01
 * (every h* probe and v01 of plans/issue-404-scan-refstr-audit), rendered by
 * every engine in every text format.
 * @see lib/cgraph/refstr.c:aghtmlstr ; lib/cgraph/id.c:agnameof
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { agseterrf } from '../common/agerr.js';
import { HTML_STRING_MARK } from '../common/html-string.js';
import { parse, render } from '../index.js';
import { serialize } from '../parser/index.js';

const PROBES: Readonly<Record<string, string>> = {
  h03: 'digraph { b -> <h> }',
  h04: 'digraph <root h> { subgraph <cluster_a> { x [label=y]; } <nn>; <cc> [label="\\N"]; '
    + '<aa> -> <bb> [label="\\T to \\H"]; }',
  h12: 'digraph <g> { label="\\G"; <a> [label="\\G \\N"]; "a" }',
  h14: 'graph { <n> -- "n" -- n; <n> [label=<<i>i</i>>] }',
  h15: 'digraph { a [label=<x> URL=<u> tooltip=<t>]; <%1> -> b }',
  v01: 'digraph { a [width=<2> color=<red> shape=<box> fontname=<Courier> style=<filled> '
    + 'fillcolor=<yellow>]; a -> b [arrowhead=<dot> penwidth=<3>]; rankdir=<LR> }',
  // The probes that hold the byte 0x01, which the mark was before #385.
  h01: 'digraph G { a [comment="\x01x> ; evil=<y"] }',
  h02: 'digraph G { "\x01n" [label="\x01x> ; evil=<y"] }',
  h05: 'digraph { <\x01x> -> b }',
  h06: 'digraph { "\x01p" -> b [key="\x01k"]; a:"\x01p" -> b; "\x01k" = 1; a ["\x01attr"=v] }',
  h07: 'digraph { subgraph "\x01cluster_a" { x } }',
  h08: 'digraph { a:"\x01p" -> b; c -> d:<q>; }',
  h09: 'digraph { a -> b [key="\x01k"]; a -> b [key=<k>]; a -> b [key=k] }',
  h10: 'digraph { a ["\x01w"=1, <v>=2]; "\x01g" = x; <h> = y }',
  h11: 'digraph "\x01g" { label="\\G"; a [label="\\G \\N"] }',
  h13: 'digraph { subgraph <cluster_h> { label=<<b>t</b>>; x } subgraph "\x01cluster_q" { y } '
    + '<x2> -> x [lhead=<cluster_h>] }',
};

const ENGINES = ['dot', 'neato', 'fdp', 'sfdp', 'circo', 'twopi', 'osage', 'patchwork'] as const;
const FORMATS = ['dot', 'xdot', 'plain', 'plain-ext', 'json', 'svg', 'cmapx', 'imap'] as const;

describe('no output or message holds the html mark', () => {
  const messages: string[] = [];
  beforeEach(() => {
    messages.length = 0;
    agseterrf((s) => {
      messages.push(s);
      return 0;
    });
  });
  afterEach(() => {
    agseterrf(null);
  });

  for (const [probe, src] of Object.entries(PROBES)) {
    it.each(ENGINES)(`${probe} with %s`, (engine) => {
      for (const format of FORMATS) {
        const out = render(parse(src), format, { engine });
        expect(out.includes(HTML_STRING_MARK), `${format} output`).toBe(false);
      }
      expect(messages.filter((m) => m.includes(HTML_STRING_MARK))).toEqual([]);
    });
  }

  it.each(Object.entries(PROBES))('%s: serialize writes html as <...>, never the mark', (_probe, src) => {
    const g = parse(src);
    const text = serialize(g);
    expect(text.includes(HTML_STRING_MARK)).toBe(false);
    // An html name read back is the same name, flag and all (subgraph nodes come last).
    expect(new Set(parse(text).nodes.keys())).toEqual(new Set(g.nodes.keys()));
  });
});

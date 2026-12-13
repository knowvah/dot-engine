// SPDX-License-Identifier: EPL-2.0
/**
 * The parser's attribute symbols (#320): `setattr`'s warning when a subgraph
 * updates a local `layout` symbol, which symbols carry `print`, and which
 * string names a symbol.
 * @see lib/cgraph/attr.c:setattr, agdictsym
 * @see lib/cgraph/grammar.y:attrstmt
 */
import { describe, expect, it } from 'vitest';
import { captureErr, nativeProbe, nativeProbeErr, portProbe, probeSource } from '../../test/helpers/audit-320.js';
import { getDrawOps } from '../index.js';
import { parse, parseRendered } from './index.js';

const WARNING = 'Warning: layout attribute is invalid except on the root graph\n';
const messages = (src: string): string => captureErr(() => parse(src)).err;

describe('layout on a subgraph', () => {
  it.each(['dot', 'xdot', 'json'])('x17: -T%s prints the warnings native prints, once each', (fmt) => {
    expect(nativeProbeErr('dot-x17-layoutsub')).toBe(WARNING + WARNING);
    expect(portProbe('dot-x17-layoutsub', fmt).err).toBe(WARNING + WARNING);
  });

  it('the draw-op API parses its own text without repeating them', () => {
    const { err } = captureErr(() => getDrawOps(parse(probeSource('dot-x17-layoutsub')), { engine: 'dot' }));
    expect(err).toBe(WARNING + WARNING);
  });

  it('w02: node and edge defaults warn on the second assignment too', () => {
    expect(portProbe('dot-w02-layoutkinds', 'dot')).toEqual({
      out: nativeProbe('dot-w02-layoutkinds', 'dot'), err: nativeProbeErr('dot-w02-layoutkinds'),
    });
    expect(nativeProbeErr('dot-w02-layoutkinds')).toBe(WARNING + WARNING);
  });

  it('w02: json parses its own text, defaults included, without repeating them', () => {
    expect(portProbe('dot-w02-layoutkinds', 'json').err).toBe(WARNING + WARNING);
  });

  it('a quiet parse drops the warning for every kind', () => {
    // Four of the six: both graph statements (bindattrs' declaration makes the first one an update
    // too, as in y19), and the second node and edge ones.
    const src = 'digraph { subgraph s { layout=a; layout=b; node [layout=a]; node [layout=b]; edge [layout=a]; edge [layout=b] } }';
    expect(messages(src)).toBe(WARNING.repeat(4));
    expect(captureErr(() => parseRendered(src)).err).toBe('');
  });

  it('y18: a first assignment under a declared root layout does not warn', () => {
    expect(messages(probeSource('dot-y18-layoutsub2'))).toBe('');
  });

  it('y19: a subgraph that declares layout first updates the symbol bindattrs made', () => {
    expect(nativeProbeErr('dot-y19-layoutsub3').startsWith(WARNING)).toBe(true);
    expect(messages(probeSource('dot-y19-layoutsub3'))).toBe(WARNING);
  });

  it('the root sets it as often as it likes', () => {
    expect(messages('digraph { layout=dot; layout=neato; node [layout=x]; node [layout=y] }')).toBe('');
  });
});

describe('print on node and edge symbols', () => {
  const g = parse('digraph { node [a=1]; edge [c=1, key=k]; subgraph s { node [b=1]; edge [d=1]; x } }');

  it('marks what the root body lists, except an edge key', () => {
    expect([...(g.printNodeAttrs ?? [])]).toEqual(['a']);
    expect([...(g.printEdgeAttrs ?? [])]).toEqual(['c']);
  });

  it('marks nothing on a subgraph', () => {
    const s = g.subgraphs.get('s');
    expect([s?.printNodeAttrs, s?.printEdgeAttrs]).toEqual([undefined, undefined]);
  });
});

describe('a symbol is found by the text of its name and keeps its first string', () => {
  it.each(['dot-w01-htmlsym', 'dot-w03-htmlsymsub', 'dot-v02-htmledge', 'dot-v03-htmllabel'])('%s equals native', (id) => {
    expect(portProbe(id, 'dot').out).toBe(nativeProbe(id, 'dot'));
  });

  it('attrs are keyed by the text, per kind', () => {
    const g = parse('digraph { <b>=1; b=2; a [b=1, <b>=3] }');
    expect(g.attrs.get('b')).toBe('2');
    expect(g.nodes.get('a')?.attrs.get('b')).toBe('3');
    expect(g.htmlAttrNames).toEqual({ graph: new Set(['b']) });
  });

  it("a node's `<label>` is the plain label the root dictionary starts with, an edge's is new", () => {
    const g = parse(probeSource('dot-v03-htmllabel'));
    expect(g.htmlAttrNames).toEqual({ edge: new Set(['label']) });
  });

  it('an edge name keeps its brackets too, unless a plain one came first', () => {
    const g = parse(probeSource('dot-v02-htmledge'));
    expect(g.htmlAttrNames).toEqual({ edge: new Set(['x y', 'z']) });
    expect(g.edges[1]?.attrs.get('w')).toBe('5');
  });
});

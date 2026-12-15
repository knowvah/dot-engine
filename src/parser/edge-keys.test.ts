// SPDX-License-Identifier: EPL-2.0
/**
 * Edge keys and the lookup `agedge` does with them (issue #321, #379). A `key`
 * is the edge's name, not an attribute, and decides which edge a statement
 * means. The references are the carried oracle's own output (ADR-0003).
 * @see lib/cgraph/grammar.y:endedge, newedge, mkport
 * @see lib/cgraph/edge.c:agedge
 */
import { AttrMap } from '../model/attr-map.js';
import { describe, expect, it } from 'vitest';
import { probeHarness } from '../../test/helpers/native-probe.js';
import { HTML_STRING_MARK } from '../common/html-string.js';
import type { Graph } from '../model/graph.js';
import { parse, serialize } from './index.js';

const harness = probeHarness(new URL('../../plans/issue-321-cgraph-names-audit/harness/', import.meta.url));

/** `tail head name` of each edge, with the `z` a test marks its statements with. */
const edgesOf = (g: Graph): string[] =>
  g.edges.map((e) => [e.tail.name, e.head.name, e.name, e.attrs.get('z') ?? ''].join(' ').trimEnd());

describe('a probe renders as native renders it', () => {
  it.each([
    'dot-k01-edgekey', 'dot-k02-ids', 'dot-k03-repeat', 'dot-k04-subg', 'dot-k05-default',
    'dot-k06-strictkey', 'dot-k07-strictkey2', 'dot-k08-strictundir', 'dot-k09-undir', 'dot-k10-empty',
    'dot-k11-html', 'dot-k12-two', 'dot-k13-fan', 'dot-k14-nodekey', 'dot-k15-label',
    'dot-k16-strictfan', 'dot-k17-subgkeep', 'dot-k18-strictsubg', 'dot-k19-jsonkey', 'dot-k20-local',
    'dot-k21-strictsubkey', 'dot-k22-jsonorder', 'dot-k23-jsonstrict', 'dot-k24-lasttouch', 'dot-k25-lastundir',
    'dot-k26-treeloop', 'dot-k27-treesub', 'dot-k28-treetail',
    'dot-p01-strictswap', 'dot-p02-strictport', 'dot-p03-noport', 'dot-p04-loop',
    'dot-p07-portname',
  ])('%s', (probe) => {
    expect(harness.port(probe)).toEqual(harness.native(probe));
  });
});

describe('the key is the name of the edge', () => {
  it('finds the edge of an earlier statement (#379)', () => {
    const g = parse('digraph { a -> b [key=k, z=1]; a -> b [key=k, z=2]; a -> b }');
    expect(edgesOf(g)).toEqual(['a b k 2', 'a b']);
    expect(g.edges.map((e) => e.attrs.has('key'))).toEqual([false, false]);
  });

  it('takes the last key of a statement', () => {
    expect(edgesOf(parse('digraph { a -> b [key=k, key=j] }'))).toEqual(['a b j']);
  });

  it('keeps a html key apart from a plain one, and finds an empty one', () => {
    const g = parse('digraph { a -> b [key=<x>]; a -> b [key="x"]; a -> c [key=""]; a -> c [key="", z=1] }');
    expect(edgesOf(g)).toEqual([`a b ${HTML_STRING_MARK}x`, 'a b x', 'a c  1']);
  });

  it('is no default of `edge [...]`', () => {
    const g = parse('digraph { edge [key=k, color=red]; a -> b }');
    expect([...g.edgeDefaults]).toEqual([['color', 'red']]);
    expect(edgesOf(g)).toEqual(['a b']);
  });

  it('is an ordinary attribute of a node and of a graph', () => {
    const g = parse('digraph { key=g; a [key=n] }');
    expect([g.attrs.get('key'), g.nodes.get('a')!.attrs.get('key')]).toEqual(['g', 'n']);
  });

  it('finds a % key during the parse, and leaves the edge nameless', () => {
    const g = parse('digraph { a -> b [key="%k"]; a -> b [key="%k", z=1]; { c } }');
    expect(edgesOf(g)).toEqual(['a b  1']);
    expect([...g.subgraphs.keys()]).toEqual(['%5']);
  });

  it('takes no anonymous id', () => {
    expect([...parse('digraph G { a -> b [key=k]; { c } }').subgraphs.keys()]).toEqual(['%1']);
  });

  it('is written last by serialize, in place of an attribute named key', () => {
    const g = parse('digraph { a -> b [key=k, color=red] }');
    g.edges[0]!.attrs = new AttrMap([['key', 'other'], ...g.edges[0]!.attrs]);
    expect(serialize(g)).toContain('  a -> b [color=red, key=k];');
  });

  it('is taken from an attribute named key when the edge has no name', () => {
    const g = parse('digraph { a -> b }');
    g.edges[0]!.attrs.set('key', 'v');
    const [edge] = parse(serialize(g)).edges;
    expect([edge!.name, edge!.attrs.get('key')]).toEqual(['v', undefined]);
  });

  it('is written by serialize and read back', () => {
    const text = serialize(parse('digraph { a -> b [key=k, color=red]; a -> b [key=<x>] }'));
    expect(text).toContain('a -> b [color=red, key=k];');
    expect(edgesOf(parse(text))).toEqual(['a b k', `a b ${HTML_STRING_MARK}x`]);
  });
});

describe('agedge in a strict graph', () => {
  it('takes any edge between the ends for a statement with no key', () => {
    expect(edgesOf(parse('strict digraph { a -> b [key=k]; a -> b [z=1] }'))).toEqual(['a b k 1']);
  });

  it('refuses a second key, and drops the statement', () => {
    const g = parse('strict digraph { a -> b [key=k, z=1]; a:n -> b [key=j, z=2] }');
    expect(edgesOf(g)).toEqual(['a b k 1']);
    expect(g.edges[0]!.attrs.has('tailport')).toBe(false);
  });

  it('keeps the nodes of a refused edge in the subgraph', () => {
    const g = parse('strict digraph { subgraph S { a -> b [key=k]; a -> b [key=j] } }');
    expect([...g.subgraphs.get('S')!.nodes.keys()]).toEqual(['a', 'b']);
    expect(g.subgraphs.get('S')!.edges).toEqual(g.edges);
  });

  it('checks only the written direction before it makes an edge', () => {
    expect(edgesOf(parse('strict graph { a -- b [key=k]; b -- a [key=j] }'))).toEqual(['a b k', 'b a j']);
  });

  it('checks only the subgraph the statement is in', () => {
    const g = parse('strict digraph { a -> b [key=k]; subgraph S { a -> b [key=j] } }');
    expect(edgesOf(g)).toEqual(['a b k', 'a b j']);
    expect(g.subgraphs.get('S')!.edges).toEqual([g.edges[1]]);
  });

  it('prefers an edge of the subgraph to an older one of the root', () => {
    const g = parse('strict digraph { a -> b [key=k]; subgraph S { a -> b [key=j]; a -> b [z=1] } }');
    expect(edgesOf(g)).toEqual(['a b k', 'a b j 1']);
  });

  it('prefers an edge of the subgraph in the other direction', () => {
    const g = parse('strict graph { a -- b [key=k]; subgraph S { b -- a [key=j]; a -- b [z=1] } }');
    expect(edgesOf(g)).toEqual(['a b k', 'b a j 1']);
  });
});

describe('subedge', () => {
  it('puts a found edge in the subgraph and the ones around it, once', () => {
    const g = parse('digraph { a -> b [key=k]; subgraph S { subgraph T { a -> b [key=k]; a -> b [key=k] } } }');
    const s = g.subgraphs.get('S')!;
    expect(g.edges).toHaveLength(1);
    expect(s.edges).toEqual(g.edges);
    expect(s.subgraphs.get('T')!.edges).toEqual(g.edges);
  });
});

describe('newedge', () => {
  const ports = (src: string): (string | undefined)[][] =>
    parse(src).edges.map((e) => [e.attrs.get('tailport'), e.attrs.get('headport')]);

  it('changes the ports over when the edge runs the other way', () => {
    expect(ports('strict graph { a -- b; b:n -- a:s }')).toEqual([['s', 'n']]);
    expect(ports('graph { a -- b [key=k]; b:n -- a [key=k] }')).toEqual([[undefined, 'n']]);
  });

  it('leaves the ports of a loop', () => {
    expect(ports('strict graph { a -- a; a:n -- a:s }')).toEqual([['n', 's']]);
  });

  it('puts an attribute over a port, and a port over a default', () => {
    expect(ports('digraph { edge [headport=n]; a:e -> b:s [tailport=w] }')).toEqual([['w', 's']]);
  });

  it('declares the attribute of a port by its plain name', () => {
    const g = parse('digraph { a:n -> b; edge [<tailport>=w, <headport>=e] }');
    expect(g.htmlAttrNames?.edge).toEqual(new Set(['headport']));
  });

  it('gives a found edge no defaults declared since', () => {
    const g = parse('strict digraph { a -> b; edge [z=1]; a -> b [color=red] }');
    expect([...g.edges[0]!.attrs]).toEqual([['color', 'red']]);
  });
});

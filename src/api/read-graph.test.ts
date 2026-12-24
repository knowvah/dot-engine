// SPDX-License-Identifier: EPL-2.0

import { describe, it, expect } from 'vitest';
import { parse } from '../parser/index.js';
import { render } from '../render/index.js';
import { HTML_STRING_MARK } from '../common/html-string.js';
import { createGraph } from './builder.js';
import { parsePosition, readGraph } from './read-graph.js';
import type { AttributeView, GraphReader, NodeView, SubgraphView } from './read-graph.js';

const INVALID_ARG = 'ERR_INVALID_ARG_TYPE';

function read(dot: string): GraphReader {
  return readGraph(parse(dot));
}

function values(item: { attributes(): Iterable<AttributeView> }): Record<string, string> {
  return Object.fromEntries([...item.attributes()].map(({ key, value }) => [key, value]));
}

function nodeValues(reader: GraphReader): Record<string, Record<string, string>> {
  return Object.fromEntries([...reader.nodes()].map((node) => [node.name, values(node)]));
}

function ends(reader: GraphReader): number[][] {
  return [...reader.edges()].map(({ index, tail, head }) => [index, tail, head]);
}

/** Every string the reader can return. */
function allText(reader: GraphReader): string[] {
  const items = [reader, ...reader.nodes(), ...reader.edges(), ...reader.subgraphs()];
  const attributes = items.flatMap((item) => [...item.attributes()]);
  return [
    ...[...reader.nodes(), ...reader.subgraphs()].map(({ name }) => name),
    ...attributes.flatMap(({ key, value }) => [key, value]),
  ];
}

describe('readGraph: the graph', () => {
  it('reports direction and size', () => {
    const { directed, nodeCount, edgeCount } = read('digraph { a -> b; c }');
    expect({ directed, nodeCount, edgeCount }).toEqual({ directed: true, nodeCount: 3, edgeCount: 1 });
  });

  it('reports strict directed graphs as directed', () => {
    expect(read('strict digraph { a -> b }').directed).toBe(true);
  });

  it('reports undirected graphs, strict or not', () => {
    expect(read('graph { a -- b }').directed).toBe(false);
    expect(read('strict graph { a -- b }').directed).toBe(false);
  });

  it('reads an empty graph', () => {
    const reader = read('digraph { }');
    expect([...reader.nodes()]).toEqual([]);
    expect([...reader.edges()]).toEqual([]);
  });

  it('throws ERR_INVALID_ARG_TYPE for anything but an object', () => {
    const call = (value: unknown) => () => readGraph(value as never);
    const expected = expect.objectContaining({ name: 'TypeError', code: INVALID_ARG });
    expect(call(null)).toThrow(expected);
    expect(call(undefined)).toThrow(expected);
    expect(call('digraph { }')).toThrow(expected);
  });
});

describe('readGraph: node attributes', () => {
  it('lets an explicit empty value win over a default', () => {
    expect(nodeValues(read('digraph { node [x=1]; a [x=""]; b }'))).toEqual({ a: { x: '' }, b: { x: '1' } });
  });

  it('leaves out an attribute the node was created without', () => {
    expect(nodeValues(read('digraph { a; node [x=1]; b }'))).toEqual({ a: {}, b: { x: '1' } });
  });

  it('returns a default that was set to empty', () => {
    expect(nodeValues(read('digraph { node [x=""]; a }'))).toEqual({ a: { x: '' } });
  });

  it('returns an overridden key once', () => {
    const [node] = read('digraph { node [x=1, y=2]; a [x=3] }').nodes();
    const keys = [...(node as NodeView).attributes()].map(({ key }) => key);
    expect(keys.sort()).toEqual(['x', 'y']);
  });
});

describe('readGraph: HTML strings', () => {
  const HTML = 'digraph { <b> [label=<<i>x</i>>]; "b" [label="<i>x</i>"]; <b> -> "b" [label=<t>] }';

  it('keeps an HTML name apart from the same text in quotes', () => {
    const nodes = [...read(HTML).nodes()].map(({ index, name, htmlName }) => ({ index, name, htmlName }));
    expect(nodes).toEqual([
      { index: 0, name: 'b', htmlName: true },
      { index: 1, name: 'b', htmlName: false },
    ]);
  });

  it('flags HTML values and returns their markup', () => {
    const labels = [...read(HTML).nodes()].flatMap((node) => [...node.attributes()]);
    expect(labels).toEqual([
      { key: 'label', value: '<i>x</i>', html: true },
      { key: 'label', value: '<i>x</i>', html: false },
    ]);
  });

  it('never returns the parser marker', () => {
    expect(allText(read(HTML)).filter((text) => text.includes(HTML_STRING_MARK))).toEqual([]);
  });
});

describe('readGraph: edges', () => {
  it('lists parallel edges and self-loops in creation order', () => {
    const reader = read('digraph { a -> b [n=1]; b -> b [n=2]; a -> b [n=3]; b -> a [n=4] }');
    expect(ends(reader)).toEqual([[0, 0, 1], [1, 1, 1], [2, 0, 1], [3, 1, 0]]);
    expect([...reader.edges()].map(values)).toEqual([{ n: '1' }, { n: '2' }, { n: '3' }, { n: '4' }]);
  });

  it('includes the defaults an edge was created under', () => {
    const reader = read('digraph { a -> b; edge [w=1]; b -> c; c -> a [w=""] }');
    expect([...reader.edges()].map(values)).toEqual([{}, { w: '1' }, { w: '' }]);
  });

  it('keeps an undirected edge in the order it was written', () => {
    expect(ends(read('graph { a; b; b -- a }'))).toEqual([[0, 1, 0]]);
  });
});

describe('readGraph: iteration', () => {
  it('can be repeated, and the views can be kept', () => {
    const reader = read('digraph { a [x=1]; b [x=2]; a -> b }');
    const kept = [...reader.nodes()];
    expect([...reader.nodes()].map((node) => node.name)).toEqual(['a', 'b']);
    expect(kept.map((node) => [node.index, node.name, values(node)])).toEqual([
      [0, 'a', { x: '1' }],
      [1, 'b', { x: '2' }],
    ]);
  });

  it('can restart one iterable', () => {
    const nodes = read('digraph { a; b }').nodes();
    expect([...nodes].length).toBe(2);
    expect([...nodes].length).toBe(2);
  });
});

describe('readGraph: built and laid-out graphs', () => {
  it('reads a graph from the builder, also when it grows between reads', () => {
    const builder = createGraph();
    builder.addNode('a', { color: 'red' });
    const reader = readGraph(builder.graph);
    expect(nodeValues(reader)).toEqual({ a: { color: 'red' } });
    builder.addEdge('a', 'b', { label: 'new' });
    expect([reader.nodeCount, reader.edgeCount]).toEqual([2, 1]);
    expect(ends(reader)).toEqual([[0, 0, 1]]);
    expect([...reader.edges()].map(values)).toEqual([{ label: 'new' }]);
  });

  it('uses live defaults for a node that has no snapshot', () => {
    const builder = createGraph();
    builder.addNode('a', { x: '1' });
    builder.graph.nodeDefaults.set('y', '2');
    expect(nodeValues(readGraph(builder.graph))).toEqual({ a: { x: '1', y: '2' } });
  });

  it('sees positions that a dot render stores, and no extra nodes or edges', () => {
    const graph = parse('digraph { a -> b -> c; a -> c; subgraph cluster_x { c -> d; c -> d; d -> d } }');
    const reader = readGraph(graph);
    const before = ends(reader);
    expect([...reader.nodes()].map((node) => node.position())).toEqual([null, null, null, null]);
    render(graph, 'dot');
    const after = [...reader.nodes()].map((node) => node.position());
    expect(after.filter((position) => position === null)).toEqual([]);
    expect(after.length).toBe(4);
    expect(ends(reader)).toEqual(before);
  });
});

describe('readGraph: positions', () => {
  it('reads own and inherited positions', () => {
    const reader = read('digraph { a; node [pos="3,4"]; b; c [pos="5,6!"] }');
    expect([...reader.nodes()].map((node) => node.position())).toEqual([null, { x: 3, y: 4 }, { x: 5, y: 6 }]);
  });
});

describe('parsePosition', () => {
  it.each([
    ['1,2', 1, 2],
    ['1,2!', 1, 2],
    ['1,2,3', 1, 2],
    ['.5,+1', 0.5, 1],
    ['1.,2.', 1, 2],
    ['-1e2,3E-1', -100, 0.3],
    ['1, 2', 1, 2],
    [' \t1,\n2', 1, 2],
    ['1,2 text', 1, 2],
    ['1,2e', 1, 2],
    ['1,25x', 1, 25],
    ['1,0.5', 1, 0.5],
    ['27.5,-18.25', 27.5, -18.25],
  ])('reads %j', (text, x, y) => {
    expect(parsePosition(text)).toEqual({ x, y });
  });

  it.each([
    [''], ['abc'], ['1'], ['1,'], [',2'], ['1 2'], ['1 ,2'], ['1e,2'], ['.,1'], ['--1,2'],
    ['inf,1'], ['1,nan'], ['0x1,2'], ['1,0x2'], ['1,-0X2'], ['1e999,2'], ['1,-1e999'], [' 1,2'],
  ])('rejects %j', (text) => {
    expect(parsePosition(text)).toBeNull();
  });
});

/** Each subgraph as `[index, name, parent, own attributes]`. */
function subgraphRows(reader: GraphReader): [number, string, number | null, Record<string, string>][] {
  return [...reader.subgraphs()].map((sub) => [sub.index, sub.name, sub.parent, values(sub)]);
}

describe('readGraph: the root graph\'s attributes', () => {
  it('returns what was set, and nothing from the node and edge defaults', () => {
    const reader = read('digraph { bgcolor=red; graph [rotate=90, x=""]; node [y=1]; edge [z=1]; a }');
    expect(values(reader)).toEqual({ bgcolor: 'red', rotate: '90', x: '' });
  });

  it('leaves out an attribute that only a subgraph set', () => {
    expect(values(read('digraph { subgraph s { x=1 } }'))).toEqual({});
  });

  it('flags an HTML label', () => {
    expect([...read('digraph { label=<<i>x</i>> }').attributes()])
      .toEqual([{ key: 'label', value: '<i>x</i>', html: true }]);
  });

  it('starts over each time it is iterated', () => {
    const attributes = read('digraph { x=1 }').attributes();
    expect([...attributes]).toEqual([...attributes]);
    expect([...attributes]).toHaveLength(1);
  });
});

describe('readGraph: subgraphs', () => {
  it('returns none for a graph without subgraphs', () => {
    expect(subgraphRows(read('digraph { a -> b }'))).toEqual([]);
  });

  it('returns nested clusters after the one that holds them, with their own attributes only', () => {
    const reader = read(`digraph {
      label=page; color=red
      subgraph cluster_a { label=A; subgraph cluster_b { style=filled; subgraph cluster_c { c } } }
      subgraph cluster_d { d }
    }`);
    expect(subgraphRows(reader)).toEqual([
      [0, 'cluster_a', null, { label: 'A' }],
      [1, 'cluster_b', 0, { style: 'filled' }],
      [2, 'cluster_c', 1, {}],
      [3, 'cluster_d', null, {}],
    ]);
  });

  it('returns a value set again to the text the parent has', () => {
    const reader = read('digraph { x=1; subgraph s { x=1 } subgraph t { graph [x=1] } subgraph u { a } }');
    expect(subgraphRows(reader).map(([, , , own]) => own)).toEqual([{ x: '1' }, { x: '1' }, {}]);
  });

  it('returns a value set when the subgraph is opened again', () => {
    expect(subgraphRows(read('digraph { x=1; subgraph s { a } subgraph s { x=1 } }')))
      .toEqual([[0, 's', null, { x: '1' }]]);
  });

  it('leaves out a copied value that the parent changed later', () => {
    expect(subgraphRows(read('digraph { x=1; subgraph s { a } x=2 }'))).toEqual([[0, 's', null, {}]]);
  });

  it('returns an empty value the subgraph set', () => {
    expect(subgraphRows(read('digraph { x=1; subgraph s { x="" } }'))).toEqual([[0, 's', null, { x: '' }]]);
  });

  it('keeps creation order when a subgraph is opened again', () => {
    const rows = subgraphRows(read('digraph { subgraph a { x } subgraph b { y } subgraph a { subgraph c { z } } }'));
    expect(rows.map(([index, name, parent]) => [index, name, parent]))
      .toEqual([[0, 'a', null], [1, 'b', null], [2, 'c', 0]]);
  });

  it('keeps two subgraphs of one name apart by index', () => {
    const rows = subgraphRows(read('digraph { subgraph a { subgraph s { x=1 } } subgraph b { subgraph s { x=2 } } }'));
    expect(rows).toEqual([[0, 'a', null, {}], [1, 's', 0, { x: '1' }], [2, 'b', null, {}], [3, 's', 2, { x: '2' }]]);
  });

  it('gives nameless subgraphs cgraph\'s own % names', () => {
    expect(subgraphRows(read('digraph g { { a } { b } }')).map(([, name]) => name)).toEqual(['%1', '%3']);
  });

  it('flags an HTML label and returns HTML names as text', () => {
    const [sub] = read('digraph { subgraph <s> { label=<<b>x</b>> } }').subgraphs();
    expect((sub as SubgraphView).name).toBe('s');
    expect([...(sub as SubgraphView).attributes()]).toEqual([{ key: 'label', value: '<b>x</b>', html: true }]);
  });

  it('never returns the parser marker', () => {
    const text = allText(read('digraph { label=<r>; subgraph <s> { label=<t>; a } }'));
    expect(text).toContain('r');
    expect(text).toContain('t');
    expect(text.filter((value) => value.includes(HTML_STRING_MARK))).toEqual([]);
  });

  it('reads subgraphs made with the builder, and those added since the last read', () => {
    const builder = createGraph();
    builder.setAttr('label', 'page');
    const outer = builder.addSubgraph('cluster_a', { color: 'red' });
    builder.addSubgraph('cluster_b', { label: 'page' });
    const reader = readGraph(builder.graph);
    const before: ReturnType<typeof subgraphRows> = [
      [0, 'cluster_a', null, { color: 'red' }],
      [1, 'cluster_b', null, { label: 'page' }],
    ];
    expect(subgraphRows(reader)).toEqual(before);
    outer.addSubgraph('cluster_c').setHtmlAttr('label', '<i>c</i>');
    builder.setAttr('rotate', '90');
    expect(subgraphRows(reader)).toEqual([...before, [2, 'cluster_c', 0, { label: '<i>c</i>' }]]);
    expect(values(reader)).toEqual({ label: 'page', rotate: '90' });
  });
});

describe('readGraph: subgraphs in xdot output', () => {
  const XDOT = render(parse(`digraph {
    bgcolor=yellow; rotate=90; label=page
    subgraph cluster_a { label=A; a; { rank=same; b; c } }
    { d }
  }`), 'xdot');

  it('returns the page\'s drawing and settings from the root', () => {
    const root = values(read(XDOT));
    expect(root).toMatchObject({ bgcolor: 'yellow', rotate: '90', label: 'page' });
    expect(root['_draw_']).toContain('C 7 -#ffff00 P 4 ');
    expect(root['_ldraw_']).toContain('-page');
  });

  it('returns a cluster\'s own drawing, and none for a nameless subgraph', () => {
    const reader = read(XDOT);
    const root = values(reader);
    const [cluster, ...others] = [...reader.subgraphs()];
    const own = values(cluster as SubgraphView);
    expect((cluster as SubgraphView).name).toBe('cluster_a');
    for (const key of ['_draw_', '_ldraw_', 'bb']) {
      expect(own[key]).toMatch(/\d/);
      expect(own[key]).not.toBe(root[key]);
    }
    expect(others.map(({ parent }) => parent)).toEqual([0, null]);
    for (const sub of others) {
      expect(Object.keys(values(sub)).filter((key) => key.endsWith('draw_') || key === 'bb')).toEqual([]);
    }
  });
});

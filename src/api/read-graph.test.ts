// SPDX-License-Identifier: EPL-2.0

import { describe, it, expect } from 'vitest';
import { parse } from '../parser/index.js';
import { render } from '../render/index.js';
import { HTML_STRING_MARK } from '../common/html-string.js';
import { createGraph } from './builder.js';
import { parsePosition, readGraph } from './read-graph.js';
import type { AttributeView, GraphReader, NodeView } from './read-graph.js';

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
  const items = [...reader.nodes(), ...reader.edges()];
  const attributes = items.flatMap((item) => [...item.attributes()]);
  return [
    ...[...reader.nodes()].map((node) => node.name),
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

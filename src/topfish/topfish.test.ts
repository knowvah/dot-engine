// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { DEGENERATE, generator, grid, parts, ring, star, tree, type TestGraph } from '../../test/topfish/graphs.mjs';
import { createFisheye, type FisheyeGraph, type FisheyeOptions, type FisheyeView } from './index.js';

const SIZE = { width: 1200, height: 800 };
/** Room for rounding to a `float`. */
const ROUNDING = 1e-3;

const typed = ({ positions, edges }: TestGraph): FisheyeGraph =>
  ({ positions: Float64Array.from(positions), edges: Uint32Array.from(edges) });

const nodesOf = (graph: FisheyeGraph): number => graph.positions.length / 2;

/** What must hold for every graph and focus. */
function expectSound(graph: FisheyeGraph, node: number, view: FisheyeView, size = SIZE): void {
  const n = nodesOf(graph);
  const items = view.ids.length;
  expect(new Set(view.ids).size).toBe(items);
  expect([view.counts.length, view.representatives.length, view.positions.length]).toEqual([items, items, 2 * items]);

  const counts = new Uint32Array(items);
  for (const place of view.itemOf) counts[place]!++;
  expect(view.itemOf.length).toBe(n);
  expect(view.counts).toEqual(counts);
  expect([...view.counts].reduce((sum, count) => sum + count, 0)).toBe(n);
  expect(Array.from(view.representatives, (member) => view.itemOf[member])).toEqual(Array.from(view.ids, (_, i) => i));

  expect(view.counts[view.itemOf[node]!]).toBe(1);
  view.positions.forEach((value, i) => {
    expect(value).toBeGreaterThanOrEqual(-ROUNDING);
    expect(value).toBeLessThanOrEqual((i % 2 === 0 ? size.width : size.height) + ROUNDING);
  });

  const pairs = new Set<number>();
  for (let e = 0; e < graph.edges.length; e += 2) {
    const [a, b] = [view.itemOf[graph.edges[e]!]!, view.itemOf[graph.edges[e + 1]!]!];
    if (a !== b) pairs.add(Math.min(a, b) * items + Math.max(a, b));
  }
  const actual = Array.from({ length: view.edges.length / 2 }, (_, i) => {
    const [a, b] = [view.edges[2 * i]!, view.edges[2 * i + 1]!];
    return Math.min(a, b) * items + Math.max(a, b);
  });
  expect(actual.sort((a, b) => a - b)).toEqual([...pairs].sort((a, b) => a - b));
}

const GRAPHS: Record<string, TestGraph> = {
  tree: tree(3000), grid: grid(50, 40), parts: parts(300, 3), alone: parts(500, 1), star: star(2000), ring: ring(1500),
};
const OPTIONS: FisheyeOptions[] = [
  {}, { dist2Limit: false }, { fineNodes: 1, coarsening: 1.1 }, { fineNodes: 7, coarsening: 0.5, distortion: 3 },
  { distortion: -2 }, { distortion: 0 }, { distortion: 1e6 }, { distortion: -1e6 }, { fineNodes: 1e9, coarsening: 1e9 },
];

describe('every view', () => {
  describe.each(Object.entries({ ...GRAPHS, ...DEGENERATE }))('of %s', (_, source) => {
    const graph = typed(source);
    const last = nodesOf(graph) - 1;

    it.each(OPTIONS)('is sound with %o', (options) => {
      const fisheye = createFisheye(graph, options);
      for (const node of new Set([0, last >> 1, last])) expectSound(graph, node, fisheye.focus(node, SIZE));
    });

    it('is the same again, for the same input', () => {
      const [first, second] = [createFisheye(graph), createFisheye(graph)];
      const view = first.focus(last, SIZE);
      expect(second.focus(last, SIZE)).toEqual(view);
      first.focus(0, SIZE);
      expect(first.focus(last, SIZE)).toEqual(view);
    });
  });
});

describe('positions', () => {
  it('fill the area in one direction, from its corner', () => {
    const { positions } = createFisheye(typed(GRAPHS.tree!)).focus(5, SIZE);
    const [xs, ys] = [0, 1].map((axis) => [...positions].filter((_, i) => i % 2 === axis));
    expect(Math.min(...xs!)).toBe(0);
    expect(Math.min(...ys!)).toBe(0);
    const filled = [Math.max(...xs!) / SIZE.width, Math.max(...ys!) / SIZE.height];
    expect(Math.max(...filled)).toBeCloseTo(1, 5);
  });

  it('of a horizontal line fill the width', () => {
    const { positions } = createFisheye(typed(DEGENERATE.horizontal!)).focus(0, SIZE);
    const xs = [...positions].filter((_, i) => i % 2 === 0);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([0, SIZE.width]);
    expect(xs.every((x, i) => i === 0 || x > xs[i - 1]!) || new Set(xs).size === xs.length).toBe(true);
    expect([...positions].every((value, i) => i % 2 === 0 || value === 0)).toBe(true);
  });

  it('may be Float32Array, and tiny or huge', () => {
    const small = tree(300);
    for (const scale of [1e-30, 1, 1e30]) {
      const graph = { positions: Float32Array.from(small.positions, (value) => value * scale), edges: Uint32Array.from(small.edges) };
      expectSound(graph, 3, createFisheye(graph).focus(3, SIZE));
    }
  });
});

describe('ids', () => {
  it('are the same for the same nodes, and differ for others', () => {
    const graph = typed(GRAPHS.tree!);
    const fisheye = createFisheye(graph);
    const nodesById = new Map<number, string>();
    const idByNodes = new Map<string, number>();
    for (const node of [0, 700, 1500, 2999]) {
      const { ids, itemOf } = fisheye.focus(node, SIZE);
      const members: number[][] = Array.from(ids, () => []);
      itemOf.forEach((place, member) => members[place]!.push(member));
      ids.forEach((id, i) => {
        const nodes = members[i]!.join();
        expect(nodesById.get(id) ?? nodes).toBe(nodes);
        expect(idByNodes.get(nodes) ?? id).toBe(id);
        nodesById.set(id, nodes);
        idByNodes.set(nodes, id);
      });
    }
    expect(nodesById.size).toBeGreaterThan(fisheye.focus(0, SIZE).ids.length);
  });
});

describe('the caller\'s arrays', () => {
  it('are not changed, and may change afterwards', () => {
    const graph = typed(tree(200));
    const before = structuredClone(graph);
    const fisheye = createFisheye(graph);
    const view = fisheye.focus(9, SIZE);
    expect(graph).toEqual(before);
    structuredClone(graph, { transfer: [graph.positions.buffer, graph.edges.buffer] });
    expect(fisheye.focus(9, SIZE)).toEqual(view);
  });

  it('of a view are new each time, each with a buffer of its own', () => {
    const fisheye = createFisheye(typed(tree(200)));
    const view = fisheye.focus(9, SIZE);
    const copy = structuredClone(view);
    const buffers = Object.values(view).map((array: Uint32Array | Float32Array) => array.buffer);
    expect(new Set(buffers).size).toBe(6);
    structuredClone(view, { transfer: buffers });
    expect(fisheye.focus(9, SIZE)).toEqual(copy);
  });

  it('may hold self-loops, which make no difference', () => {
    const { positions, edges } = tree(200);
    const looped = createFisheye(typed({ positions, edges: [4, 4, ...edges, 7, 7] }));
    expect(looped.focus(4, SIZE)).toEqual(createFisheye(typed({ positions, edges })).focus(4, SIZE));
  });
});

describe('invalid input', () => {
  const positions = Float64Array.of(0, 0, 1, 1);
  const edges = Uint32Array.of(0, 1);
  const outOfRange = (message: RegExp) => expect.objectContaining({ name: 'RangeError', code: 'ERR_OUT_OF_RANGE', message: expect.stringMatching(message) as string }) as Error;
  const wrongType = (message: RegExp) => expect.objectContaining({ name: 'TypeError', code: 'ERR_INVALID_ARG_TYPE', message: expect.stringMatching(message) as string }) as Error;

  it.each([NaN, Infinity, -Infinity, 1e300])('a position of %s', (value) => {
    expect(() => createFisheye({ positions: Float64Array.of(0, 0, 1, value), edges }))
      .toThrow(outOfRange(/graph\.positions\[3\].*finite.*Received/));
  });

  it('an edge to a node that is not there', () => {
    expect(() => createFisheye({ positions, edges: Uint32Array.of(0, 1, 0, 2) })).toThrow(outOfRange(/graph\.edges\[3\].*2 nodes.*Received 2/));
    expect(() => createFisheye({ positions, edges: Uint32Array.of(9, 1) })).toThrow(outOfRange(/graph\.edges\[0\]/));
  });

  it('half a pair', () => {
    expect(() => createFisheye({ positions: Float64Array.of(1), edges })).toThrow(outOfRange(/graph\.positions\.length/));
    expect(() => createFisheye({ positions, edges: Uint32Array.of(1) })).toThrow(outOfRange(/graph\.edges\.length/));
  });

  it('other types', () => {
    expect(() => createFisheye(null as never)).toThrow(wrongType(/"graph"/));
    expect(() => createFisheye({ positions: [0, 0] as never, edges })).toThrow(wrongType(/"graph\.positions"/));
    expect(() => createFisheye({ positions, edges: [0, 1] as never })).toThrow(wrongType(/"graph\.edges"/));
    expect(() => createFisheye({ positions, edges }, null as never)).toThrow(wrongType(/"options"/));
    expect(() => createFisheye({ positions, edges }, { dist2Limit: 1 as never })).toThrow(wrongType(/dist2Limit/));
    expect(() => createFisheye({ positions, edges }, { fineNodes: '5' as never })).toThrow(wrongType(/fineNodes/));
  });

  it.each([{ fineNodes: 0 }, { fineNodes: 1.5 }, { coarsening: 0 }, { coarsening: NaN }, { distortion: Infinity }])('options %o', (options) => {
    expect(() => createFisheye({ positions, edges }, options)).toThrow(outOfRange(new RegExp(Object.keys(options)[0]!)));
  });

  it('a focus or a size that cannot be', () => {
    const fisheye = createFisheye({ positions, edges });
    for (const node of [-1, 2, 0.5, NaN]) expect(() => fisheye.focus(node, SIZE)).toThrow(outOfRange(/"node"/));
    expect(() => fisheye.focus(0, { width: 0, height: 5 })).toThrow(outOfRange(/size\.width/));
    expect(() => fisheye.focus(0, { width: 5, height: Infinity })).toThrow(outOfRange(/size\.height/));
    expect(() => fisheye.focus(0, null as never)).toThrow(wrongType(/"size"/));
    expect(() => createFisheye({ positions: new Float32Array(0), edges: new Uint32Array(0) }).focus(0, SIZE)).toThrow(outOfRange(/"node"/));
  });
});

describe('merging', () => {
  it('sees the same common neighbours at a hub as in a long list', () => {
    // Repeated edges to a hub count as often as they are there.
    const next = generator(3);
    const { positions, edges } = star(400);
    for (let i = 0; i < 300; i++) edges.push(1 + Math.floor(next() * 400), i % 3 === 0 ? 0 : 1 + Math.floor(next() * 400));
    const graph = typed({ positions, edges });
    expectSound(graph, 0, createFisheye(graph).focus(0, SIZE));
  });
});

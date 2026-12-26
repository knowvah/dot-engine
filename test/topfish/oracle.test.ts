// SPDX-License-Identifier: EPL-2.0

/**
 * Compares the topological fisheye with Graphviz's own, step by step, so that the first
 * test to fail shows where to look. expected.json holds C's steps; regenerate.mjs writes
 * it. C's random numbers are replayed: their values depend on the machine. Its
 * triangulation lists are replayed too, so that a step is tested apart from the one before.
 */

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { coarsenMatch, initExGraph, type Level, type Mapping } from '../../src/topfish/coarsen.js';
import { focusOn, makeHier } from '../../src/topfish/fisheye.js';
import { append, emptyLists, makeGraph, type Lists } from '../../src/topfish/lists.js';
import { RAND_MAX, unseededRand, type Random } from '../../src/topfish/random.js';
import { delaunayTriangulation, type Triangulate } from '../../src/topfish/triangulation.js';
import { ugGraph } from '../../src/topfish/ug-graph.js';
import { ORACLE_VERSION } from '../corpus/oracle-paths.mjs';
import { DEGENERATE } from './graphs.mjs';

interface CLevel {
  n: number; graph: number[][]; weights: number[]; geom: number[][]; sizes: number[]; xy: number[];
  cv2v: number[]; v2cv: number[];
}

interface CView {
  focus: number; width: number; height: number; distortion: number; fineNodes: number; coarsening: number;
  triangulation: number[][]; ug: number[][]; counts: number[]; representatives: number[];
  positions: number[]; itemOf: number[]; edges: number[];
}

interface CCase {
  id: string; dist2Limit: boolean; positions: number[]; edges: number[]; random: number[];
  triangulation: number[][]; ug: number[][]; nlevels: number; stalled: boolean; levels: CLevel[]; views: CView[];
}

const expected = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url), 'utf8')) as {
  graphviz: string; cases: CCase[]; degenerate: { id: string; positions: (number | null)[] }[];
};

/** The conformance bar of this port, for steps that go through the platform's `pow`. */
const TOLERANCE = 0.01;

const axis = (positions: ArrayLike<number>, offset: number): Float64Array =>
  Float64Array.from({ length: positions.length / 2 }, (_, i) => positions[2 * i + offset]!);

const fromArrays = (arrays: number[][]): Lists => {
  const lists = emptyLists(arrays.map((list) => list.length));
  arrays.forEach((list, i) => list.forEach((node) => append(lists, i, node)));
  return lists;
};

/** The neighbours of each node, without the node itself. */
const toArrays = ({ n, start, nedges, edges }: Lists): number[][] =>
  Array.from({ length: n }, (_, i) => {
    expect(edges[start[i]!]).toBe(i);
    return [...edges.subarray(start[i]! + 1, start[i]! + nedges[i]!)];
  });

const replayLists = (lists: number[][]): Triangulate => () => fromArrays(lists);

const replayRandom = (values: number[]): Random => {
  let used = 0;
  return () => values[used++]! / RAND_MAX;
};

/** Pairs in either direction, repeated or not, as a sorted set. */
const pairSet = (pairs: ArrayLike<number>): string[] => {
  const set = new Set<string>();
  for (let i = 0; i < pairs.length; i += 2) {
    set.add(`${Math.min(pairs[i]!, pairs[i + 1]!)}-${Math.max(pairs[i]!, pairs[i + 1]!)}`);
  }
  return [...set].sort();
};

const input = ({ positions, edges }: { positions: number[]; edges: number[] }) =>
  ({ x: axis(positions, 0), y: axis(positions, 1), edges: Uint32Array.from(edges) });

const expectLevel = ({ graph, geom }: Level, wanted: CLevel): void => {
  expect(toArrays(graph)).toEqual(wanted.graph);
  expect([...graph.ewgts]).toEqual(wanted.weights);
  expect(toArrays(geom)).toEqual(wanted.geom);
  expect([...geom.size]).toEqual(wanted.sizes);
  expect([...geom.x]).toEqual([...axis(wanted.xy, 0)]);
  expect([...geom.y]).toEqual([...axis(wanted.xy, 1)]);
};

it('uses answers from the current oracle', () => {
  expect(expected.graphviz).toBe(ORACLE_VERSION);
});

describe.each(expected.cases)('topfish against Graphviz: $id, dist2Limit $dist2Limit', (wanted) => {
  const { x, y, edges } = input(wanted);
  const sources = () => ({ triangulate: replayLists(wanted.triangulation), random: replayRandom(wanted.random) });

  it('UG_graph removes the same edges, in the same order', () => {
    expect(toArrays(ugGraph(x, y, replayLists(wanted.triangulation)))).toEqual(wanted.ug);
  });

  it('every level is the same', () => {
    const graph = makeGraph(x.length, edges);
    let level: Level = { graph, geom: initExGraph(fromArrays(wanted.ug), graph, x, y) };
    expectLevel(level, wanted.levels[0]!);
    const random = replayRandom(wanted.random);
    for (const [i, above] of wanted.levels.slice(1).entries()) {
      const coarse: (Level & Mapping) | null = coarsenMatch(level, wanted.dist2Limit, random);
      expect([...coarse!.v2cv]).toEqual(wanted.levels[i]!.v2cv);
      expect([...coarse!.cv2v]).toEqual(above.cv2v);
      expectLevel(coarse!, above);
      level = coarse!;
    }
    if (wanted.stalled) expect(coarsenMatch(level, wanted.dist2Limit, random)).toBeNull();
  });

  it('has as many levels, except that it stops where C repeats the last one', () => {
    const { nlevels } = makeHier({ x, y, edges }, wanted.dist2Limit, sources());
    expect(nlevels).toBe(wanted.levels.length);
    if (!wanted.stalled) expect(nlevels).toBe(wanted.nlevels);
  });

  it.each(wanted.views)('focus $focus, distortion $distortion', (view) => {
    const hierarchy = makeHier({ x, y, edges }, wanted.dist2Limit, sources());
    const size = { width: view.width, height: view.height };
    const actual = focusOn(hierarchy, edges, { node: view.focus, size }, view, replayLists(view.triangulation));
    expect([...actual.counts]).toEqual(view.counts);
    expect([...actual.representatives]).toEqual(view.representatives);
    expect([...actual.itemOf]).toEqual(view.itemOf);
    expect(pairSet(actual.edges)).toEqual(pairSet(view.edges));
    expect(actual.edges.length / 2).toBe(pairSet(actual.edges).length);
    if (view.distortion === 1) {
      expect([...actual.positions]).toEqual(view.positions);
    } else {
      actual.positions.forEach((value, i) => expect(Math.abs(value - view.positions[i]!)).toBeLessThan(TOLERANCE));
    }
  });

  it('starts from the random numbers that C draws on macOS', () => {
    const random = unseededRand();
    const drawn = wanted.random.map(() => Math.round(random() * RAND_MAX));
    expect(drawn).toEqual(wanted.random);
  });
});

/** C's lists are in the order of `delaunay_tri`'s edges, which is the same in every run. */
describe('the triangulation against C', () => {
  it.each(expected.cases.filter(({ dist2Limit }) => dist2Limit))('$id has the same lists', ({ positions, triangulation }) => {
    expect(toArrays(delaunayTriangulation(axis(positions, 0), axis(positions, 1)))).toEqual(triangulation);
  });
});

/** Points on a slanted line are joined in a chain, and so have a place. */
const FINITE_IN_C = ['two', 'diagonal', 'no-edges'];

describe('where C divides by zero', () => {
  it('C gives positions that are not finite for these graphs, and only these', () => {
    const broken = expected.degenerate.filter(({ positions }) => positions.includes(null)).map(({ id }) => id);
    expect(broken).toEqual(Object.keys(DEGENERATE).filter((id) => !FINITE_IN_C.includes(id)));
  });
});

// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { generator } from '../../test/topfish/graphs.mjs';
import { delaunayTri } from '../layout/neato/delaunay.js';
import { delaunayTriangulation } from './triangulation.js';

/** Edges as pairs in the order of `delaunayTri`. */
function edgesOf(x: readonly number[], y: readonly number[]): number[] {
  const { n, start, nedges, edges } = delaunayTriangulation(Float64Array.from(x), Float64Array.from(y));
  const pairs: number[] = [];
  for (let i = 0; i < n; i++) {
    for (const j of edges.subarray(start[i]! + 1, start[i]! + nedges[i]!)) if (i < j) pairs.push(i, j);
  }
  return pairs;
}

const asSet = (pairs: readonly number[]): string[] =>
  Array.from({ length: pairs.length / 2 }, (_, i) => [pairs[2 * i]!, pairs[2 * i + 1]!].sort((a, b) => a - b).join()).sort();

describe('delaunayTriangulation against delaunayTri', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8])('random points, seed %i: the same edges', (seed) => {
    const next = generator(seed * 7919);
    const x = Array.from({ length: 400 }, () => next() * 1000);
    const y = x.map(() => next() * 1000);
    // delaunayTri starts from a finite triangle, so it can lack flat triangles at the rim.
    const old = new Set(asSet(delaunayTri(x, y, x.length)));
    const now = asSet(edgesOf(x, y));
    expect([...old].filter((pair) => !now.includes(pair))).toEqual([]);
    expect(now.filter((pair) => !old.has(pair)).length).toBeLessThanOrEqual(2);
  });

  it('gives edges to the first of the points at one place only', () => {
    const next = generator(5);
    const x = Array.from({ length: 60 }, () => next() * 100);
    const y = x.map(() => next() * 100);
    x.push(...x.slice(0, 30), 0, -0);
    y.push(...y.slice(0, 30), 0, 0);
    expect(edgesOf(x, y)).toEqual(delaunayTri(x, y, x.length));
  });

  it.each([
    ['a horizontal line', [5, 1, 3, 2, 4], [7, 7, 7, 7, 7]],
    ['a vertical line', [7, 7, 7, 7, 7], [5, 1, 3, 2, 4]],
    ['a slanted line', [4, 0, 2, 6, 1], [8, 0, 4, 12, 2]],
  ])('joins %s from end to end', (_, x, y) => {
    expect(asSet(edgesOf(x, y))).toEqual(asSet(delaunayTri(x, y, x.length)));
  });

  it('joins points at one place', () => {
    expect(edgesOf([1, 1, 1], [2, 2, 2])).toEqual([0, 1, 1, 2]);
  });

  it('gives every point of a line that is not quite straight an edge', () => {
    for (const slope of [0.1, 1 / 3, 0.7]) {
      const x = Array.from({ length: 200 }, (_, i) => i * 0.1);
      const y = x.map((value) => value * slope);
      expect(new Set(edgesOf(x, y)).size).toBe(200);
    }
  });
});

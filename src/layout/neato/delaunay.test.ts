// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { generator } from '../../../test/topfish/graphs.mjs';
import { delaunayTri } from './delaunay.js';

function randomPoints(n: number): { x: number[]; y: number[] } {
  const next = generator(n);
  const x = Array.from({ length: n }, () => next() * 1000);
  return { x, y: x.map(() => next() * 1000) };
}

/** CPU time of the fastest of five runs, in microseconds. */
function bestTime(work: () => void): number {
  return Math.min(...Array.from({ length: 5 }, () => {
    const start = process.cpuUsage();
    work();
    const { user, system } = process.cpuUsage(start);
    return user + system;
  }));
}

/** @see lib/neatogen/delaunay.c:delaunay_tri */
describe('delaunayTri', () => {
  it('gives each edge once, the lower number first, in order', () => {
    // a square around its centre
    expect(delaunayTri([4, 0, 2, 4, 0], [4, 0, 2, 0, 4], 5)).toEqual([
      0, 2, 0, 3, 0, 4, 1, 2, 1, 3, 1, 4, 2, 3, 2, 4,
    ]);
  });

  it('has the diagonal from the lowest-numbered corner of a rectangle', () => {
    expect(delaunayTri([0, 3, 3, 0], [0, 0, 2, 2], 4)).toEqual([0, 1, 0, 2, 0, 3, 1, 2, 2, 3]);
    expect(delaunayTri([3, 3, 0, 0], [0, 2, 2, 0], 4)).toEqual([0, 1, 0, 2, 0, 3, 1, 2, 2, 3]);
  });

  it('gives edges to the first of the points at one place only', () => {
    expect(delaunayTri([0, 4, 0, 4, 0], [0, 0, 4, 0, -0], 5)).toEqual([0, 1, 0, 2, 1, 2]);
  });

  it('chains points on one line with those at NaN last', () => {
    expect(delaunayTri([3, NaN, 1, 2], [0, 0, 0, 0], 4)).toEqual([2, 3, 3, 0, 0, 1]);
  });

  /** @see lib/neatogen/test_triangulation.c:test_edges */
  it('has no edges for fewer than two points, and a chain for two', () => {
    expect(delaunayTri([1], [2], 0)).toEqual([]);
    expect(delaunayTri([1], [2], 1)).toEqual([]);
    expect(delaunayTri([1, 0], [1, 0], 2)).toEqual([1, 0]);
  });

  it('gives a triangle and a square each edge once', () => {
    expect(delaunayTri([1, 0, 1], [1, 0, 0], 3)).toEqual([0, 1, 0, 2, 1, 2]);
    expect(delaunayTri([1, 0, 1, 0], [1, 0, 0, 1], 4)).toEqual([0, 1, 0, 2, 0, 3, 1, 2, 1, 3]);
  });

  it.each([
    ['a row', [2, 2, 0, 1], [0, 0, 0, 0], [2, 3, 3, 0, 0, 1]],
    ['a column', [5, 5, 5], [3, 1, 2], [1, 2, 2, 0]],
    ['a slope', [3, 1, 2, 0], [6, 2, 4, 0], [3, 1, 1, 2, 2, 0]],
  ])('chains %s by x, then y, then number', (_, x, y, edges) => {
    expect(delaunayTri(x, y, x.length)).toEqual(edges);
  });

  it('ends the chain with the points that are nowhere, and gives them no edge otherwise', () => {
    expect(delaunayTri([0, NaN, 1, 0], [0, 0, 1, Infinity], 4)).toEqual([0, 2, 2, 1, 1, 3]);
    expect(delaunayTri([0, NaN, 1, 0, 1], [0, 0, 1, Infinity, 0], 5)).toEqual([0, 2, 0, 4, 2, 4]);
  });

  it('reads only the first n points', () => {
    expect(delaunayTri([0, 4, 0, 9], [0, 0, 4, 9], 3)).toEqual([0, 1, 0, 2, 1, 2]);
  });

  it.each([
    ['by x', [5, 1, 3], [10, 2, 6], [1, 2, 2, 0]],
    ['by y if the line is vertical', [7, 7, 7], [5, 1, 3], [1, 2, 2, 0]],
    ['with the duplicates of a point next to it', [2, 0, 2, 1], [2, 0, 2, 1], [1, 3, 3, 0, 0, 2]],
    ['at one place', [1, 1, 1], [2, 2, 2], [0, 1, 1, 2]],
  ])('chains the points of a line %s', (_, x, y, edges) => {
    expect(delaunayTri(x, y, x.length)).toEqual(edges);
  });

  it('takes less than 20 times as long for 8 times as many points', () => {
    const [small, large] = [randomPoints(4_000), randomPoints(32_000)];
    const time = ({ x, y }: typeof small): number => bestTime(() => delaunayTri(x, y, x.length));
    time(small); // warm up
    expect(time(large) / time(small)).toBeLessThan(20);
  }, 60_000);
});

// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { generator } from '../../../test/topfish/graphs.mjs';
import { incircle, orient2d } from './predicates.js';
import { NONE, triNext, type Triangles } from './triangles.js';
import { triangulate } from './triangulation.js';

type Point = readonly [number, number];

const pointsOf = (points: readonly Point[]) => ({ x: points.map((p) => p[0]), y: points.map((p) => p[1]) });

function edgesOf(t: Triangles): Set<string> {
  const edges = new Set<string>();
  for (let e = 0; e < t.count; e++) {
    edges.add([t.corners[e]!, t.corners[triNext(e)]!].sort((a, b) => a - b).join('-'));
  }
  return edges;
}

/** A point at NaN or infinity has no place in the plane. */
const hasPlace = ([x, y]: Point): boolean => Number.isFinite(x) && Number.isFinite(y);

/** Problems with an edge between two triangles: its links, its circle, its tie. */
function innerEdgeProblems(t: Triangles, points: readonly Point[], e: number): string[] {
  const twin = t.twins[e]!;
  const quad = t.quad(e);
  const inside = incircle(pointsOf(quad.map((i) => points[i]!)), [0, 1, 2, 3]);
  const [, from, to] = quad;
  const lowest = Math.min(...quad);
  return [
    t.twins[twin] !== e || t.corners[twin] !== to || t.corners[triNext(twin)] !== from ? `${e}: links` : '',
    inside < 0 ? `${e}: a point is inside the circle` : '',
    inside === 0 && lowest !== from && lowest !== to ? `${e}: a tie is not canonical` : '',
  ].filter(Boolean);
}

/**
 * Everything that makes `t` other than the canonical Delaunay triangulation, which is
 * unique, of `points`. @see lib/neatogen/test_triangulation.c:validate
 */
function problems(t: Triangles, points: readonly Point[]): string[] {
  const found: string[] = [];
  const all = pointsOf(points);
  let hullEdges = 0;
  for (let e = 0; e < t.count; e++) {
    if (t.twins[e] !== NONE) {
      found.push(...innerEdgeProblems(t, points, e));
      continue;
    }
    hullEdges++;
    const [from, to] = [t.corners[e]!, t.corners[triNext(e)]!];
    if (points.some((p, i) => hasPlace(p) && orient2d(all, from, to, i) > 0)) found.push(`${e}: a point is outside the hull`);
  }
  for (let e = 0; e < t.count; e += 3) {
    if (orient2d(all, t.corners[e]!, t.corners[e + 1]!, t.corners[e + 2]!) >= 0) found.push(`${e}: not clockwise`);
  }
  const placed = points.map((p, i) => [`${p[0] + 0},${p[1] + 0}`, i] as const).filter(([, i]) => hasPlace(points[i]!));
  const first = new Map(placed.reverse());
  const used = [...new Set(t.corners.subarray(0, t.count))].sort((a, b) => a - b);
  if (used.join() !== [...first.values()].sort((a, b) => a - b).join()) found.push('not the distinct points');
  // Euler's formula for a triangulated convex polygon with points inside
  if (t.count / 3 + hullEdges + 2 !== 2 * first.size) found.push('wrong number of triangles');
  return found;
}

function check(points: readonly Point[]): Triangles {
  const t = triangulate(pointsOf(points));
  expect(problems(t, points)).toEqual([]);
  return t;
}

const random = generator(430);
const anywhere = (): Point => [1000 * random(), 1000 * random()];
const many = (n: number, make: (i: number) => Point): Point[] => Array.from({ length: n }, (_, i) => make(i));

/** @see lib/neatogen/test_triangulation.c */
describe('triangulate', () => {
  it.each([
    ['no points', []],
    ['one point', [[0, 0]]],
    ['two points', [[0, 0], [1, 1]]],
    ['a line', [[0, 0], [1, 3], [2, 6], [3, 9], [-1, -3], [2, 6]]],
    ['one place', [[2, 5], [2, 5], [2, 5], [2, 5]]],
  ] as [string, Point[]][])('makes no triangles for %s', (_, points) => {
    expect(triangulate(pointsOf(points)).count).toBe(0);
  });

  it('makes one triangle, whichever way its corners turn', () => {
    expect(check([[0, 0], [0, 1], [1, 0]]).count).toBe(3);
    expect(check([[0, 0], [1, 0], [0, 1]]).count).toBe(3);
  });

  it.each([0, 1, 2, 3])('splits a square at its lowest-numbered corner, numbered from corner %i', (lowest) => {
    const corners: Point[] = [[0.1, 0.1], [0.7, 0.1], [0.7, 0.7], [0.1, 0.7]];
    const t = check([...corners.slice(lowest), ...corners.slice(0, lowest)]);
    expect(edgesOf(t)).toEqual(new Set(['0-1', '1-2', '2-3', '0-3', '0-2']));
  });

  it('splits each cell of a lattice at its lowest-numbered corner', () => {
    const edges = edgesOf(check(many(9, (i) => [72 * (i % 3), 72 * Math.floor(i / 3)])));
    expect(['0-4', '1-5', '3-7', '4-8'].filter((edge) => !edges.has(edge))).toEqual([]);
    expect(['1-3', '2-4', '4-6', '5-7'].filter((edge) => edges.has(edge))).toEqual([]);
  });

  it('makes a fan from the lowest number of the points on a circle', () => {
    const t = check([
      [-3, 4], [5, 0], [4, -3], [0, 5], [-4, -3], [3, 4], [0, -5], [-5, 0], [3, -4], [-4, 3], [4, 3], [-3, -4],
    ]);
    expect(t.count).toBe(3 * 10);
    expect(t.corners.subarray(0, t.count).filter((corner) => corner === 0)).toHaveLength(10);
  });

  it('leaves out a point repeated at a higher number', () => {
    expect(check([[0, 0], [4, 0], [0, 4], [-0, 0], [4, 0], [1, 1], [1, 1]]).count).toBe(3 * 3);
  });

  it('leaves out points at NaN or infinity, and keeps the numbers of the others', () => {
    const points: Point[] = Array.from({ length: 30 }, (_, i) => [i % 6, Math.floor(i / 6)]);
    points[0] = [NaN, 0];
    points[7] = [1, NaN];
    points[14] = [NaN, NaN];
    points[21] = [Infinity, 3];
    points[28] = [4, -Infinity];
    expect(new Set(check(points).corners).has(29)).toBe(true);
  });

  it('makes no triangles of fewer than three points that have a place', () => {
    expect(triangulate(pointsOf([[0, 0], [NaN, 1], [4, 0], [0, Infinity]])).count).toBe(0);
    expect(triangulate(pointsOf(Array.from({ length: 30 }, (_, i) => [NaN, i] as const))).count).toBe(0);
  });

  it('handles random points', () => {
    check(many(2000, anywhere));
  });

  it('handles a lattice whose coordinates are not exact in binary', () => {
    check(many(900, (i) => [0.1 * (i % 30), 0.1 * Math.floor(i / 30)]));
  });

  it('keeps every point that is a few rounding errors away from one line', () => {
    check(many(500, () => {
      const x = 1000 * random();
      return [x, x / 3 + (random() < 0.5 ? 0 : 1e-13)];
    }));
  });

  it('keeps every point of groups that are a few rounding errors wide', () => {
    const groups = many(20, anywhere).flatMap(([x, y]) =>
      many(8, () => [x + 1e-12 * (random() - 0.5), y + 1e-12 * (random() - 0.5)]));
    check([...many(100, anywhere), ...groups]);
  });

  it('starts from a triangle whose circle is too large to compute', () => {
    expect(check([[0, 0], [1e110, 0], [0, 1e110]]).count).toBe(3);
  });

  it('gives the same edges in whatever order the points are inserted', () => {
    const points = many(400, (i) => [72 * (i % 20), 36 * Math.floor(i / 20)]);
    const mirrored = points.map(([x, y]): Point => [-y, x]); // turned, so the sweep differs
    expect(edgesOf(check(mirrored))).toEqual(edgesOf(check(points)));
  });
});

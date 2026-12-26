// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { generator } from '../../../test/topfish/graphs.mjs';
import { delaunator } from './delaunator.js';
import { incircle, orient2d } from './predicates.js';
import { NONE, Triangles, triIncircle, triNext } from './triangles.js';
import { insertLeftover, triangulate } from './triangulation.js';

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

/** Triangulates `points`, which `triangulate` should take as being at `taken`. */
function check(points: readonly Point[], taken: readonly Point[] = points): Triangles {
  const t = triangulate(pointsOf(points));
  expect(problems(t, taken)).toEqual([]);
  return t;
}

/**
 * The number of points the sweep alone leaves out. If there are none, the sweep must have
 * made the triangulation Delaunay without the help of `settle`.
 * @see lib/neatogen/test_triangulation.c:count_leftover
 */
function countLeftover(points: readonly Point[]): number {
  const t = new Triangles(points.length);
  const leftover = delaunator(t, pointsOf(points));
  if (leftover === null) throw new Error('the points are on one line');
  if (leftover.length === 0) {
    for (let e = 0; e < t.count; e++) {
      expect(t.twins[e] === NONE || triIncircle(t, pointsOf(points), e) <= 0).toBe(true);
    }
  }
  return leftover.length;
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

  it('finds repeated points from their coordinates, not from values computed from them', () => {
    // 6 points and copies of 2 of them
    check([
      [77.285714285714292, 140.71428571428572], [16, 95], [44, 40.714285714285715],
      [40.857142857142854, 6.1428571428571432], [0.2857142857142857, 111.14285714285714],
      [133.57142857142858, 46.142857142857146], [40.857142857142854, 6.1428571428571432],
      [133.57142857142858, 46.142857142857146],
    ]);
    // points on a coarse grid of sevenths, so that many are repeated
    for (let round = 0; round < 500; round++) {
      const cells = 2 + Math.floor(random() * 9);
      const place = (): number => Math.floor(random() * cells) * 1000 / 7;
      check(many(8 + Math.floor(random() * 52), () => [place(), place()]));
    }
  });

  it('does with the others what it would without a point at NaN, whatever their magnitudes', () => {
    expect(check([[0, 0], [1, 0], [0, 1], [2 ** 150, 2 ** 150], [2 ** 150, 0], [NaN, 0]]).count).toBe(3 * 3);
  });

  it.each([
    [[[4, 0], [5, 1], [2, 0], [1, 1], [1, 3]]],
    [[[3, 1], [2, 3], [5, 3], [5, 1], [5, 2], [3, 4], [4, 1]]],
    [[[4, 1], [1, 5], [0, 4], [4, 2], [3, 1], [2, 0], [3, 5]]],
    [[[1, 4], [4, 3], [0, 1], [3, 0], [4, 1]]],
  ] as [Point[]][])('looks again at all four edges around a flip: %j', (points) => {
    check(points);
  });

  it('takes a triangle so flat that the radius of its circle overflows', () => {
    expect(check([[-(2 ** -60), 0], [1, 1], [2, 2]]).count).toBe(3);
  });

  it('needs no leftover points for ordinary input', () => {
    expect(countLeftover(many(400, anywhere))).toBe(0);
    expect(countLeftover(many(400, (i) => [72 * (i % 20), 36 * Math.floor(i / 20)]))).toBe(0);
  });

  it.each([
    ['on the edge between two triangles', [2, 2], 4],
    ['on a hull edge', [4, 2], 3],
    ['inside a triangle', [3, 1], 4],
  ] as [string, Point, number][])('splits what a leftover point is on: %s', (_, point, triangles) => {
    // a square, whose diagonal is from 0 to 2
    const corners: Point[] = [[0, 0], [4, 0], [4, 4], [0, 4]];
    const square = triangulate(pointsOf(corners));
    expect(square.count).toBe(6);
    const t = new Triangles(5);
    t.corners.set(square.corners.subarray(0, 6));
    t.twins.set(square.twins.subarray(0, 6));
    t.count = 6;
    const points = [...corners, point];
    insertLeftover(t, pointsOf(points), [4], []);
    expect(t.count).toBe(3 * triangles);
    expect(problems(t, points)).toEqual([]);
  });

  it('sweeps nearly all of many points close to one line', () => {
    const slanted = many(200, () => {
      const x = 1000 * random();
      return [x, x / 3];
    });
    expect(countLeftover(slanted)).toBeLessThan(20);
    check(slanted);
    // nodes 1 inch apart, on a line that is not along an axis
    const row = many(200, (i) => [72 * i * Math.cos(0.3), 72 * i * Math.sin(0.3)]);
    expect(countLeftover(row)).toBeLessThan(20);
    check(row);
  });

  it('inserts the points the sweep leaves out of a tight group, seen from far away', () => {
    const group = many(200, (): Point => [1e-3 * random(), 1e-3 * random()]);
    group[0] = [1e17, 0];
    expect(countLeftover(group)).toBeGreaterThan(100);
    check(group);
    const line = many(200, (i): Point => [i, 0]);
    line[199] = [0, 1e9];
    expect(countLeftover(line)).toBeGreaterThan(0);
    check(line);
  });

  it.each([700, 500, 260, -260, -500, -700])('scales coordinates of magnitude 2^%i first', (exponent) => {
    const points = many(60, (): Point => [random(), random()]);
    check(points.map(([x, y]): Point => [x * 2 ** exponent, y * 2 ** exponent]), points);
  });

  it('takes the ends of the range that needs no scaling', () => {
    expect(check([[0, 0], [2 ** 201, 0], [0, 2 ** 201], [2 ** -142, 2 ** -142]]).count).toBe(3 * 3);
  });

  it('keeps a scaled coordinate of 2^-142 or more, and takes a smaller one as 0', () => {
    const apart: Point[] = [[0, 0], [2 ** 300, 0], [0, 2 ** 300], [2 ** 159, 2 ** 159]];
    expect(triangulate(pointsOf(apart)).count).toBe(3 * 3);
    apart[3] = [2 ** 158, 2 ** 158];
    const t = triangulate(pointsOf(apart));
    expect(t.count).toBe(3);
    expect(Array.from(t.corners.subarray(0, 3))).not.toContain(3);
  });

  it('takes ordinary coordinates as 0 next to huge ones, and tiny ones as 0 next to ordinary ones', () => {
    check(
      [[0, 0], [1, 0], [0, 1], [1e200, 1e200], [2e200, 1e200], [1e-200, 3e200]],
      [[0, 0], [0, 0], [0, 0], [1, 1], [2, 1], [0, 3]],
    );
    const moved = many(60, (i): Point => {
      const size = i < 12 ? 1e-80 : 1000;
      return [size * random(), size * random()];
    });
    check(moved, moved.map((p, i) => (i < 12 ? [0, 0] : p)));
  });

  it('gives the same edges in whatever order the points are inserted', () => {
    const points = many(400, (i) => [72 * (i % 20), 36 * Math.floor(i / 20)]);
    const mirrored = points.map(([x, y]): Point => [-y, x]); // turned, so the sweep differs
    expect(edgesOf(check(mirrored))).toEqual(edgesOf(check(points)));
  });
});

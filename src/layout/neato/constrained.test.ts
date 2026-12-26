// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it } from 'vitest';
import { triangulateConstrained } from './constrained.js';
import { mkSurface } from './delaunay.js';
import { incircle, orient2d, type Points } from './predicates.js';
import { NONE, triNext, triPrev, type Triangles } from './triangles.js';
import { triangulate } from './triangulation.js';

type Point = readonly [number, number];

const pointsOf = (points: readonly Point[]): Points => ({ x: points.map((p) => p[0]), y: points.map((p) => p[1]) });

/** The C test's source of repeatable numbers. @see lib/neatogen/test_constrained.c:random_below */
let randomState = 88172645463325252n;
function randomBelow(n: number): number {
  const mask = (1n << 64n) - 1n;
  randomState ^= (randomState << 13n) & mask;
  randomState ^= randomState >> 7n;
  randomState ^= (randomState << 17n) & mask;
  return Number((randomState >> 11n) % BigInt(n));
}

/** Do the segments a–b and c–d cross at a point inside both? */
function doCross(points: Points, a: number, b: number, c: number, d: number): boolean {
  return orient2d(points, a, b, c) * orient2d(points, a, b, d) < 0
    && orient2d(points, c, d, a) * orient2d(points, c, d, b) < 0;
}

/**
 * Is there an edge between two points, with a half-edge from `a` to `b` that is marked,
 * or on the hull and so without that half-edge?
 */
function isSegment(t: Triangles, onSegment: Uint8Array, a: number, b: number): boolean {
  for (let e = 0; e < t.count; e++) {
    const from = t.corners[e]!;
    const to = t.corners[triNext(e)]!;
    if (from === a && to === b) return onSegment[e] === 1;
    if (from === b && to === a && t.twins[e] === NONE) return true;
  }
  return false;
}

/** Twice the area of all triangles together. */
function doubleArea(t: Triangles, { x, y }: Points): number {
  let area = 0;
  for (let e = 0; e < t.count; e += 3) {
    const [a, b, c] = [t.corners[e]!, t.corners[e + 1]!, t.corners[e + 2]!];
    area += (x[b]! - x[a]!) * (y[c]! - y[a]!) - (x[c]! - x[a]!) * (y[b]! - y[a]!);
  }
  return area;
}

/**
 * Links agree, triangles are clockwise, and they cover the area the plain triangulation
 * covers, with the same number of triangles.
 */
function structureProblems(t: Triangles, points: Points): string[] {
  const found: string[] = [];
  const plain = triangulate(points);
  if (t.count !== plain.count) found.push('number of triangles');
  for (let e = 0; e < t.count; e += 3) {
    if (orient2d(points, t.corners[e]!, t.corners[e + 1]!, t.corners[e + 2]!) >= 0) found.push(`${e}: not clockwise`);
  }
  const plainArea = doubleArea(plain, points);
  if (Math.abs(doubleArea(t, points) - plainArea) > 1e-9 * Math.abs(plainArea)) found.push('area');
  for (let e = 0; e < t.count; e++) {
    const twin = t.twins[e]!;
    if (twin === NONE) continue;
    const linked = t.twins[twin] === e && t.corners[twin] === t.corners[triNext(e)] && t.corners[e] === t.corners[triNext(twin)];
    if (!linked) found.push(`${e}: links`);
  }
  return found;
}

/**
 * The structure, and that each edge that is not on a segment is locally Delaunay, which
 * implies that the triangulation is constrained Delaunay.
 */
function problems(t: Triangles, onSegment: Uint8Array, points: Points): string[] {
  const found = structureProblems(t, points);
  for (let e = 0; e < t.count; e++) {
    const twin = t.twins[e]!;
    if (twin === NONE || onSegment[e] || onSegment[twin]) continue;
    const quad = [t.corners[e]!, t.corners[triNext(e)]!, t.corners[triPrev(e)]!, t.corners[triPrev(twin)]!] as const;
    if (incircle(points, quad) < 0) found.push(`${e}: not locally Delaunay`);
  }
  return found;
}

/** Does the half-edge from `from` to `to` run along the segment from `a` to `b`, the same way? */
function runsAlong(points: Points, a: number, b: number, from: number, to: number): boolean {
  if (orient2d(points, a, b, from) !== 0 || orient2d(points, a, b, to) !== 0) return false;
  const { x, y } = points;
  // distances along the segment, times its length
  const dx = x[b]! - x[a]!;
  const dy = y[b]! - y[a]!;
  const start = (x[from]! - x[a]!) * dx + (y[from]! - y[a]!) * dy;
  const end = (x[to]! - x[a]!) * dx + (y[to]! - y[a]!) * dy;
  return start >= 0 && start < end && end <= dx * dx + dy * dy;
}

/** The half-edges whose mark is not that of running along a segment. Coordinates are small whole numbers. */
function wrongMarks(t: Triangles, onSegment: Uint8Array, points: Points, segments: readonly number[]): number[] {
  const wrong: number[] = [];
  for (let e = 0; e < t.count; e++) {
    let expected = false;
    for (let i = 0; i < segments.length && !expected; i += 2) {
      expected = runsAlong(points, segments[i]!, segments[i + 1]!, t.corners[e]!, t.corners[triNext(e)]!);
    }
    if ((onSegment[e] === 1) !== expected) wrong.push(e);
  }
  return wrong;
}

const count = (marks: Uint8Array): number => marks.reduce((sum, mark) => sum + mark, 0);

function constrained(points: readonly Point[], segments: readonly number[]) {
  return triangulateConstrained(pointsOf(points), segments, segments.length / 2);
}

/** @see lib/neatogen/test_constrained.c */
describe('triangulateConstrained', () => {
  it('makes a segment across several triangles an edge, in the direction given', () => {
    const points: Point[] = [[0, 0], [10, 0], [2, 1], [4, -1], [6, 1], [8, -1]];
    const one = constrained(points, [0, 1]);
    expect(problems(one.t, one.onSegment, pointsOf(points))).toEqual([]);
    expect(isSegment(one.t, one.onSegment, 0, 1)).toBe(true);
    expect(isSegment(one.t, one.onSegment, 1, 0)).toBe(false);

    const both = constrained(points, [0, 1, 1, 0]);
    expect(problems(both.t, both.onSegment, pointsOf(points))).toEqual([]);
    expect(isSegment(both.t, both.onSegment, 0, 1)).toBe(true);
    expect(isSegment(both.t, both.onSegment, 1, 0)).toBe(true);
  });

  it('makes a segment through points several edges', () => {
    const points: Point[] = [[0, 0], [9, 0], [3, 0], [6, 0], [4, 1], [5, 1], [4, -1], [5, -1]];
    const { t, onSegment } = constrained(points, [1, 0]);
    expect(problems(t, onSegment, pointsOf(points))).toEqual([]);
    expect([[1, 3], [3, 2], [2, 0]].map(([a, b]) => isSegment(t, onSegment, a!, b!))).toEqual([true, true, true]);
  });

  it('ends a segment at the first of the points at one place, and leaves out one that ends nowhere', () => {
    const points: Point[] = [[0, 0], [4, 1], [8, 0], [4, -1], [8, 0], [NaN, 0]];
    const { t, onSegment } = constrained(points, [0, 4, 4, 2, 5, 1, 1, 5, 1, 1]);
    expect(problems(t, onSegment, pointsOf(points.slice(0, 4)))).toEqual([]);
    expect(isSegment(t, onSegment, 0, 2)).toBe(true);
    expect(count(onSegment)).toBe(1);
  });

  it('keeps the later of two segments that cross', () => {
    const points: Point[] = [[0, 0], [4, 4], [0, 4], [4, 0]];
    const { t, onSegment } = constrained(points, [0, 1, 2, 3]);
    expect(problems(t, onSegment, pointsOf(points))).toEqual([]);
    expect(isSegment(t, onSegment, 0, 1)).toBe(false);
    expect(isSegment(t, onSegment, 2, 3)).toBe(true);
  });

  it('marks a segment along the hull only if it runs clockwise, as the half-edge there does', () => {
    const points: Point[] = [[0, 0], [0, 4], [4, 4], [4, 0], [0, 2]];
    const segments = [0, 1, 3, 2];
    const { t, onSegment } = constrained(points, segments);
    expect(problems(t, onSegment, pointsOf(points))).toEqual([]);
    expect(wrongMarks(t, onSegment, pointsOf(points), segments)).toEqual([]);
    expect(count(onSegment)).toBe(2); // from 0 to 4 and from 4 to 1
  });

  it('has no triangles, so no segments either, for points on one line', () => {
    const { t, onSegment } = constrained([[0, 0], [1, 1], [2, 2]], [0, 2]);
    expect(t.count).toBe(0);
    expect(onSegment).toHaveLength(0);
  });

  it('takes coordinates the exact tests cannot take as they are', () => {
    const points: Point[] = [[0, 0], [10e300, 0], [2e300, 1e300], [4e300, -1e300], [6e300, 1e300], [8e300, -1e300]];
    const { t, onSegment } = constrained(points, [0, 1]);
    expect(t.count).toBe(12);
    expect(isSegment(t, onSegment, 0, 1)).toBe(true);
  });

  it('has the last of random segments in full, of which many cross', () => {
    const n = 30;
    for (let round = 0; round < 100; round++) {
      const points: Point[] = [];
      const segments: number[] = [];
      for (let i = 0; i < n; i++) {
        points.push([randomBelow(20), randomBelow(20)]);
        segments.push(randomBelow(n), randomBelow(n));
      }
      const all = pointsOf(points);
      const { t, onSegment } = constrained(points, segments);
      expect(structureProblems(t, all)).toEqual([]);
      // nothing came after the last segment, so it is there in full
      const [a, b] = [segments[2 * n - 2]!, segments[2 * n - 1]!];
      for (let e = 0; e < t.count; e++) {
        const [from, to] = [t.corners[e]!, t.corners[triNext(e)]!];
        expect(doCross(all, a, b, from, to)).toBe(false);
        expect(onSegment[e] === 1 || !runsAlong(all, a, b, from, to)).toBe(true);
      }
    }
  });

  it.each([5, 10, 30, 1000])('is constrained Delaunay for random segments that do not cross, on a grid of %i', (size) => {
    const n = 30;
    for (let round = 0; round < 40; round++) {
      const points: Point[] = Array.from({ length: n }, () => [randomBelow(size), randomBelow(size)]);
      const all = pointsOf(points);
      const segments: number[] = [];
      for (let tries = 0; tries < 100 && segments.length < 2 * n; tries++) {
        const [a, b] = [randomBelow(n), randomBelow(n)];
        const crosses = segments.some((_, i) => i % 2 === 0 && doCross(all, a, b, segments[i]!, segments[i + 1]!));
        if (!crosses) segments.push(a, b);
      }
      const { t, onSegment } = constrained(points, segments);
      expect(problems(t, onSegment, all)).toEqual([]);
      expect(wrongMarks(t, onSegment, all, segments)).toEqual([]);
      // no edge crosses a segment, so the segment is made of edges
      const crossed = segments.some((_, i) => i % 2 === 0 && Array.from({ length: t.count }, (__, e) => e)
        .some((e) => doCross(all, segments[i]!, segments[i + 1]!, t.corners[e]!, t.corners[triNext(e)]!)));
      expect(crossed).toBe(false);
    }
  });
});

/** @see lib/neatogen/test_constrained.c:check_surface */
describe('mkSurface', () => {
  // An obstacle with five sides in a box. The box is counterclockwise and the obstacle
  // clockwise, as in `mkRouter`. The last point is a copy of the first.
  const corners: Point[] = [[3, 3], [2, 5], [4, 7], [6, 6], [6, 3]];

  it.each([0, 1, 2, 3, 4])('leaves out the triangles inside an obstacle whose corner %i is numbered lowest', (first) => {
    const x = [0, 9, 9, 0, 0, 0, 0, 0, 0, 0];
    const y = [0, 0, 9, 9, 0, 0, 0, 0, 0, 0];
    corners.forEach((_, i) => {
      [x[4 + i], y[4 + i]] = corners[(first + i) % corners.length]!;
    });
    const segments = [0, 1, 1, 2, 2, 3, 3, 9, 4, 5, 5, 6, 6, 7, 7, 8, 8, 4];
    const sf = mkSurface(x, y, x.length, segments, segments.length / 2);
    // three triangles are inside the obstacle, one of them with only one side on it
    expect(sf.nfaces).toBe(9);
    for (let i = 0; i < sf.nfaces; i++) {
      const face = sf.faces.slice(3 * i, 3 * i + 3);
      expect(face.every((corner) => corner >= 0 && corner < 9)).toBe(true); // so not the copy
      expect([1, 2]).toContain(face.filter((corner) => corner >= 4).length);
      // each triangle here has one side on the box or on the obstacle, and a neighbour at
      // each of the two others
      const neigh = sf.neigh.slice(3 * i, 3 * i + 3);
      expect(neigh[2]).toBe(-1);
      for (const other of neigh.slice(0, 2)) {
        expect(other >= 0 && other < sf.nfaces && other !== i).toBe(true);
        expect(sf.neigh.slice(3 * other, 3 * other + 2)).toContain(i);
      }
    }
  });

  it('has no faces for points on one line', () => {
    expect(mkSurface([0, 1, 2], [0, 1, 2], 3, [0, 2], 1)).toEqual({ nfaces: 0, faces: [], neigh: [] });
  });

  it('reads only the first n points', () => {
    expect(mkSurface([0, 4, 0, 9], [0, 0, 4, 9], 3, [], 0)).toEqual({ nfaces: 1, faces: [0, 2, 1], neigh: [-1, -1, -1] });
  });
});

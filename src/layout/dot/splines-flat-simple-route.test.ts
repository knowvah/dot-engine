// SPDX-License-Identifier: EPL-2.0
/**
 * simpleSplineRoute: the shortest path through a simple polygon, as a
 * polyline or a fitted spline, and C's two silent NULL returns. C's callers
 * (both loops of makeSimpleFlatLabels) stop routing the group on NULL.
 *
 * No native input is known to make Proutespline fail here; the port's signal
 * for C's `Proutespline(...) < 0` is routeSpline's `[]` (issue #302: route.ts
 * returns it where reallyroutespline finds no split point), which a stub
 * stands for.
 *
 * @see lib/common/routespl.c:simpleSplineRoute
 * @see lib/dotgen/dotsplines.c:makeSimpleFlatLabels
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Point } from '../../model/geom.js';
import { simpleSplineRoute } from './splines-flat-labeled.js';

const pathplanStub = vi.hoisted(() => ({ failFit: false }));
vi.mock('../../pathplan/index.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../pathplan/index.js')>();
  return {
    ...actual,
    routeSpline: (...args: Parameters<typeof actual.routeSpline>) =>
      (pathplanStub.failFit ? [] : actual.routeSpline(...args)),
  };
});

const TP: Point = { x: 0, y: 0 };
const HP: Point = { x: 100, y: 0 };

/** makeSimpleFlatLabels' boundary for an edge routed above the rank: an arch
 *  from tp over the label stack (x 30..70, up to y 20) to hp, 6 high. */
const ARCH: Point[] = [
  TP, { x: 30, y: 0 }, { x: 30, y: 20 }, { x: 70, y: 20 }, { x: 70, y: 0 },
  HP, { x: 100, y: 26 }, { x: 0, y: 26 },
];

/** Run `fn`, returning its result and every stderr line. */
function captured<T>(fn: () => T): [T, string[]] {
  const lines: string[] = [];
  const keep = (...args: unknown[]): void => { lines.push(String(args[0])); };
  vi.spyOn(console, 'error').mockImplementation(keep);
  vi.spyOn(console, 'warn').mockImplementation(keep);
  return [fn(), lines];
}

afterEach(() => {
  vi.restoreAllMocks();
  pathplanStub.failFit = false;
});

describe('simpleSplineRoute', () => {
  it('polyline: make_polyline of the shortest path over the arch', () => {
    const [ps, lines] = captured(() => simpleSplineRoute(TP, HP, ARCH, true));
    const corner1 = { x: 30, y: 20 }, corner2 = { x: 70, y: 20 };
    expect(ps).toEqual([
      TP, TP, corner1, corner1, corner1, corner2, corner2, corner2, HP, HP,
    ]);
    expect(lines).toEqual([]);
  });

  it('spline: a fitted route from tp to hp', () => {
    const [ps, lines] = captured(() => simpleSplineRoute(TP, HP, ARCH, false));
    expect(ps).not.toBeNull();
    expect(ps!.length % 3).toBe(1);
    expect(ps![0]).toEqual(TP);
    expect(ps![ps!.length - 1]).toEqual(HP);
    expect(lines).toEqual([]);
  });

  it('returns null, silently, when the fit fails (C: Proutespline < 0)', () => {
    pathplanStub.failFit = true;
    const [ps, lines] = captured(() => simpleSplineRoute(TP, HP, ARCH, false));
    expect(ps).toBeNull();
    expect(lines).toEqual([]);
  });

  it('a failed fit does not concern the polyline branch', () => {
    pathplanStub.failFit = true;
    const [ps] = captured(() => simpleSplineRoute(TP, HP, ARCH, true));
    expect(ps).toHaveLength(10);
  });
});

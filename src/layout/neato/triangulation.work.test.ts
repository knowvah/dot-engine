// SPDX-License-Identifier: EPL-2.0

import { describe, expect, it, vi } from 'vitest';

/** Calls of `orient2d` by the triangulator, as a measure of its work. */
const calls = vi.hoisted(() => ({ orient: 0 }));

vi.mock('./predicates.js', async (importOriginal) => {
  const real = await importOriginal<typeof import('./predicates.js')>();
  const orient2d: typeof real.orient2d = (...args) => {
    calls.orient++;
    return real.orient2d(...args);
  };
  return { ...real, orient2d };
});

const { triangulate } = await import('./triangulation.js');

/** @see lib/neatogen/test_triangulation.c:test_row_and_far_point */
describe('triangulate', () => {
  it('does not search all the way round a hull that has an edge for every point of a row', () => {
    const n = 20_000;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = new Array<number>(n).fill(0);
    x[n - 1] = 0;
    y[n - 1] = 1e9;
    calls.orient = 0;
    expect(triangulate({ x, y }).count).toBe(3 * (n - 2));
    // a search in one direction makes some thousand calls per point
    expect(calls.orient).toBeLessThan(100 * n);
  });
});

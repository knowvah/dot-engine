// SPDX-License-Identifier: EPL-2.0

/**
 * Guards ADR-0009: preparing a graph, and moving the focus, take time proportional to its
 * size. See test/read-graph/growth.test.ts for the method.
 */

import { describe, expect, it } from 'vitest';
import { createFisheye } from '../../src/topfish/index.js';
import { parts, star, tree, type TestGraph } from './graphs.mjs';

const SMALL = 2_000;
const GROWTH = 8;
const LIMIT = 20;
const ROUNDS = 5;
const SIZE = { width: 1200, height: 800 };

/** CPU time of the fastest of {@link ROUNDS} runs, in microseconds. */
function bestTime(work: () => void): number {
  let best = Infinity;
  for (let round = 0; round < ROUNDS; round++) {
    const start = process.cpuUsage();
    work();
    const { user, system } = process.cpuUsage(start);
    best = Math.min(best, user + system);
  }
  return best;
}

const typed = ({ positions, edges }: TestGraph) =>
  ({ positions: Float64Array.from(positions), edges: Uint32Array.from(edges) });

describe.each([
  ['a tree', tree],
  ['a star, whose hub is everyone\'s neighbour', star],
  ['separate nodes', (nodes: number) => parts(nodes, 1)],
])('topfish growth: %s', (_, make) => {
  const [small, large] = [typed(make(SMALL)), typed(make(SMALL * GROWTH))];

  it(`prepares a graph ${GROWTH} times larger in less than ${LIMIT} times the time`, () => {
    bestTime(() => createFisheye(small)); // warm up
    expect(bestTime(() => createFisheye(large)) / bestTime(() => createFisheye(small))).toBeLessThan(LIMIT);
  }, 60_000);

  it('and moves its focus', () => {
    const [slow, quick] = [createFisheye(large), createFisheye(small)];
    const repeat = (fisheye: typeof slow) => () => { for (let i = 0; i < 10; i++) fisheye.focus(i, SIZE); };
    bestTime(repeat(quick)); // warm up
    expect(bestTime(repeat(slow)) / bestTime(repeat(quick))).toBeLessThan(LIMIT);
  }, 60_000);
});

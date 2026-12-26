// SPDX-License-Identifier: EPL-2.0
import type { MockInstance } from 'vitest';
import type { shortestPath } from '../../src/pathplan/shortest.js';

/**
 * Make one call of a mocked `shortestPath`, counted from 1, fail with no message;
 * the others run. Native's counterpart is a libpathplan built with
 * plans/issue-450-pathplan-rounding/harness/t3/pshortestpath-fail-inject.patch
 * (build and run commands: README.md beside it) and run with
 * `M450_FAIL_PSHORTESTPATH=<call>`. `mockReset` undoes it.
 */
export function failShortestPathCall(mock: MockInstance<typeof shortestPath>, call: number): void {
  const real = mock.getMockImplementation();
  if (real === undefined) {
    throw new Error('failShortestPathCall: mock shortestPath with vi.fn(original), so other calls can run');
  }
  let calls = 0;
  mock.mockImplementation((...args) => (++calls === call ? null : real(...args)));
}

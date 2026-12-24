// SPDX-License-Identifier: EPL-2.0

/** Numbers in [0, 1], as C's `(double) rand() / RAND_MAX`. */
export type Random = () => number;

const MULTIPLIER = 16807;
export const RAND_MAX = 2147483647;

/**
 * What a macOS program gets from `rand()` when it never calls `srand`. Each call of this
 * function starts the sequence again. It keeps its own state, unlike `common/crand.ts`,
 * whose one sequence the layouts share.
 */
export function unseededRand(): Random {
  let state = 1;
  return () => {
    state = (state * MULTIPLIER) % RAND_MAX;
    return state / RAND_MAX;
  };
}

// SPDX-License-Identifier: EPL-2.0

/**
 * `sum += d[k] * d[k]` as the oracle's arm64 build runs it: while eight terms are
 * left the products are rounded before the in-order adds, the rest are `fmadd`.
 * With the usual two or three dimensions every term is fused; `dim=8` and up
 * reach the first loop. The first term needs no `fma` in either case: it is added
 * to zero.
 *
 * The width is a property of each compiled loop, not of the C source: LANES was
 * read in the disassembly of `distvec` and `distance` only. Another sum needs its
 * own look (`plans/issue-336-fma-contraction/method.md`, "Reductions").
 */

import { fma } from './fma.js';

/** Terms per round of the unfused loop. */
const LANES = 8;

/** `lanes` of a loop clang did not vectorise: every term is an `fmadd`. */
export const ALL_FUSED = 1;

/**
 * How many of a sum's `n` terms the `lanes`-wide main loop takes: those are not
 * fused, the tail after them is. None when the loop is scalar (`ALL_FUSED`).
 */
export function unfusedTerms(n: number, lanes: number): number {
  return lanes === ALL_FUSED ? 0 : n - (n % lanes);
}

/** Sum of `v[0..n)` squared; 0 when there are none. @see lib/neatogen/stuff.c:distvec */
export function squareSum(v: ArrayLike<number>, n: number): number {
  if (n <= 0) return 0;
  const main = unfusedTerms(n, LANES);
  let sum = v[0]! * v[0]!;
  let k = 1;
  for (; k < main; k++) sum += v[k]! * v[k]!;
  for (; k < n; k++) sum = fma(v[k]!, v[k]!, sum);
  return sum;
}

/** Sum of `(p[i + k] - q[j + k])` squared for k < n. @see lib/sparse/general.c:distance */
export function squareDistance(
  p: ArrayLike<number>, i: number, q: ArrayLike<number>, j: number, n: number,
): number {
  if (n <= 0) return 0;
  const main = unfusedTerms(n, LANES);
  const first = p[i]! - q[j]!;
  let sum = first * first;
  let k = 1;
  for (; k < main; k++) {
    const d = p[i + k]! - q[j + k]!;
    sum += d * d;
  }
  for (; k < n; k++) {
    const d = p[i + k]! - q[j + k]!;
    sum = fma(d, d, sum);
  }
  return sum;
}

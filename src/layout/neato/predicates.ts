// SPDX-License-Identifier: EPL-2.0

/*! Includes robust-predicates, released to the public domain: see THIRD-PARTY-NOTICES.md */

/**
 * Exact geometric predicates: the sign of each result is that of the exact determinant,
 * whatever the rounding. Only the sign has a meaning.
 * @see lib/neatogen/predicates.c
 */

import {
  incircle as robustIncircle,
  orient2d as robustOrient2d,
} from 'robust-predicates';

/** Coordinates of the points, by point number. */
export interface Points {
  readonly x: ArrayLike<number>;
  readonly y: ArrayLike<number>;
}

/**
 * Positive if the points `a`, `b`, `c` turn counterclockwise, with the y axis pointing up;
 * 0 if they are on one line. @see lib/neatogen/predicates.c:orient2d
 */
export function orient2d({ x, y }: Points, a: number, b: number, c: number): number {
  // robust-predicates has the opposite sign of Shewchuk's
  return -robustOrient2d(x[a]!, y[a]!, x[b]!, y[b]!, x[c]!, y[c]!);
}

/**
 * Positive if the last point is inside the circle through the first three, which are in
 * counterclockwise order; 0 if it is on the circle. For clockwise order the sign is
 * reversed. @see lib/neatogen/predicates.c:incircle
 */
export function incircle({ x, y }: Points, corners: readonly [number, number, number, number]): number {
  const [a, b, c, d] = corners;
  return robustIncircle(x[a]!, y[a]!, x[b]!, y[b]!, x[c]!, y[c]!, x[d]!, y[d]!);
}

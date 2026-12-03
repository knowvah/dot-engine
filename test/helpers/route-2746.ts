// SPDX-License-Identifier: EPL-2.0
/**
 * graphviz `tests/2746.dot` (#302): the shortest path dot hands
 * `Proutespline` for the file's only edge. Native returns -1 for it, with or
 * without its barriers; `src/pathplan/route.branch.test.ts` pins that against
 * carried 16.1.2's `Proutespline`.
 */
import type { Point } from '../../src/pathplan/types.js';

/** The ranks at fontsize 3.008e26, as dot hands them over. */
export const Y_FAR_2746 = 7.351093750000059e+26;
export const Y_MID_2746 = 5976000000000;
export const Y_NEAR_2746 = 2988000000001;

/** The route of 2746's only `Proutespline` call. */
export const ROUTE_2746: readonly Point[] = [
  { x: 0, y: Y_FAR_2746 },
  { x: 0, y: Y_MID_2746 },
  { x: 1, y: Y_NEAR_2746 },
];

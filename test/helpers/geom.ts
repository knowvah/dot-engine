// SPDX-License-Identifier: EPL-2.0
/** Short constructors for the point and box literals of geometry tests. */
import type { Box, Point } from '../../src/model/geom.js';

export const pt = (x: number, y: number): Point => ({ x, y });

export const pts = (v: readonly (readonly [number, number])[]): Point[] => v.map(([x, y]) => pt(x, y));

export const box = (llx: number, lly: number, urx: number, ury: number): Box =>
  ({ ll: pt(llx, lly), ur: pt(urx, ury) });

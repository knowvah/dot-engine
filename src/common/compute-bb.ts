// SPDX-License-Identifier: EPL-2.0

/**
 * The pieces of C's `compute_bb` that the port's two copies of it share: the
 * start values, and the three arms that grow the box.
 *
 * They matter when a coordinate is nan (issue #208: `mode=sgd` divides by zero
 * on coincident nodes, sfdp `2556` lays out to nan). C starts the box at
 * {INT_MAX, INT_MAX} / {-INT_MAX, -INT_MAX}. Node boxes and spline points grow
 * it with `fmin` / `fmax`, which return the other operand when one is nan;
 * labels grow it with comparisons, which are false against nan. So a nan never
 * enters the box, and a layout that is all nan keeps the start values: native's
 * `bb="0,0,-4.295e+09,-4.295e+09"` after the translation by LL.
 *
 * @see lib/common/utils.c:compute_bb
 */

import type { TextlabelT } from './types.js';
import { INT_MAX } from './arith.js';
import { fmax, fmin } from './libm-fminmax.js';

/** The box compute_bb accumulates into. */
export interface Bounds { llx: number; lly: number; urx: number; ury: number }

/**
 * The box compute_bb starts from: `bb.LL = {INT_MAX, INT_MAX}` and
 * `bb.UR = {-INT_MAX, -INT_MAX}`.
 * @see lib/common/utils.c:compute_bb (596-597)
 */
export function startBounds(): Bounds {
  return { llx: INT_MAX, lly: INT_MAX, urx: -INT_MAX, ury: -INT_MAX };
}

/**
 * Expand `b` to enclose the point (x, y): the spline-point arm.
 * @see lib/common/geomprocs.h:expandbp
 */
export function expandbp(b: Bounds, x: number, y: number): void {
  b.llx = fmin(b.llx, x);
  b.lly = fmin(b.lly, y);
  b.urx = fmax(b.urx, x);
  b.ury = fmax(b.ury, y);
}

/**
 * Expand `b0` to enclose the box `b1`: the node arm, C's `EXPANDBB(&bb, b)` on
 * a `boxf`. `b1`'s lower-left corner goes into the minimum only and its
 * upper-right corner into the maximum only, so this is not two `expandbp`
 * calls: they differ when `b1` is inverted or one of its sides is nan.
 * @see lib/common/geomprocs.h:expandbbf
 */
export function expandbbf(b0: Bounds, b1: Bounds): void {
  b0.llx = fmin(b0.llx, b1.llx);
  b0.lly = fmin(b0.lly, b1.lly);
  b0.urx = fmax(b0.urx, b1.urx);
  b0.ury = fmax(b0.ury, b1.ury);
}

/** The two `textlabel_t` fields addLabelBB reads. */
export type LabelBox = Pick<TextlabelT, 'dimen' | 'pos'>;

/**
 * Expand `b` to enclose the label `lp`. Under `flipxy` (rankdir=LR/RL) the
 * stored dimen axes swap. C compares here where the other arms call `fmin` /
 * `fmax`. For nan the result is the same: a nan position or size leaves `b`
 * unchanged. For zeros it is not: `fmin(+0, -0)` is -0 on the oracle, but
 * `-0 < +0` is false, so here a -0 does not replace a +0 (nor a +0 a -0).
 * Only the label's `dimen` and `pos` are read.
 *
 * @see lib/common/utils.c:addLabelBB
 */
export function addLabelBB(b: Bounds, lp: LabelBox, flipxy: boolean): void {
  const width = flipxy ? lp.dimen.y : lp.dimen.x;
  const height = flipxy ? lp.dimen.x : lp.dimen.y;
  let min = lp.pos.x - width / 2;
  let max = lp.pos.x + width / 2;
  if (min < b.llx) b.llx = min;
  if (max > b.urx) b.urx = max;

  min = lp.pos.y - height / 2;
  max = lp.pos.y + height / 2;
  if (min < b.lly) b.lly = min;
  if (max > b.ury) b.ury = max;
}

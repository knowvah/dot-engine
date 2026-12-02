// SPDX-License-Identifier: EPL-2.0

/**
 * The shared pieces of C's `compute_bb`: start values and nan handling.
 * @see lib/common/utils.c:compute_bb
 * @see lib/common/utils.c:addLabelBB
 * @see lib/common/geomprocs.h:expandbp
 */

import { describe, expect, it } from 'vitest';
import { INT_MAX } from './arith.js';
import {
  addLabelBB, expandbbf, expandbp, startBounds, type Bounds, type LabelBox,
} from './compute-bb.js';

function label(x: number, y: number, w: number, h: number): LabelBox {
  return { pos: { x, y }, dimen: { x: w, y: h } };
}

const unit = (): Bounds => ({ llx: 0, lly: 0, urx: 1, ury: 1 });

describe('startBounds', () => {
  it('is C\'s {INT_MAX, INT_MAX} / {-INT_MAX, -INT_MAX}, a fresh object per call', () => {
    const b = startBounds();
    expect(b).toEqual({ llx: INT_MAX, lly: INT_MAX, urx: -INT_MAX, ury: -INT_MAX });
    b.llx = 0;
    expect(startBounds().llx).toBe(INT_MAX);
  });
});

describe('expandbp', () => {
  it('grows the start box to a first point', () => {
    const b = startBounds();
    expandbp(b, 3, -4);
    expect(b).toEqual({ llx: 3, lly: -4, urx: 3, ury: -4 });
  });

  it('grows each side only as far as the point needs', () => {
    const b = unit();
    expandbp(b, -2, 0.5);
    expandbp(b, 0.5, 7);
    expect(b).toEqual({ llx: -2, lly: 0, urx: 1, ury: 7 });
  });

  it('skips a nan coordinate and still takes the finite one', () => {
    const b = unit();
    expandbp(b, NaN, 9);
    expandbp(b, -9, NaN);
    expect(b).toEqual({ llx: -9, lly: 0, urx: 1, ury: 9 });
  });

  it('takes an infinite coordinate, as fmin / fmax do', () => {
    const b = unit();
    expandbp(b, Infinity, -Infinity);
    expect(b).toEqual({ llx: 0, lly: -Infinity, urx: Infinity, ury: 1 });
  });
});

describe('expandbbf', () => {
  it('grows the start box to a first box', () => {
    const b = startBounds();
    expandbbf(b, { llx: -3, lly: -4, urx: 5, ury: 6 });
    expect(b).toEqual({ llx: -3, lly: -4, urx: 5, ury: 6 });
  });

  // C takes LL only into the minimum and UR only into the maximum: an inverted
  // box (LL right of UR) does not move the other side.
  it('applies the lower-left corner to LL only and the upper-right to UR only', () => {
    const b = unit();
    expandbbf(b, { llx: 0.5, lly: 0.5, urx: -7, ury: -7 });
    expect(b).toEqual(unit());
    expandbbf(b, { llx: -2, lly: 0.5, urx: 0.5, ury: 9 });
    expect(b).toEqual({ llx: -2, lly: 0, urx: 1, ury: 9 });
  });

  it('skips each nan side on its own', () => {
    const b = unit();
    expandbbf(b, { llx: NaN, lly: -5, urx: 8, ury: NaN });
    expect(b).toEqual({ llx: 0, lly: -5, urx: 8, ury: 1 });
  });

  it('leaves the box alone for an all-nan box', () => {
    const b = startBounds();
    expandbbf(b, { llx: NaN, lly: NaN, urx: NaN, ury: NaN });
    expect(b).toEqual(startBounds());
  });

  it('takes an infinite side, as fmin / fmax do', () => {
    const b = unit();
    expandbbf(b, { llx: -Infinity, lly: 0.5, urx: Infinity, ury: 0.5 });
    expect(b).toEqual({ llx: -Infinity, lly: 0, urx: Infinity, ury: 1 });
  });

  // An infinity on the wrong side (LL at +inf, UR at -inf) never wins a
  // minimum or a maximum, so it is as inert as the nan beside it.
  it('takes the infinite side and skips the nan side of one box', () => {
    const b = startBounds();
    expandbbf(b, { llx: NaN, lly: -Infinity, urx: Infinity, ury: NaN });
    expect(b).toEqual({ llx: INT_MAX, lly: -Infinity, urx: Infinity, ury: -INT_MAX });
    expandbbf(b, { llx: Infinity, lly: NaN, urx: NaN, ury: -Infinity });
    expect(b).toEqual({ llx: INT_MAX, lly: -Infinity, urx: Infinity, ury: -INT_MAX });
  });
});

describe('addLabelBB', () => {
  it('grows all four sides for a label that covers the box', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 0.5, 4, 2), false);
    expect(b).toEqual({ llx: -1.5, lly: -0.5, urx: 2.5, ury: 1.5 });
  });

  it('leaves the box alone for a label inside it', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 0.5, 0.5, 0.5), false);
    expect(b).toEqual(unit());
  });

  it('swaps the label\'s width and height under flipxy', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 0.5, 4, 2), true);
    expect(b).toEqual({ llx: -0.5, lly: -1.5, urx: 1.5, ury: 2.5 });
  });

  it('leaves the box alone for a label at nan', () => {
    const b = unit();
    addLabelBB(b, label(NaN, NaN, 4, 2), false);
    expect(b).toEqual(unit());
  });

  it('leaves the box alone for a label of nan size', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 0.5, NaN, NaN), false);
    expect(b).toEqual(unit());
  });

  it('grows the start box to a finite label', () => {
    const b = startBounds();
    addLabelBB(b, label(50, 0, 6, 20), false);
    expect(b).toEqual({ llx: 47, lly: -10, urx: 53, ury: 10 });
  });

  // Each of the four comparisons is its own branch.
  it('grows the left side only for a label past the left edge', () => {
    const b = unit();
    addLabelBB(b, label(0, 0.5, 1, 0.5), false);
    expect(b).toEqual({ llx: -0.5, lly: 0, urx: 1, ury: 1 });
  });

  it('grows the top side only for a label past the top edge', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 1, 0.5, 1), false);
    expect(b).toEqual({ llx: 0, lly: 0, urx: 1, ury: 1.5 });
  });

  // Under flipxy the nan height is the width: x is skipped, y still grows.
  it('skips the axis that gets the nan dimension under flipxy', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 0.5, 4, NaN), true);
    expect(b).toEqual({ llx: 0, lly: -1.5, urx: 1, ury: 2.5 });
    addLabelBB(b, label(0.5, 0.5, NaN, 8), true);
    expect(b).toEqual({ llx: -3.5, lly: -1.5, urx: 4.5, ury: 2.5 });
  });

  it('takes an infinite label position on the side it lies on', () => {
    const b = unit();
    addLabelBB(b, label(Infinity, 0.5, 2, 0.5), false);
    expect(b).toEqual({ llx: 0, lly: 0, urx: Infinity, ury: 1 });
  });

  // C compares, so a -0 edge does not replace a +0 one (fmin would take it).
  it('keeps a +0 side when the label edge is -0', () => {
    const b = unit();
    addLabelBB(b, label(0.5, 0.5, 1, 1), false);
    addLabelBB(b, label(-0, -0, 0, 0), false);
    expect(Object.is(b.llx, 0)).toBe(true);
    expect(Object.is(b.lly, 0)).toBe(true);
  });
});

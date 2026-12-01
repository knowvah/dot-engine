// SPDX-License-Identifier: EPL-2.0

/**
 * The box-path audit of the box router: checkpath and its path dump, ported
 * from lib/common/routespl.c. Split from splines-routespl.ts (which holds
 * routesplines_ and limitBoxes) to keep both files within the size limit;
 * the C functions keep their boundaries.
 *
 * @see lib/common/routespl.c:checkpath
 * @see lib/common/routespl.c:overlap
 * @see lib/common/routespl.c:printpath
 */

import type { Point, Box } from '../model/geom.js';
import type { Path } from './types.js';
import { agerrorf } from './agerr.js';
import { gfmt5 } from '../render/dot/xdot-ops.js';
import { fmax, fmin } from './libm-fminmax.js';

// ---------------------------------------------------------------------------
// overlap helper
// ---------------------------------------------------------------------------

/**
 * The length two intervals share. C's `assert(j0 <= i1 && i1 <= j1)` before
 * the last return is compiled out of the oracle (Release, -DNDEBUG), so an
 * interval with a NaN end falls through to it.
 * @see lib/common/routespl.c:overlap
 */
function overlap(i0: number, i1: number, j0: number, j1: number): number {
  if (i1 <= j0) return 0;
  if (i0 >= j1) return 0;
  // does the first interval subsume the second?
  if (i0 <= j0 && i1 >= j1) return i1 - i0;
  // does the second interval subsume the first?
  if (j0 <= i0 && j1 >= i1) return j1 - j0;
  if (j0 <= i0 && i0 <= j1) return j1 - i0;
  return i1 - j0;
}

// ---------------------------------------------------------------------------
// checkpath helpers
// ---------------------------------------------------------------------------

/** Remove degenerate boxes and return new count.
 *  @see lib/common/routespl.c:checkpath (601-611) */
function removeDegenerateBoxes(boxes: Box[], boxn: number): number {
  let i = 0;
  for (let bi = 0; bi < boxn; bi++) {
    if (Math.abs(boxes[bi].ll.y - boxes[bi].ur.y) < 0.01) continue;
    if (Math.abs(boxes[bi].ll.x - boxes[bi].ur.x) < 0.01) continue;
    // C compacts by STRUCT COPY, so a shifted-down box and the stale copy
    // left in its old slot are independent values: later pair repairs mutate
    // only the compacted slot while the stale trailing slot keeps the old
    // bounds (the caller still routes over the pre-compaction count).
    // A reference assignment would alias the two slots and repair both.
    // @see lib/common/routespl.c:677-685
    if (i !== bi) boxes[i] = { ll: { ...boxes[bi].ll }, ur: { ...boxes[bi].ur } };
    i++;
  }
  return i;
}

/** C's `l`, `r`, `d`, `u` of one box pair: 1 where bb lies wholly to the
 *  left / right / below / above side named, each cleared once repaired. */
interface PairErrs { l: number; r: number; d: number; u: number }

/**
 * The first repair of a pair: swap the two edges on either side of the gap,
 * and clear that error.
 * @see lib/common/routespl.c:checkpath (648-655)
 */
function repairFirstError(ba: Box, bb: Box, e: PairErrs): void {
  if (e.l === 1) { const xy = ba.ur.x; ba.ur.x = bb.ll.x; bb.ll.x = xy; e.l = 0; }
  else if (e.r === 1) { const xy = ba.ll.x; ba.ll.x = bb.ur.x; bb.ur.x = xy; e.r = 0; }
  else if (e.d === 1) { const xy = ba.ur.y; ba.ur.y = bb.ll.y; bb.ll.y = xy; e.d = 0; }
  else if (e.u === 1) { const xy = ba.ll.y; ba.ll.y = bb.ur.y; bb.ur.y = xy; e.u = 0; }
}

/**
 * One pass of C's `for (j = 0; j < errs - 1; j++)`: close the next remaining
 * gap at its midpoint plus 0.5, and clear that error so the following pass
 * takes the one after it.
 * @see lib/common/routespl.c:checkpath (656-669)
 */
function repairMidpoint(ba: Box, bb: Box, e: PairErrs): void {
  if (e.l === 1) { const xy = (ba.ur.x + bb.ll.x) / 2 + 0.5; ba.ur.x = bb.ll.x = xy; e.l = 0; }
  else if (e.r === 1) { const xy = (ba.ll.x + bb.ur.x) / 2 + 0.5; ba.ll.x = bb.ur.x = xy; e.r = 0; }
  else if (e.d === 1) { const xy = (ba.ur.y + bb.ll.y) / 2 + 0.5; ba.ur.y = bb.ll.y = xy; e.d = 0; }
  else if (e.u === 1) { const xy = (ba.ll.y + bb.ur.y) / 2 + 0.5; ba.ll.y = bb.ur.y = xy; e.u = 0; }
}

/**
 * Repair the pair (ba, bb) when the boxes do not touch.
 * @see lib/common/routespl.c:checkpath (633-670)
 */
function repairBoxPair(ba: Box, bb: Box): void {
  const e: PairErrs = {
    l: ba.ur.x < bb.ll.x ? 1 : 0,
    r: ba.ll.x > bb.ur.x ? 1 : 0,
    d: ba.ur.y < bb.ll.y ? 1 : 0,
    u: ba.ll.y > bb.ur.y ? 1 : 0,
  };
  const errs = e.l + e.r + e.d + e.u;
  if (errs === 0) return;
  repairFirstError(ba, bb, e);
  for (let j = 0; j < errs - 1; j++) repairMidpoint(ba, bb, e);
}

/** Resolve overlapping boxes by trimming the larger one.
 *  @see lib/common/routespl.c:checkpath (671-704) */
function resolveOverlap(ba: Box, bb: Box, xov: number, yov: number): void {
  if (xov < yov) {
    if (ba.ur.x - ba.ll.x > bb.ur.x - bb.ll.x) {
      if (ba.ur.x < bb.ur.x) ba.ur.x = bb.ll.x; else ba.ll.x = bb.ur.x;
    } else {
      if (ba.ur.x < bb.ur.x) bb.ll.x = ba.ur.x; else bb.ur.x = ba.ll.x;
    }
  } else {
    if (ba.ur.y - ba.ll.y > bb.ur.y - bb.ll.y) {
      if (ba.ur.y < bb.ur.y) ba.ur.y = bb.ll.y; else ba.ll.y = bb.ur.y;
    } else {
      if (ba.ur.y < bb.ur.y) bb.ll.y = ba.ur.y; else bb.ur.y = ba.ll.y;
    }
  }
}

/**
 * Pull an end point into its box: C's fmax then fmin on each coordinate,
 * once any coordinate is outside. A NaN coordinate fails every comparison,
 * and takes the box's lower edge when the other coordinate is outside.
 * @see lib/common/routespl.c:checkpath (707-724)
 */
function clampPoint(p: Point, box: Box): void {
  if (p.x < box.ll.x || p.x > box.ur.x || p.y < box.ll.y || p.y > box.ur.y) {
    p.x = fmax(p.x, box.ll.x);
    p.x = fmin(p.x, box.ur.x);
    p.y = fmax(p.y, box.ll.y);
    p.y = fmin(p.y, box.ur.y);
  }
}

// ---------------------------------------------------------------------------
// checkPath
// ---------------------------------------------------------------------------

/** C's `LL.x > UR.x || LL.y > UR.y` test of one box.
 *  @see lib/common/routespl.c:checkpath (620, 627) */
function isInverted(b: Box): boolean {
  return b.ll.x > b.ur.x || b.ll.y > b.ur.y;
}

/** One port line of printpath: `(%.5g, %.5g), tangent angle: %.5g, %s`. */
function portText(port: Path['start']): string {
  const constrained = port.constrained ? 'constrained' : 'not constrained';
  return `(${gfmt5(port.p.x)}, ${gfmt5(port.p.y)}), tangent angle: ${gfmt5(port.theta)}, ${constrained}`;
}

/**
 * Dump a path: its box count, each box, and both ports. C writes these with
 * plain `fprintf(stderr)`, not agerr, so they go straight to `console.error`
 * (the channel of the `Error:` line checkpath prints just before them) and a
 * caller-set `agseterrf` function does not receive them.
 * @see lib/common/routespl.c:printpath
 */
function printPath(pp: Path): void {
  console.error(`${pp.nbox} boxes:`);
  for (let bi = 0; bi < pp.nbox; bi++) {
    const { ll, ur } = pp.boxes[bi];
    console.error(`${bi} (${gfmt5(ll.x)}, ${gfmt5(ll.y)}), (${gfmt5(ur.x)}, ${gfmt5(ur.y)})`);
  }
  console.error(`start port: ${portText(pp.start)}`);
  console.error(`end port: ${portText(pp.end)}`);
}

/**
 * Repairs minor errors in the box path (gaps, slight overlaps).
 * Returns true on hard failure; false on success.
 * Mutates boxes[] and pp in place.
 *
 * A path with no box left after the degenerate-box filter is a hard failure
 * that reports the path (graphviz 16.1.1, upstream 2773, 2774, 2776, 2778).
 *
 * @see lib/common/routespl.c:checkpath
 */
export function checkPath(boxn: number, boxes: Box[], pp: Path): boolean {
  const bn = removeDegenerateBoxes(boxes, boxn);
  if (bn === 0) {
    agerrorf('in checkpath, all bounding boxes are below threshold');
    printPath(pp);
    return true;
  }
  if (isInverted(boxes[0])) {
    agerrorf('in checkpath, box 0 has LL coord > UR coord');
    printPath(pp);
    return true;
  }

  for (let bi = 0; bi + 1 < bn; bi++) {
    const ba = boxes[bi];
    const bb = boxes[bi + 1];
    if (isInverted(bb)) {
      agerrorf(`in checkpath, box ${bi + 1} has LL coord > UR coord`);
      printPath(pp);
      return true;
    }
    repairBoxPair(ba, bb);
    const xov = overlap(ba.ll.x, ba.ur.x, bb.ll.x, bb.ur.x);
    const yov = overlap(ba.ll.y, ba.ur.y, bb.ll.y, bb.ur.y);
    if (xov > 0 && yov > 0) resolveOverlap(ba, bb, xov, yov);
  }

  clampPoint(pp.start.p, boxes[0]);
  clampPoint(pp.end.p, boxes[bn - 1]);
  // C's checkpath reduces the count into a LOCAL and never writes it back;
  // the caller keeps routing over the pre-compaction count, reading the
  // compacted array plus the stale trailing slots (shifted-out boxes remain
  // as near-duplicates). That stale-count behavior is load-bearing: it is
  // what degenerates the polygon and makes native dot lose edges like
  // 1332's c4251->c4253. Do NOT update pp.nbox here.
  // @see lib/common/routespl.c:683-800 (checkpath), :318 (const boxn caller)
  return false;
}


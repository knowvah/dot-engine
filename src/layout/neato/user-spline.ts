// SPDX-License-Identifier: EPL-2.0

/**
 * Edges drawn from their own `pos`, for the nop engines.
 *
 * @see lib/neatogen/neatoinit.c:user_spline
 */

import { agwarningf } from '../../common/agerr.js';
import { registerRenderState } from '../../common/render-state.js';
import { scanCommaDoubles } from '../../common/scan-doubles.js';
import { edgeArrowFlags, newSpline } from '../../common/splines-clip.js';
import type { TextlabelT } from '../../common/types.js';
import { agNameOf } from '../../model/cgraph-ops.js';
import type { Edge } from '../../model/edge.js';
import type { Point } from '../../model/geom.js';
import { isSpace } from '../../xdot/strtod.js';

/** C's `static atomic_flag warned`: one warning for all bad edges. */
let warned = false;
registerRenderState(() => {
  warned = false;
});

/** `sscanf(s, "%lf,%lf%n")` from `at`: the point, and the offset after it. */
function scanPoint(s: string, at: number): { p: Point; pos: number } | null {
  const { vals, pos } = scanCommaDoubles(s.slice(at), 2);
  return vals.length < 2 ? null : { p: { x: vals[0]!, y: vals[1]! }, pos: at + pos };
}

function skipSpace(s: string, at: number): number {
  let pos = at;
  while (pos < s.length && isSpace(s[pos]!)) pos++;
  return pos;
}

/**
 * The number of words before a `;` or the end.
 * @see lib/neatogen/neatoinit.c:numFields
 */
function numFields(s: string, at: number): number {
  let cnt = 0;
  let pos = at;
  do {
    pos = skipSpace(s, pos);
    if (pos < s.length) {
      cnt++;
      while (pos < s.length && !isSpace(s[pos]!) && s[pos] !== ';') pos++;
    }
  } while (pos < s.length && isSpace(s[pos]!));
  return cnt;
}

/** Sets a label's position from attribute text. @see lib/neatogen/neatoinit.c:set_label */
export function setLabel(label: TextlabelT | undefined, lp: string | undefined): void {
  const at = label === undefined || lp === undefined ? null : scanPoint(lp, 0);
  if (at === null) return;
  label!.pos = at.p;
  label!.set = true;
}

/** One bezier of a `pos`: its points and the tips of its arrows. */
interface Curve {
  start: Point | null;
  end: Point | null;
  pts: Point[];
}

/** Gives up on an edge: it gets routed like one without a `pos`. */
function reject(e: Edge, message: (ends: string) => string): null {
  if (!warned) agwarningf(message(`(${agNameOf(e.tail)},${agNameOf(e.head)})`));
  warned = true;
  return null;
}

/** The points of one bezier, after its arrow tips. */
function readPoints(e: Edge, pos: string, start: number): { pts: Point[]; at: number } | null {
  const npts = numFields(pos, start);
  if (npts < 4 || npts % 3 !== 1) {
    return reject(e, (ends) => `pos attribute for edge ${ends} doesn't have 3n+1 points`);
  }
  const pts: Point[] = [];
  let at = start;
  while (pts.length < npts) {
    const next = scanPoint(pos, at);
    if (next === null) return reject(e, (ends) => `syntax error in pos attribute for edge ${ends}`);
    pts.push(next.p);
    at = next.pos;
  }
  return { pts, at };
}

/** The beziers of `pos`, which `;` separates; null where C gives up. */
function readCurves(e: Edge, pos: string): Curve[] | null {
  const curves: Curve[] = [];
  let start: Point | null = null;
  let end: Point | null = null;
  let at = 0;
  do {
    // As in C, a bezier without tips of its own keeps those of the one before.
    const s = pos.startsWith('s,', at) ? scanPoint(pos, at + 2) : null;
    if (s !== null) [start, at] = [s.p, s.pos];
    const eAt = skipSpace(pos, at);
    const t = pos.startsWith('e,', eAt) ? scanPoint(pos, eAt + 2) : null;
    if (t !== null) [end, at] = [t.p, t.pos];
    const read = readPoints(e, pos, at);
    if (read === null) return null;
    curves.push({ start, end, pts: read.pts });
    at = skipSpace(pos, read.at) + 1;
  } while (at <= pos.length);
  return curves;
}

/**
 * Gives an edge the spline and the label positions of its attributes. False, and
 * no spline, when it has no usable `pos`.
 * @see lib/neatogen/neatoinit.c:user_spline
 */
export function userSpline(e: Edge): boolean {
  const pos = e.attrs.get('pos');
  if (pos === undefined || pos === '') return false;
  const curves = readCurves(e, pos);
  if (curves === null) return false;
  const [sflag, eflag] = edgeArrowFlags(e);
  for (const { start, end, pts } of curves) {
    const bz = newSpline(e, pts.length);
    bz.list = pts;
    if (start !== null) [bz.sflag, bz.sp] = [sflag, { ...start }];
    if (end !== null) [bz.eflag, bz.ep] = [eflag, { ...end }];
  }
  setLabel(e.info.label, e.attrs.get('lp'));
  setLabel(e.info.xlabel, e.attrs.get('xlp'));
  setLabel(e.info.head_label, e.attrs.get('head_lp'));
  setLabel(e.info.tail_label, e.attrs.get('tail_lp'));
  return true;
}

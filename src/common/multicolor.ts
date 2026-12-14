// SPDX-License-Identifier: EPL-2.0

/**
 * Shared multicolor color-list parser (AD4).
 *
 * Ports the colorseg_t / colorsegs_t types and the parseSegs function
 * from lib/common/emit.c.  Pure data-in / data-out — no rendering, no
 * ObjState mutation.  Consumed by findStopColor (style-resolve.ts),
 * stripedBox / wedgedEllipse (S1), and multicolor edges (M1).
 *
 * @see lib/common/emit.c:411 colorseg_t
 * @see lib/common/emit.c:422 colorsegs_t
 * @see lib/common/emit.c:470 parseSegs
 */

import { agerr, agerrPartial, agerrorf } from './agerr.js';
import type { Edge } from '../model/edge.js';
import { isDirectedKind } from '../model/graph.js';
import { registerRenderState } from './render-state.js';
import { agNamesOf } from '../model/cgraph-ops.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * One color segment in a colon-separated color list.
 * @see lib/common/emit.c:411 colorseg_t
 */
export interface ColorSeg {
  /** Color name/spec; null when the token was empty. */
  color: string | null;
  /** Fractional width of this segment in [0, 1]. */
  t: number;
  /**
   * True when the segment carried an explicit positive fraction (`;f`).
   * False when no semicolon was present or the fraction was 0.
   * @see lib/common/emit.c:488-489
   */
  hasFraction: boolean;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/**
 * C's `static atomic_flag warned` in parseSegs: set by the first Total-size
 * warning or Illegal-value error in the process, silencing both afterwards.
 * Reset per render (AD-4).
 * @see lib/common/emit.c:470 parseSegs
 */
const parseSegsState = { warned: false };

registerRenderState(() => {
  parseSegsState.warned = false;
});

/** `atomic_flag_test_and_set(&warned)` negated: true when this call claimed it. */
function claimWarned(): boolean {
  if (parseSegsState.warned) return false;
  parseSegsState.warned = true;
  return true;
}

/** A claim that never fires: parses without touching or consuming the flag. */
const claimNever = (): boolean => false;

/** @see lib/common/emit.c:findStopColor */
export const MSG_MANY_COLORS = 'More than 2 colors specified for a gradient - ignoring remaining';

/** @see lib/common/emit.c:451 EPS */
const EPS = 1e-5;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** True when |x| < EPS. @see lib/common/emit.c:452 AEQ0 */
function aeq0(x: number): boolean {
  return x < EPS && x > -EPS;
}

/**
 * Parse "color;fraction" or "color" into { color, v }.
 * v === 0  → no semicolon (no explicit fraction).
 * v > 0    → valid non-negative fraction.
 * v === -1 → semicolon present but no valid non-negative float.
 * @see lib/common/emit.c:429 getSegLen
 */
function getSegLen(token: string): { color: string; v: number } {
  const semi = token.indexOf(';');
  if (semi === -1) return { color: token, v: 0 };
  const color = token.slice(0, semi);
  const rest = token.slice(semi + 1);
  if (rest.length === 0) return { color, v: -1 };
  const parsed = parseFloat(rest);
  return !isNaN(parsed) && parsed >= 0 ? { color, v: parsed } : { color, v: -1 };
}

/**
 * Clamp one token against `left`, append to `segs`, return updated `left`.
 * Returns null on a parse error (bad float after semicolon).
 * @see lib/common/emit.c:476-506
 */
function appendSeg(
  token: string,
  left: number,
  segs: ColorSeg[],
  claim: () => boolean,
): { left: number; rval: 0 | 3 } | null {
  const { color, v } = getSegLen(token);
  if (v < 0) return null;

  let t = v;
  let rval: 0 | 3 = 0;
  const del = t - left;
  if (del > 0) {
    if (!aeq0(del) && claim()) rval = 3;
    t = left;
  }
  left -= t;
  segs.push({ color: color.length > 0 ? color : null, t, hasFraction: t > 0 && v > 0 });
  return { left, rval };
}

/**
 * Distribute `left` weight among zero-t segments; if none, add to last.
 * @see lib/common/emit.c:509-526
 */
function distributeLeft(segs: ColorSeg[], left: number): void {
  if (left <= 0) return;
  const zeroCount = segs.filter(s => s.t <= 0).length;
  if (zeroCount > 0) {
    const delta = left / zeroCount;
    for (const s of segs) {
      if (s.t <= 0) s.t = delta;
    }
  } else if (segs.length > 0) {
    segs[segs.length - 1]!.t += left;
  }
}

/**
 * Drop trailing zero-t segments (mirrors C's LIST_DROP_BACK loop).
 * @see lib/common/emit.c:528-532
 */
function trimTrailing(segs: ColorSeg[]): void {
  while (segs.length > 0 && (segs[segs.length - 1]?.t ?? 0) <= 0) {
    segs.pop();
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * The parse of `parseSegs` with the once-per-process flag abstracted as `claim`.
 * @see lib/common/emit.c:470 parseSegs
 */
function scanSegs(
  colorlist: string,
  claim: () => boolean,
): { segs: ColorSeg[]; error: 0 | 1 | 2 | 3 } {
  const segs: ColorSeg[] = [];
  let left = 1;
  let rval: 0 | 3 = 0;

  for (const token of colorlist.split(':')) {
    const result = appendSeg(token, left, segs, claim);
    if (result === null) return { segs: [], error: claim() ? 2 : 1 };
    if (result.rval === 3) rval = 3;
    left = result.left;
    if (aeq0(left)) { left = 0; break; }
  }

  distributeLeft(segs, left);
  trimTrailing(segs);
  return { segs, error: rval };
}

/**
 * Parse `"c1;f1:c2;f2:…"` into segments.
 *
 * Fractions are optional and non-negative; their sum must not exceed 1.
 * Segments without an explicit fraction share the remaining weight equally;
 * if none exist the remainder is added to the last segment.
 *
 * Return codes (mirror C):
 *   0 → ok; 1 → silent error; 2 → error with message; 3 → warning (sum > 1).
 * On rv 1 or 2 the returned segs array is empty.
 *
 * The rv 2 error and rv 3 warning are printed here, once per process (the
 * shared `warned` flag). The warning is a held partial line (no `\n`, as in
 * C); C's callers then append an AGPREV line for rv > 1; `context` supplies it
 * (e.g. `in edge a -> b`) and completes the held line. Without `context` the
 * next agerr message continues the line.
 *
 * @see lib/common/emit.c:470 parseSegs
 */
export function parseSegs(
  colorlist: string,
  context?: () => string,
): { segs: ColorSeg[]; error: 0 | 1 | 2 | 3 } {
  const result = scanSegs(colorlist, claimWarned);
  if (result.error === 3) {
    // C's message has no newline: the line stays open for the next agerr*
    // call (or the caller's AGPREV context line).
    agerrPartial('warning', `Total size > 1 in "${colorlist}" color spec `);
    if (context !== undefined) agerr('prev', context());
  } else if (result.error === 2) {
    agerrorf(`Illegal value in "${colorlist}" color attribute; float expected after ';'`);
    if (context !== undefined) agerr('prev', context());
  }
  return result;
}

/**
 * {@link parseSegs} for port-internal re-parses that have no C counterpart
 * call (pre-passes, parallel edges): same segments and error class, but never
 * prints and never consumes the once-per-process flag.
 */
export function parseSegsSilent(
  colorlist: string,
): { segs: ColorSeg[]; error: 0 | 1 | 2 | 3 } {
  return scanSegs(colorlist, claimNever);
}

/**
 * The AGPREV line C's `multicolor` appends for an rv > 1 parseSegs.
 * @see lib/common/emit.c:1985 multicolor
 */
export function edgeSegsContext(e: Edge): () => string {
  return () => {
    const [tail, head] = agNamesOf(e.tail, e.head);
    return `in edge ${tail}${isDirectedKind(e.tail.root.kind) ? ' -> ' : ' -- '}${head}`;
  };
}

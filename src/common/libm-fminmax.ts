// SPDX-License-Identifier: EPL-2.0

/**
 * C `fmin` / `fmax` as the native oracle computes them.
 *
 * C leaves two things to the implementation that `Math.min` / `Math.max` and
 * a plain `a < b ? a : b` each get half right:
 *
 *  - a NaN operand yields the OTHER operand (`Math.min`/`Math.max` yield NaN);
 *  - zeros of opposite sign: the oracle build (clang, macOS arm64) compiles
 *    both calls to `fminnm` / `fmaxnm`, which order -0 below +0 whichever
 *    operand comes first, as `Math.min` / `Math.max` do (a comparison returns
 *    whichever operand its `else` names).
 *
 * Code review: so fmin/fmax hide an upstream NaN, exactly as C does; this is
 * intentional. Revisit if a site needs the NaN to show.
 *
 * @see lib/common/routespl.c:checkpath (707-724)
 * @see lib/common/routespl.c:limitBoxes (228-229)
 */

/** C `fmax` on the oracle: NaN yields the other operand; +0 is above -0. */
export function fmax(a: number, b: number): number {
  if (Number.isNaN(a)) return b;
  if (Number.isNaN(b)) return a;
  return Math.max(a, b);
}

/** C `fmin` on the oracle: NaN yields the other operand; -0 is below +0. */
export function fmin(a: number, b: number): number {
  if (Number.isNaN(a)) return b;
  if (Number.isNaN(b)) return a;
  return Math.min(a, b);
}

// SPDX-License-Identifier: EPL-2.0
//
// The one definition of "equal number" for the json, xdot and svg comparators.
// #144 wrote these helpers for compare-json; #201 moved them here so that
// compare-xdot and compare.ts (svg) use the same rule: a bare
// `Math.abs(a - b) > tolerance` is false for a NaN delta, so NaN against any
// value passed, and a token reader that skips `inf`/`nan` reads a string of
// non-finite values as an empty list.
//
// Node-only dev/test infra — never imported by src/index.ts.

/**
 * A decimal literal, or C's `%f` spelling of a non-finite double (`inf`,
 * `-inf`, `nan`; glibc also prints `-nan`). The non-finite word is guarded by
 * lowercase letters and not by `\b`: native svg writes path data with the
 * command letter right before the number (`Mnan,infCinf,...`), and `\b` finds
 * no boundary between `M` and `n`. The guard still rejects words such as
 * `infinity` or `banana`.
 * @see plugin/core/gvrender_core_svg.c:svg_bzptarray
 * @see lib/gvc/gvdevice.c:gvprintdouble
 */
const NUMBER_TOKEN =
  /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|(?<![a-z])[-+]?(?:inf|nan)(?![a-z])/g;

/**
 * |a - b| for the tolerance test, with non-finite values compared exactly: 0
 * when both are NaN or the same infinity, Infinity when only one is
 * non-finite or the infinities differ in sign. A bare `Math.abs(a - b)` is
 * NaN there, and `NaN > tolerance` is false.
 */
export function numDelta(a: number, b: number): number {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b))) return 0;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  return Math.abs(a - b);
}

/** The value of one extractNumbers token: a decimal, or a signed `inf` / `nan`. */
export function tokenValue(tok: string): number {
  const word = tok.replace(/^[-+]/, '');
  if (word === 'nan') return NaN;
  if (word === 'inf') return tok.startsWith('-') ? -Infinity : Infinity;
  return parseFloat(tok);
}

/** Every number token in `s`, in order, with `inf` / `nan` read as values. */
export function extractNumbers(s: string): number[] {
  const nums: number[] = [];
  for (const m of s.matchAll(NUMBER_TOKEN)) nums.push(tokenValue(m[0]));
  return nums;
}

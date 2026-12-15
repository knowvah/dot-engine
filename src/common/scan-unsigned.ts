// SPDX-License-Identifier: EPL-2.0
/**
 * C's `sscanf(s, "%u", &v)` as macOS libc reads it: leading white space, then a
 * field of an optional sign and decimal digits that libc converts with
 * `strtoumax` and stores as an `unsigned int`. So a `-` negates modulo 2^64, a
 * magnitude past 2^64 - 1 saturates to it, and the low 32 bits are kept:
 * `"-1"` is 4294967295 and `"4294967296"` is 0.
 */

import { isDecDigit, isSpace } from '../xdot/strtod.js';

/**
 * The longest numeric field Darwin's `vfscanf` reads: its `buf` is 513 bytes
 * and the width defaults to `sizeof(buf) - 1`. The sign and leading zeros
 * count; leading white space does not. glibc has no such limit and reads the
 * whole field, so the two differ on a longer one; the oracle is the macOS
 * build, so the port follows macOS.
 */
const DARWIN_SCANF_FIELD_MAX = 512;

/** UINTMAX_MAX on an LP64 target: strtoumax's saturation value. */
const UINTMAX_MAX = (1n << 64n) - 1n;

/** The `unsigned int` a saturated strtoumax stores: UINTMAX_MAX's low 32 bits. */
const UINT_OF_UINTMAX_MAX = Number(BigInt.asUintN(32, UINTMAX_MAX));

/** Decimal digits in UINTMAX_MAX: a longer run (leading zeros aside) is past it. */
const UINTMAX_MAX_DIGITS = 20;

/**
 * strtoumax's value for the digit run s[start, end), and a sign, cut to the
 * low 32 bits. The digit-count test is a fast path: a run of more than 20
 * significant digits saturates without building a bigint. The field limit
 * already bounds the run at 512 characters, so the `mag` test alone would
 * give the same value.
 */
function strtoumaxToUint(s: string, start: number, end: number, negative: boolean): number {
  let i = start;
  while (i < end && s[i] === '0') i++;
  if (end - i > UINTMAX_MAX_DIGITS) return UINT_OF_UINTMAX_MAX;
  // An all-zero run leaves the slice empty, and BigInt('') is 0n.
  const mag = BigInt(s.slice(i, end));
  if (mag > UINTMAX_MAX) return UINT_OF_UINTMAX_MAX;
  const wrapped = negative ? BigInt.asUintN(64, -mag) : mag;
  return Number(BigInt.asUintN(32, wrapped));
}

/**
 * `sscanf(s, "%u", &v) > 0 ? v : null`: null where sscanf returns EOF (only
 * white space) or 0 (no digit after the optional sign).
 * @see lib/pack/pack.c:putGraphs
 */
export function scanfUnsigned(s: string): number | null {
  let pos = 0;
  while (pos < s.length && isSpace(s[pos])) pos++;
  if (pos === s.length) return null;
  const limit = Math.min(s.length, pos + DARWIN_SCANF_FIELD_MAX);
  const negative = s[pos] === '-';
  if (negative || s[pos] === '+') pos++;
  const start = pos;
  while (pos < limit && isDecDigit(s[pos])) pos++;
  if (pos === start) return null;
  return strtoumaxToUint(s, start, pos, negative);
}

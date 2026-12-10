// SPDX-License-Identifier: EPL-2.0
/**
 * The json writers' serialization step. C prints every draw-op number with
 * `%.03f`, and on the oracle platform (macOS libc) that prints a non-finite
 * double as the bare token `inf`, `-inf` or `nan` (a negative NaN prints
 * `nan` too). `JSON.stringify` would print `null`, so the tree is serialized
 * with those tokens instead. A document that holds one is not valid JSON,
 * exactly as native's is not. A tree with no non-finite number and no '/'
 * serializes byte for byte as `JSON.stringify(tree, null, 2)`.
 * @see plugin/core/gvrender_core_json.c:write_polyline (%.03f)
 */

// Code review: control bytes 0x01-0x1f (other than \b \f \n \r \t) are
// written as \u00XX by JSON.stringify, whereas C stoj writes them raw. Revisit
// if DOT input with control characters is compared byte-for-byte against
// native json.

import { ESCAPE_BASE, escapesAsLatin1 } from '../common/byte-string.js';

interface Serialized { text: string; sawNonFinite: boolean; markRun: number }

const JSON_INDENT = 2;
/** Every '/' in the serialized text. */
const SLASH = /\//g;

const INF_TOKEN = 'inf';
const NEG_INF_TOKEN = '-inf';
const NAN_TOKEN = 'nan';

/**
 * Brackets a token while it travels through JSON.stringify as a string. A C
 * string cannot hold NUL, but a port string can (a NUL byte in DOT input, or
 * the programmatic API), so a value or key that holds MARK makes the bracket a
 * longer run of MARK than any it holds (`stringifyJsonTree`).
 */
const MARK = '\u0000';

/** A whole string value that is one token bracketed by `mark`. No C
 * counterpart: C prints the token directly (the port's sentinel). */
function quotedToken(mark: string): RegExp {
  const escaped = JSON.stringify(mark).slice(1, -1).replace(/\\/g, '\\\\');
  return new RegExp(`"${escaped}(${INF_TOKEN}|${NEG_INF_TOKEN}|${NAN_TOKEN})${escaped}"`, 'g');
}

/** The longest run of MARK in `s` (0 when it holds none). No C counterpart:
 * it keeps the port's sentinel from colliding with a NUL in the data. */
function longestMarkRun(s: string): number {
  if (!s.includes(MARK)) return 0;
  let best = 0;
  let run = 0;
  for (const c of s) {
    run = c === MARK ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** What C's `%.03f` prints for a non-finite double. */
function nonFiniteToken(v: number): string {
  if (Number.isNaN(v)) return NAN_TOKEN;
  return v > 0 ? INF_TOKEN : NEG_INF_TOKEN;
}

/**
 * `\udcXX` as `JSON.stringify` writes an unpaired low surrogate, or any other
 * escape (matched so that an escaped backslash is never read as the start of
 * one: `\\udc80` in the output is the user's own text). `udc` and the
 * captured `[89a-f][0-9a-f]` spell `ESCAPE_BASE` + a byte from 0x80 to 0xFF,
 * the escape range of `common/byte-string.ts`, in lowercase hex.
 */
const STRING_ESCAPE = /\\(?:udc([89a-f][0-9a-f])|[^])/g;
const HEX_RADIX = 16;

/**
 * Put every escaped input byte back as its own code unit. C's `stoj` writes a
 * byte it does not escape with `gvputc`, so a byte that was not valid UTF-8
 * goes out raw; `JSON.stringify` spells the port's stand-in for it as six
 * characters. With the code unit restored, `encodeBytes` writes native's byte.
 * @see plugin/core/gvrender_core_json.c:stoj (`default: gvputc(job, c)`)
 */
function restoreEscapedBytes(text: string): string {
  if (!text.includes('\\udc')) return text;
  return text.replace(STRING_ESCAPE, (m, hex: string | undefined) =>
    hex === undefined ? m : String.fromCharCode(ESCAPE_BASE + parseInt(hex, HEX_RADIX)));
}

/**
 * `JSON.stringify(tree, null, 2)`, except that a non-finite number prints as
 * C's `%.03f` token, '/' prints as stoj's `\/`, and an escaped input byte
 * stays one code unit.
 *
 * `isLatin` is `stoj`'s `sp->isLatin` (`charset=latin1`): C passes every
 * string it writes through `latin1ToUTF8`. The port does the escaped-byte
 * part of that, to string values only: each escaped input byte in a value is
 * read as its Latin-1 character (`escapesAsLatin1`). Draw text, which C holds
 * as UTF-8 and so converts a second time, is re-encoded where it is built
 * (`json.ts:latin1Reencode`) and holds no escape by now. Not done (#340): an
 * object key (an attribute name) is never passed to the replacer, so an
 * escaped byte in one is written as its raw byte; and entities are not
 * translated.
 * @see plugin/core/gvrender_core_json.c:write_polyline (%.03f)
 * @see plugin/core/gvrender_core_json.c:stoj
 */
export function stringifyJsonTree(tree: unknown, isLatin: boolean): string {
  const first = serialize(tree, isLatin, MARK);
  const mark = first.markRun === 0 ? MARK : MARK.repeat(first.markRun + 1);
  const pass = mark === MARK || !first.sawNonFinite ? first : serialize(tree, isLatin, mark);
  const text = pass.sawNonFinite ? pass.text.replace(quotedToken(mark), '$1') : pass.text;
  // stoj writes '/' as `\/`; in JSON.stringify's output '/' occurs only in strings.
  return restoreEscapedBytes(text).replace(SLASH, '\\/');
}

/** One JSON.stringify pass, non-finite numbers bracketed by `mark`; reports
 * whether one was seen and the longest MARK run in any key or string value.
 * No C counterpart: C writes each value with stoj as it walks the graph. */
function serialize(tree: unknown, isLatin: boolean, mark: string): Serialized {
  let sawNonFinite = false;
  let markRun = 0;
  const text = JSON.stringify(tree, (key, v: unknown) => {
    markRun = Math.max(markRun, longestMarkRun(key));
    if (typeof v === 'string') {
      markRun = Math.max(markRun, longestMarkRun(v));
      return isLatin ? escapesAsLatin1(v) : v;
    }
    if (typeof v !== 'number' || Number.isFinite(v)) return v;
    sawNonFinite = true;
    return `${mark}${nonFiniteToken(v)}${mark}`;
  }, JSON_INDENT);
  return { text, sawNonFinite, markRun };
}

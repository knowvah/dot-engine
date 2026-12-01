// SPDX-License-Identifier: EPL-2.0
/**
 * The json writers' serialization step. C prints every draw-op number with
 * `%.03f`, and on the oracle platform (macOS libc) that prints a non-finite
 * double as the bare token `inf`, `-inf` or `nan` (a negative NaN prints
 * `nan` too). `JSON.stringify` would print `null`, so the tree is serialized
 * with those tokens instead. A document that holds one is not valid JSON,
 * exactly as native's is not; a tree with no non-finite number serializes
 * byte for byte as `JSON.stringify(tree, null, 2)`.
 * @see plugin/core/gvrender_core_json.c:write_polyline (%.03f)
 */

import { ESCAPE_BASE, escapesAsLatin1 } from '../common/byte-string.js';

const JSON_INDENT = 2;

const INF_TOKEN = 'inf';
const NEG_INF_TOKEN = '-inf';
const NAN_TOKEN = 'nan';

/**
 * Brackets a token while it travels through JSON.stringify as a string. A C
 * string cannot hold NUL, so no attribute value cgraph could store spells a
 * bracketed token.
 */
const MARK = '\u0000';
/** MARK as JSON.stringify escapes it. */
const ESCAPED_MARK = JSON.stringify(MARK).slice(1, -1).replace(/\\/g, '\\\\');
/** A whole string value that is one bracketed token. */
const QUOTED_TOKEN = new RegExp(
  `"${ESCAPED_MARK}(${INF_TOKEN}|${NEG_INF_TOKEN}|${NAN_TOKEN})${ESCAPED_MARK}"`, 'g',
);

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
 * C's `%.03f` token and an escaped input byte stays one code unit.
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
  let sawNonFinite = false;
  const text = JSON.stringify(tree, (_key, v: unknown) => {
    if (typeof v === 'string') return isLatin ? escapesAsLatin1(v) : v;
    if (typeof v !== 'number' || Number.isFinite(v)) return v;
    sawNonFinite = true;
    return `${MARK}${nonFiniteToken(v)}${MARK}`;
  }, JSON_INDENT);
  return restoreEscapedBytes(sawNonFinite ? text.replace(QUOTED_TOKEN, '$1') : text);
}

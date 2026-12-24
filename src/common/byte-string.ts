// SPDX-License-Identifier: EPL-2.0

/**
 * The port's stand-in for C's `char *` when the input is not valid UTF-8
 * (ADR-0005).
 *
 * Graphviz reads and writes bytes. A JS string holds UTF-16, so a byte that is
 * part of no well-formed UTF-8 sequence has no character of its own. Such a
 * byte is carried as one unpaired low surrogate, U+DC00 + byte (U+DC80 to
 * U+DCFF, the "surrogate escape" of Python's PEP 383). The mapping is
 * lossless: `encodeBytes(decodeBytes(b))` equals `b` for every `b`. Every
 * place that needs C's bytes (text width, xdot byte counts, the entity scan,
 * agstrcanon) goes through these functions, so an escape counts and is written
 * as its one raw byte. An escape also stands for a leading byte of a character
 * that C cuts in the text of a message, for string input too (decision 8).
 *
 * A well-formed string holds no unpaired surrogate, so for it `encodeBytes`
 * and `byteLength` equal `TextEncoder`. String input is made well-formed at
 * the API boundary with `toWellFormed`.
 */

/** The escape of byte `b` is `ESCAPE_BASE + b`. */
export const ESCAPE_BASE = 0xdc00;
const ESCAPE_FIRST = 0xdc80;
const ESCAPE_LAST = 0xdcff;
const HIGH_SURROGATE_FIRST = 0xd800;
const HIGH_SURROGATE_LAST = 0xdbff;
const LOW_SURROGATE_FIRST = 0xdc00;
const LOW_SURROGATE_LAST = 0xdfff;
const REPLACEMENT = '\uFFFD';
/** UTF-8 length of U+FFFD, which `TextEncoder` writes for an unpaired surrogate. */
const REPLACEMENT_BYTES = 3;

const encoder = new TextEncoder();
const strictDecoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const decoder = new TextDecoder('utf-8', { ignoreBOM: true });

const isHigh = (c: number): boolean => c >= HIGH_SURROGATE_FIRST && c <= HIGH_SURROGATE_LAST;
const isLow = (c: number): boolean => c >= LOW_SURROGATE_FIRST && c <= LOW_SURROGATE_LAST;
const isTrail = (b: number | undefined): boolean => b !== undefined && (b & 0xc0) === 0x80;

/** True when the code unit at `i` is the low half of a surrogate pair. */
// Code review: pairedLow treats any escape-range unit after a high surrogate
// as the low half of a pair. Revisit if any code slices a string between the
// halves of a pair and then appends an escape.
const pairedLow = (s: string, i: number): boolean => i > 0 && isHigh(s.charCodeAt(i - 1));

/** True when the code unit at `i` is the high half of a surrogate pair. */
const pairedHigh = (s: string, i: number): boolean => i + 1 < s.length && isLow(s.charCodeAt(i + 1));

/** True when `c`, a code unit that is not half of a pair, stands for one raw byte. */
export const isEscapeCode = (c: number): boolean => c >= ESCAPE_FIRST && c <= ESCAPE_LAST;

/** True when the code unit at `i` stands for one raw byte. */
function isEscapeAt(s: string, i: number): boolean {
  return isEscapeCode(s.charCodeAt(i)) && !pairedLow(s, i);
}

/** Index of the first escape at or after `from`, or -1. */
function nextEscape(s: string, from: number): number {
  for (let i = from; i < s.length; i++) {
    if (isEscapeAt(s, i)) return i;
  }
  return -1;
}

/** The number of bytes a UTF-8 lead byte announces; 0 for a byte that leads nothing. */
function announcedLength(lead: number): number {
  if (lead < 0xc2 || lead > 0xf4) return 0;
  if (lead < 0xe0) return 2;
  return lead < 0xf0 ? 3 : 4;
}

/** Lowest second byte after `lead`: E0 and F0 exclude overlong forms. */
function secondMin(lead: number): number {
  if (lead === 0xe0) return 0xa0;
  return lead === 0xf0 ? 0x90 : 0x80;
}

/** Highest second byte after `lead`: ED excludes surrogates, F4 values above U+10FFFF. */
function secondMax(lead: number): number {
  if (lead === 0xed) return 0x9f;
  return lead === 0xf4 ? 0x8f : 0xbf;
}

/**
 * Length of the well-formed UTF-8 sequence (WHATWG Encoding rules) that starts
 * at `i`, or 0 when the byte there starts none. Only called for bytes ≥ 0x80.
 */
function wellFormedLength(b: Uint8Array, i: number): number {
  const lead = b[i]!;
  const need = announcedLength(lead);
  if (need === 0 || i + need > b.length) return 0;
  const second = b[i + 1]!;
  if (second < secondMin(lead) || second > secondMax(lead)) return 0;
  for (let k = 2; k < need; k++) {
    if (!isTrail(b[i + k])) return 0;
  }
  return need;
}

/** `decodeBytes` for a buffer the strict decoder rejected. */
function decodeWithEscapes(b: Uint8Array): string {
  let out = '';
  let start = 0; // start of the pending well-formed run
  let i = 0;
  while (i < b.length) {
    const len = b[i]! < 0x80 ? 1 : wellFormedLength(b, i);
    if (len > 0) {
      i += len;
      continue;
    }
    if (i > start) out += decoder.decode(b.subarray(start, i));
    out += String.fromCharCode(ESCAPE_BASE + b[i]!);
    i++;
    start = i;
  }
  return start < b.length ? out + decoder.decode(b.subarray(start)) : out;
}

/**
 * Decode input bytes as UTF-8 without losing any: a well-formed sequence
 * becomes its character, and every other byte becomes one escape (U+DC00 +
 * byte). For a well-formed buffer this is strict UTF-8 decoding. A byte-order
 * mark is kept as U+FEFF, since C's scanner sees its three bytes.
 */
export function decodeBytes(b: Uint8Array): string {
  try {
    return strictDecoder.decode(b);
  } catch (err: unknown) {
    // A fatal decoder throws TypeError for bytes that are not well-formed
    // UTF-8, and only that sends the buffer to the escape path. Anything else
    // (a string too long to build, say) is the caller's to see.
    if (!(err instanceof TypeError)) throw err;
    return decodeWithEscapes(b);
  }
}

/**
 * The bytes C holds for `s`: an escape (unpaired U+DC80 to U+DCFF) is its one
 * raw byte, and everything else is what `TextEncoder` writes, including
 * `EF BF BD` for any other unpaired surrogate.
 */
export function encodeBytes(s: string): Uint8Array {
  let i = nextEscape(s, 0);
  if (i < 0) return encoder.encode(s);
  const out = new Uint8Array(byteLength(s));
  let pos = 0;
  let start = 0;
  while (i >= 0) {
    pos += encoder.encodeInto(s.slice(start, i), out.subarray(pos)).written;
    out[pos++] = s.charCodeAt(i) - ESCAPE_BASE;
    start = i + 1;
    i = nextEscape(s, start);
  }
  encoder.encodeInto(s.slice(start), out.subarray(pos));
  return out;
}

/** Bytes `encodeBytes` writes for the surrogate code unit at `i`, and the units it spans. */
function surrogateBytes(s: string, i: number): { bytes: number; units: number } {
  const c = s.charCodeAt(i);
  if (isHigh(c)) return pairedHigh(s, i) ? { bytes: 4, units: 2 } : { bytes: REPLACEMENT_BYTES, units: 1 };
  return { bytes: isEscapeCode(c) ? 1 : REPLACEMENT_BYTES, units: 1 };
}

/** `encodeBytes(s).length`, C's `strlen`, without allocating. */
export function byteLength(s: string): number {
  let n = 0;
  let i = 0;
  while (i < s.length) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (!isHigh(c) && !isLow(c)) n += 3;
    else {
      const sur = surrogateBytes(s, i);
      n += sur.bytes;
      i += sur.units - 1;
    }
    i++;
  }
  return n;
}

/** True when the code unit at `i` is a surrogate with no partner. */
function isLoneSurrogateAt(s: string, i: number): boolean {
  const c = s.charCodeAt(i);
  if (isHigh(c)) return !pairedHigh(s, i);
  return isLow(c) && !pairedLow(s, i);
}

/** Index of the first unpaired surrogate at or after `from`, or -1. */
function nextLoneSurrogate(s: string, from: number): number {
  for (let i = from; i < s.length; i++) {
    if (isLoneSurrogateAt(s, i)) return i;
  }
  return -1;
}

/**
 * `s` with every unpaired surrogate replaced by U+FFFD, which is what
 * `TextEncoder` writes for one. String input passes through this at the API
 * boundary, so the input never holds an escape and its bytes are what they
 * were before byte input existed. Two messages cut from it can hold one
 * (ADR-0005, decision 8). (ES2024's `String.prototype.toWellFormed`.)
 * A string with no unpaired surrogate comes back as the same string: one
 * holding only pairs is scanned but never copied.
 */
export function toWellFormed(s: string): string {
  if (!/[\uD800-\uDFFF]/.test(s)) return s;
  let i = nextLoneSurrogate(s, 0);
  if (i < 0) return s;
  let out = '';
  let start = 0;
  while (i >= 0) {
    out += s.slice(start, i) + REPLACEMENT;
    start = i + 1;
    i = nextLoneSurrogate(s, start);
  }
  return out + s.slice(start);
}

/**
 * `s` with every escaped input byte read as the Latin-1 character it is:
 * U+DC00 + byte becomes U+0000 + byte. This is what C's Latin-1 conversion
 * makes of a byte ≥ 0x80 (two UTF-8 bytes, the character with that value).
 * @see lib/common/utils.c:latin1ToUTF8
 */
export function escapesAsLatin1(s: string): string {
  let i = nextEscape(s, 0);
  if (i < 0) return s;
  let out = '';
  let start = 0;
  while (i >= 0) {
    out += s.slice(start, i) + String.fromCharCode(s.charCodeAt(i) - ESCAPE_BASE);
    start = i + 1;
    i = nextEscape(s, start);
  }
  return out + s.slice(start);
}

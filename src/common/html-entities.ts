// SPDX-License-Identifier: EPL-2.0
/**
 * Entity and charset conversion of label text: C's htmlEntity,
 * htmlEntityUTF8 and latin1ToUTF8. The entity table itself (entities.h) is in
 * `html-entities-table.ts` and re-exported here.
 * @see lib/common/utils.c:htmlEntityUTF8
 * @see lib/common/utils.c:latin1ToUTF8
 */
import type { Graph } from '../model/graph.js';
import { agNameOf } from '../model/cgraph-ops.js';
import { agwarningf } from './agerr.js';
import { registerRenderState } from './render-state.js';
import { decodeBytes, encodeBytes, escapesAsLatin1, toWellFormed } from './byte-string.js';
import { HTML_ENTITIES } from './html-entities-table.js';

export { HTML_ENTITIES };

/**
 * Longest name htmlEntity looks up: its scan for the `;` stops after this
 * many characters.
 * @see lib/common/entities.h:ENTITY_NAME_LENGTH_MAX
 */
const ENTITY_NAME_LENGTH_MAX = 8;

/** htmlEntity's result: the value (0 for none) and where scanning resumes. */
interface EntityScan {
  value: number;
  next: number;
}

/**
 * The `#` branch of htmlEntity, `at` on the `#`. It reads up to six decimal
 * or five hex digits (`x` or `X`); the `;` must come within the first eight
 * characters, else nothing is consumed. A `;` right after the digits, even
 * none, is consumed with value `n`, so `&#;` keeps its `&` and loses `#;`.
 * @see lib/common/utils.c:htmlEntity
 */
function numericEntity(s: string, at: number): EntityScan {
  const hex = s[at + 1] === 'x' || s[at + 1] === 'X';
  const digit = hex ? /^[0-9A-Fa-f]$/ : /^[0-9]$/;
  let n = 0;
  let i = hex ? 2 : 1;
  for (; i < 8; i++) {
    const c = s[at + i] ?? '';
    if (!digit.test(c)) break;
    n = n * (hex ? 16 : 10) + parseInt(c, 16);
  }
  if (i < 8 && s[at + i] === ';') return { value: n, next: at + i + 1 };
  return { value: 0, next: at };
}

/**
 * The name branch of htmlEntity, `at` on the first name character: a `;`
 * within ENTITY_NAME_LENGTH_MAX characters ends a name looked up in
 * entities.h (case-sensitive; no `apos`).
 * @see lib/common/utils.c:htmlEntity
 */
function namedEntity(s: string, at: number): EntityScan {
  for (let i = 0; i < ENTITY_NAME_LENGTH_MAX; i++) {
    const c = s[at + i];
    if (c === undefined || c === '\0') break;
    if (c === ';') {
      const key = s.slice(at, at + i);
      if (Object.hasOwn(HTML_ENTITIES, key)) return { value: HTML_ENTITIES[key]!, next: at + i + 1 };
      break;
    }
  }
  return { value: 0, next: at };
}

/**
 * Check for an HTML entity at `at`, the character after an `&`.
 * @see lib/common/utils.c:htmlEntity
 */
function htmlEntity(s: string, at: number): EntityScan {
  return s[at] === '#' ? numericEntity(s, at) : namedEntity(s, at);
}

/**
 * The character the port writes for an entity value. C appends a value's
 * bytes itself: below 0x7F one byte, below 0x7FF two, else three, truncated
 * to `char`. For every value whose bytes are valid UTF-8 that is the
 * character itself. 0x7F, 0x7FF, surrogates and values above 0xFFFF come out
 * of C as invalid UTF-8; the port keeps the character there (documented
 * divergence, ADR-0005 residual cases). A surrogate value is U+FFFD, the bytes
 * `TextEncoder` always wrote for it, and never an escaped input byte.
 * @see lib/common/utils.c:htmlEntityUTF8 (entity needs 1, 2 or 3 bytes)
 */
function entityChar(value: number): string {
  return toWellFormed(String.fromCodePoint(value));
}

/**
 * Entity substitution over a string: every `&` that starts an entity with a
 * value becomes the value's character; any other `&` stays, and scanning
 * resumes where htmlEntity left it. This is all either C conversion does to a
 * string that holds no escaped input byte, so it also serves a label made
 * with no owning object (port only), which has no graph to warn about.
 * @see lib/common/utils.c:htmlEntity
 */
export function substituteEntities(s: string): string {
  let amp = s.indexOf('&');
  if (amp < 0) return s;
  let out = '';
  let from = 0;
  for (; amp >= 0; amp = s.indexOf('&', from)) {
    const e = htmlEntity(s, amp + 1);
    out += s.slice(from, amp) + (e.value ? entityChar(e.value) : '&');
    from = e.next;
  }
  return out + s.slice(from);
}

/**
 * C's `static graph_t *lastg` and `static atomic_flag warned` of
 * htmlEntityUTF8: one flag serves both Latin-1 fallback warnings, and it is
 * cleared when the graph changes. Reset per render (one render = one process).
 *
 * `lastg` is compared by identity, as C compares the pointer. It is a strong
 * reference where C's is a bare address: the last root graph converted stays
 * reachable from here until the next render's reset clears it.
 * @see lib/common/utils.c:htmlEntityUTF8
 */
const utf8Warn: { lastg: Graph | null; warned: boolean } = { lastg: null, warned: false };

registerRenderState(() => {
  utf8Warn.lastg = null;
  utf8Warn.warned = false;
});

/** `!atomic_flag_test_and_set(&warned)`: true the first time, per graph. */
function firstWarning(): boolean {
  if (utf8Warn.warned) return false;
  utf8Warn.warned = true;
  return true;
}

const LATIN1_HINT = 'treated as Latin-1. Perhaps "-Gcharset=latin1" is needed?';

/**
 * Convert one Latin-1 byte to UTF-8: append all but the last byte to `out`
 * and return the last. Both callers pass a byte ≥ 0x80, for which
 * latin1ToUTF8 writes two bytes.
 * @see lib/common/utils.c:cvtAndAppend
 */
function cvtAndAppend(c: number, out: number[]): number {
  out.push((c >> 6) | 0xc0);
  return (c & 0x3f) | 0x80;
}

/** True when the byte at `i` is a UTF-8 continuation byte; false at the end (C's `\0`). */
function isContinuation(b: Uint8Array, i: number): boolean {
  return i < b.length && (b[i]! & 0xc0) === 0x80;
}

/**
 * The number of continuation bytes a byte announces: 0 below 0xC0 (ASCII and
 * naked trail bytes 0x80 to 0xBF, "valid characters representing themselves"),
 * 1, 2 or 3 for a lead byte, and -1 from 0xF8 up.
 * @see lib/common/utils.c:htmlEntityUTF8
 */
function continuationCount(c: number): number {
  if (c < 0xc0) return 0;
  if (c < 0xe0) return 1;
  if (c < 0xf0) return 2;
  return c < 0xf8 ? 3 : -1;
}

/** htmlEntity over bytes: the scan state `htmlEntityUTF8`'s loop shares. */
interface ByteScan {
  /** The input bytes. */
  b: Uint8Array;
  /** The same bytes as one code unit each, for the string-based htmlEntity. */
  text: string;
  /** Index of the next unread byte (C's `s`). */
  i: number;
  out: number[];
  g: Graph;
}

/** One code unit per byte (a "binary string"), built in chunks. */
function binaryString(b: Uint8Array): string {
  const CHUNK = 0x2000;
  let out = '';
  for (let i = 0; i < b.length; i += CHUNK) {
    out += String.fromCharCode(...b.subarray(i, i + CHUNK));
  }
  return out;
}

/**
 * The `&` branch: an entity with a value is appended as its character's
 * bytes and scanning resumes after its `;`; otherwise the `&` itself is
 * appended and scanning resumes where htmlEntity left it.
 * @see lib/common/utils.c:htmlEntityUTF8 (`uc == 0 && c == '&'`)
 */
function appendEntity(st: ByteScan): void {
  const e = htmlEntity(st.text, st.i);
  st.i = e.next;
  if (e.value) st.out.push(...encodeBytes(entityChar(e.value)));
  else st.out.push(AMPERSAND);
}

/**
 * "copy n byte UTF8 characters": append the lead `c` and its `uc`
 * continuation bytes. At the first byte that is not a continuation, warn once
 * per graph and convert the byte held (the lead, or the last continuation
 * read) as Latin-1.
 * @see lib/common/utils.c:htmlEntityUTF8
 */
function appendSequence(st: ByteScan, lead: number, uc: number): void {
  let c = lead;
  for (let ui = 0; ui < uc; ++ui) {
    if (isContinuation(st.b, st.i)) {
      st.out.push(c);
      c = st.b[st.i++]!;
    } else {
      if (firstWarning()) {
        agwarningf(`Invalid ${uc + 1}-byte UTF8 found in input of graph ${agNameOf(st.g)} - ${LATIN1_HINT}`);
      }
      c = cvtAndAppend(c, st.out);
      break;
    }
  }
  st.out.push(c);
}

/**
 * A byte from 0xF8 up: warn once per graph and convert it as Latin-1. Its
 * `uc` is -1, so nothing is copied after it.
 * @see lib/common/utils.c:htmlEntityUTF8
 */
function appendUnsupported(st: ByteScan, c: number): void {
  if (firstWarning()) {
    agwarningf(`UTF8 codes > 4 bytes are not currently supported (graph ${agNameOf(st.g)}) - ${LATIN1_HINT}`);
  }
  st.out.push(cvtAndAppend(c, st.out));
}

const AMPERSAND = 0x26;

/**
 * True when the byte scan can change nothing: no `&` and no escaped input byte.
 * The class is the escape range of `byte-string.ts` (`ESCAPE_FIRST` to
 * `ESCAPE_LAST`), tested per code unit: the low half of a surrogate pair that
 * falls in it (U+10080, say) fails the test too, and that string takes the
 * byte scan, which returns it unchanged. Slower for such a string, never wrong.
 */
const NOTHING_TO_SCAN = /^[^&\uDC80-\uDCFF]*$/;

/**
 * Substitute entities like `&#123;` and `&amp;` with their UTF-8, and check
 * for invalid UTF-8: C's make_label UTF-8 branch. C walks bytes, so the port
 * encodes the string (an escaped input byte, ADR-0005, is its one raw byte),
 * runs C's loop, and decodes the result.
 *
 * Below 0xC0 a byte is copied as itself: ASCII, and a naked trail byte 0x80
 * to 0xBF. A lead byte copies its continuation bytes; when one is missing,
 * the byte held is converted as Latin-1 and `Invalid %d-byte UTF8 found in
 * input of graph %s` is printed. A byte from 0xF8 up is converted with `UTF8
 * codes > 4 bytes are not currently supported`. One flag serves both
 * warnings: at most one per graph. `&` starts an entity only where a
 * character starts.
 *
 * A well-formed string never warns and comes back with only its entities
 * replaced. Entity values: see {@link entityChar}. The loop does not stop at
 * U+0000 as C's `while ((c = *s++))` would: a C string cannot hold one.
 * @see lib/common/utils.c:htmlEntityUTF8
 * @see lib/common/labels.c:make_label (CHAR_LATIN1 vs default)
 */
export function htmlEntityUTF8(s: string, g: Graph): string {
  if (utf8Warn.lastg !== g) {
    utf8Warn.lastg = g;
    utf8Warn.warned = false;
  }
  if (NOTHING_TO_SCAN.test(s)) return s;
  const b = encodeBytes(s);
  const st: ByteScan = { b, text: binaryString(b), i: 0, out: [], g };
  while (st.i < b.length) {
    const c = b[st.i++]!;
    const uc = continuationCount(c);
    if (uc < 0) appendUnsupported(st, c);
    else if (uc === 0 && c === AMPERSAND) appendEntity(st);
    else appendSequence(st, c, uc);
  }
  return decodeBytes(Uint8Array.from(st.out));
}

/**
 * Convert a string from Latin-1 to UTF-8, and translate entities: C's
 * make_label `charset=latin1` branch. C turns each input byte into the
 * character with that value. In the port a character is already a character,
 * so only an escaped input byte (ADR-0005) is converted: U+DCxx becomes
 * U+00xx. For string input this is entity substitution alone.
 *
 * Not C: a well-formed multi-byte sequence in a `charset=latin1` byte input
 * stays its character, where C converts it byte by byte (ADR-0005 residual
 * cases). Entity values: see {@link entityChar}. C's one-byte test is
 * `v < 0x7F`, so it also writes a raw DEL (0x7F) as `C1 BF`, which is not
 * valid UTF-8; the port keeps U+007F, as it does for `&#127;` (same residual
 * case, #339).
 * @see lib/common/utils.c:latin1ToUTF8
 */
export function latin1ToUTF8(s: string): string {
  return substituteEntities(escapesAsLatin1(s));
}

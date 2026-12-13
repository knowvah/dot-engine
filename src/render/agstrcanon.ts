// SPDX-License-Identifier: EPL-2.0
//
// agstrcanon: the DOT-canonical string form for plain-format names, labels
// and ports. Split out of map.ts (issue #319) to keep that file under the
// line cap. Importers (map.ts and the dot writer) import it from here.
// @see lib/cgraph/write.c:agstrcanon_, agstrcanon, agcanonhtmlstr

import { maxOutputline } from './dot/agwrite-linelength.js';
import { decodeBytes, encodeBytes } from '../common/byte-string.js';
import { htmlValueContent, isHtmlValue } from '../common/html-string.js';

/** must agree with scan.l @see lib/cgraph/write.c:agstrcanon_ (tokenlist) */
const CANON_KEYWORDS = ['node', 'edge', 'strict', 'graph', 'digraph', 'subgraph'];

/** C's `gv_isdigit` on one byte. @see lib/cgraph/write.c:is_id_char */
function isDigitByte(b: number): boolean { return b >= 0x30 && b <= 0x39; }

/** C's `gv_isalnum` on one byte. @see lib/cgraph/write.c:is_id_char */
function isAlnumByte(b: number): boolean {
  return isDigitByte(b) || (b >= 0x41 && b <= 0x5a) || (b >= 0x61 && b <= 0x7a);
}

/** alphanumeric, '.', '-', or non-ascii byte. @see lib/cgraph/write.c:is_id_char */
function isIdCharByte(b: number): boolean {
  return isAlnumByte(b) || b === 0x2e || b === 0x2d || b >= 0x80;
}

/** Recognized escString escape starting at bytes[i]. @see lib/cgraph/write.c:is_escape */
function isEscapeAt(bytes: Uint8Array, i: number): boolean {
  if (bytes[i] !== 0x5c) return false;
  const c = bytes[i + 1];
  return c !== undefined && 'EGHLNTlnr\\"'.includes(String.fromCharCode(c));
}

/**
 * Canonicalize an attribute value for printing — cgraph's `agstrcanon`, which
 * DISPATCHES on the html flag before falling back to the plain-string scan.
 *
 * An HTML-like value (`label=<<table…>>`) is emitted angle-bracket delimited
 * and VERBATIM: no quoting, and no escaping of the `"` inside its markup.
 * Routing it through `agstrcanonText` instead produces a quoted string with
 * every attribute quote backslash-escaped, and leaks the port's marker byte.
 *
 * @see lib/cgraph/write.c:agstrcanon, agcanonhtmlstr, write_canonstr_
 */
export function agstrcanon(arg: string): string {
  if (isHtmlValue(arg)) return '<' + htmlValueContent(arg) + '>';
  return agstrcanonText(arg);
}

/** The needs-quotes / numeral / escape state scan of `agstrcanon_`, over UTF-8
 * BYTES (C iterates bytes: cnt counts bytes for line breaking, and non-ascii
 * bytes are id chars). Returns the quoted buffer or the untouched input.
 * NOTE: this is `agstrcanon_`, the non-html half — call `agstrcanon` unless you
 * know the value cannot be html. @see lib/cgraph/write.c:agstrcanon_, write_canonstr_ (`chk` false) */
export function agstrcanonText(arg: string): string {
  if (arg.length === 0) return '""';
  const bytes = encodeBytes(arg);
  const out: number[] = [0x22];
  let needsQuotes = false;
  let partOfEscape = false;
  let backslashPending = false;
  let cnt = 0;
  let dotcnt = 0;
  let maybeNum = isDigitByte(bytes[0]!) || bytes[0] === 0x2e || bytes[0] === 0x2d;
  for (let i = 0; i < bytes.length; i++) {
    const uc = bytes[i]!;
    if (uc === 0x22 && !partOfEscape) { // '"' not already part of an escape
      out.push(0x5c);
      needsQuotes = true;
    } else if (!partOfEscape && isEscapeAt(bytes, i)) {
      needsQuotes = true;
      partOfEscape = true;
    } else if (maybeNum) {
      if (uc === 0x2d) { // '-' legal only as the first char of a numeral
        if (cnt) { maybeNum = false; needsQuotes = true; }
      } else if (uc === 0x2e) { // one '.' allowed
        if (dotcnt++) { maybeNum = false; needsQuotes = true; }
      } else if (!isDigitByte(uc)) {
        maybeNum = false;
        needsQuotes = true;
      }
      partOfEscape = false;
    } else if (!(isAlnumByte(uc) || uc === 0x5f || uc >= 0x80)) {
      needsQuotes = true;
      partOfEscape = false;
    } else {
      partOfEscape = false;
    }
    out.push(uc);
    cnt++;
    const next = bytes[i + 1];
    // Long-string line breaking: only after a non-id, non-backslash output
    // char where the next input char is an id char. @see lib/cgraph/write.c:agstrcanon_
    if (next !== undefined && maxOutputline()) {
      const last = out[out.length - 1]!;
      const canBreak = !(isIdCharByte(last) || last === 0x5c) && isIdCharByte(next);
      if (backslashPending && canBreak) {
        out.push(0x5c, 0x0a);
        needsQuotes = true;
        backslashPending = false;
        cnt = 0;
      } else if (cnt >= maxOutputline()) {
        if (canBreak) {
          out.push(0x5c, 0x0a);
          needsQuotes = true;
          cnt = 0;
        } else {
          backslashPending = true;
        }
      }
    }
  }
  out.push(0x22);
  const first = bytes[0]!;
  if (needsQuotes || (cnt === 1 && (first === 0x2e || first === 0x2d))) {
    return decodeBytes(new Uint8Array(out));
  }
  // Quotes protect DOT keywords (e.g. a node named "node"). @see lib/cgraph/write.c:agstrcanon_
  const lower = arg.toLowerCase();
  for (const tok of CANON_KEYWORDS) {
    if (tok === lower) return decodeBytes(new Uint8Array(out));
  }
  return arg;
}

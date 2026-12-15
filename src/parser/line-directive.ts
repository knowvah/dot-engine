// SPDX-License-Identifier: EPL-2.0

/**
 * scan.l's `#line` handling: what one directive does to `line_num` and to the
 * input file name, and where the scanner stands at an offset of the text. Both
 * re-lexers read it: chkNum's warning (number-scan.ts) names the line and the
 * file, aagerror's line (scan-token.ts) the line and its `<file>: ` prefix.
 *
 * @see lib/cgraph/scan.l:122 (`^"#".*`), ppDirective, storeFileName
 */

/** What one `#` line at the start of a line sets. */
export interface LineDirective {
  /** The new `line_num`: N - 1, the line's own '\n' then counts it up to N. */
  readonly line: number;
  /** The file name `storeFileName` keeps, when the directive names one. */
  readonly file?: string;
}

/** A directive the scanner met: `at` is the offset of its `#`. */
export interface PlacedDirective extends LineDirective {
  readonly at: number;
}

/** Where the scanner stands: `yyextra->line_num` and `yyextra->InputFile`. */
export interface ScanPosition {
  readonly line: number;
  /** null until a directive names a file (agmemread's InputFile is NULL). */
  readonly file: string | null;
}

/** C's isspace in the C locale, which sscanf's `%d` and ` ` skip. */
const isCSpace = (c: string | undefined): boolean =>
  c === ' ' || c === '\t' || c === '\n' || c === '\v' || c === '\f' || c === '\r';

const INT64_MAX = (BigInt(1) << BigInt(63)) - BigInt(1);
const INT64_MIN = -(BigInt(1) << BigInt(63));
const C_INT_BITS = 32;

/**
 * The int `%d` stores for a signed digit run: libc's conversion saturates to
 * intmax_t (strtoimax) and the store keeps the low 32 bits, so `99999999999`
 * reads as 1215752191, `4294967297` as 1, `2147483648` as -2147483648, and any
 * run past intmax_t as -1 or 0 (carried 16.1.3, issue #404 review).
 */
function cIntOf(run: string): number {
  let v = BigInt(run);
  if (v > INT64_MAX) v = INT64_MAX;
  else if (v < INT64_MIN) v = INT64_MIN;
  return Number(BigInt.asIntN(C_INT_BITS, v));
}

/** sscanf `%d`: whitespace, a sign, digits; the int and the next index, or null. */
function scanInt(s: string, from: number): { value: number; next: number } | null {
  let i = from;
  while (isCSpace(s[i])) i++;
  const start = i;
  if (s[i] === '+' || s[i] === '-') i++;
  const digits = i;
  while (s[i] !== undefined && s[i]! >= '0' && s[i]! <= '9') i++;
  if (i === digits) return null;
  return { value: cIntOf(s.slice(start, i)), next: i };
}

/**
 * ppDirective on one `#.*` match at the start of a line (`text` holds the `#`
 * and no '\n'). `sscanf(s, "%d %1[\"]%n", ...)`: no number, nothing; a number
 * N <= 0 is ignored, file and all; else `line_num = N - 1`, and a quote after
 * it opens a file name that a second quote closes. An empty name or one with no
 * closing quote is not stored. undefined when nothing changes.
 * @see lib/cgraph/scan.l:ppDirective, storeFileName
 */
export function ppDirective(text: string): LineDirective | undefined {
  let s = text.slice(1);
  if (s.startsWith('line')) s = s.slice('line'.length);
  const n = scanInt(s, 0);
  if (n === null || n.value <= 0) return undefined;
  const line = n.value - 1;
  let p = n.next;
  while (isCSpace(s[p])) p++;
  if (s[p] !== '"') return { line };
  const e = s.indexOf('"', p + 1);
  return e === -1 || e === p + 1 ? { line } : { line, file: s.slice(p + 1, e) };
}

const NEWLINE = 0x0a;

/** Number of '\n' in s[from, to). */
export function countNewlines(s: string, from: number, to: number): number {
  let n = 0;
  for (let i = from; i < to; i++) if (s.charCodeAt(i) === NEWLINE) n++;
  return n;
}

/**
 * The scanner's line and file at an offset: every '\n' counts (in comments
 * and strings too, scan.l:116, :140-141, :146), from 1 or from the last
 * directive's N - 1. A file name, once stored, stays until the next directive
 * that names one (storeFileName replaces it; a directive without a file leaves
 * it).
 *
 * Callers ask in lexing order, so the model keeps where the last answer stood
 * and counts on from there, as scan.l's running `line_num` does: k questions
 * over a text of n units cost O(n + k). An offset before the last one starts
 * the count again from the top.
 */
export class LineModel {
  private offset = 0;
  private line = 1;
  private file: string | null = null;
  private next = 0;

  constructor(private readonly src: string, private readonly directives: readonly PlacedDirective[]) {}

  /** `line_num` and `InputFile` once everything before `offset` is scanned. */
  at(offset: number): ScanPosition {
    if (offset < this.offset) this.restart();
    for (; this.next < this.directives.length; this.next++) {
      const d = this.directives[this.next]!;
      if (d.at >= offset) break;
      this.line = d.line;
      this.offset = d.at;
      if (d.file !== undefined) this.file = d.file;
    }
    this.line += countNewlines(this.src, this.offset, offset);
    this.offset = offset;
    return { line: this.line, file: this.file };
  }

  private restart(): void {
    this.offset = 0;
    this.line = 1;
    this.file = null;
    this.next = 0;
  }
}

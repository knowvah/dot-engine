// SPDX-License-Identifier: EPL-2.0

/**
 * scan.l's character classes and the two token shapes the port's re-lexers
 * share (number-scan.ts for chkNum, scan-token.ts for aagerror). The PEG
 * grammar spells the same classes (`dot.pegjs`: Name, NameContinue, `_`).
 *
 * scan.l reads bytes; the port reads UTF-16 code units, where every code unit
 * above 0x7F stands for a byte or bytes in `\200-\377`, so it is a LETTER.
 *
 * @see lib/cgraph/scan.l:106-110 (LETTER, DIGIT, NAME, NUMBER), :125 (BOM)
 */

/** The last ASCII code unit; every unit above it is a LETTER (`\200-\377`). */
export const ASCII_DEL = 0x7f;

/** U+FEFF, the character scan.l's `"\xEF\xBB\xBF"` rule spells in UTF-8. */
export const BYTE_ORDER_MARK = '\uFEFF';

/** scan.l's `\n` and `[ \t\r]` rules: what INITIAL skips between tokens. @see lib/cgraph/scan.l:116, :124 */
export function isScanSpace(c: string | undefined): boolean {
  return c === ' ' || c === '\n' || c === '\t' || c === '\r';
}

/** scan.l LETTER `[A-Za-z_\200-\377]`: any non-ASCII code unit counts. */
export function isLetter(c: string | undefined): boolean {
  if (c === undefined) return false;
  return (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || c === '_'
    || c.charCodeAt(0) > ASCII_DEL;
}

/** scan.l DIGIT `[0-9]`. */
export function isDigit(c: string | undefined): boolean {
  return c !== undefined && c >= '0' && c <= '9';
}

/**
 * scan.l's BOM rule wins at i. The rule matches the three bytes `EF BB BF`;
 * NAME matches them too, since each is a LETTER, and goes on over any LETTER
 * or DIGIT after them. flex takes the longest match and, on a tie, the rule
 * written first, the BOM's: so the BOM is ignored only when no LETTER or DIGIT
 * follows it, and is the start of a NAME otherwise.
 * @see lib/cgraph/scan.l:125 ("\xEF\xBB\xBF"), :134 ({NAME})
 */
export function isIgnoredBom(s: string, i: number): boolean {
  return s[i] === BYTE_ORDER_MARK && !isLetter(s[i + 1]) && !isDigit(s[i + 1]);
}

/** True when a NUMBER starts at i (sign, digits, or a dot before a digit). */
export function startsNumber(s: string, i: number): boolean {
  const c = s[i];
  if (isDigit(c)) return true;
  if (c === '.') return isDigit(s[i + 1]);
  if (c !== '-') return false;
  return isDigit(s[i + 1]) || (s[i + 1] === '.' && isDigit(s[i + 2]));
}

/**
 * End index of the longest NUMBER match starting at i (scan.l:109). The
 * optional trailing LETTER is one code unit: one byte in scan.l, the first
 * unit of the character here (chkNum's message names its first byte, see
 * number-scan.ts).
 */
export function matchNumber(s: string, i: number): number {
  let j = s[i] === '-' ? i + 1 : i;
  if (s[j] === '.') {
    j++;
    while (isDigit(s[j])) j++;
  } else {
    while (isDigit(s[j])) j++;
    if (s[j] === '.') {
      j++;
      while (isDigit(s[j])) j++;
    }
  }
  if (s[j] === '.' || isLetter(s[j])) j++;
  return j;
}

/**
 * scan.l twoDots: there is a '.' and it is not the last character (chkNum
 * calls it when the last character is a '.').
 * @see lib/cgraph/scan.l:twoDots
 */
function twoDots(text: string): boolean {
  const dot = text.indexOf('.');
  return dot !== -1 && dot !== text.length - 1;
}

/**
 * chkNum's test: the last character is a LETTER, or a second '.'.
 * @see lib/cgraph/scan.l:chkNum
 */
export function badlyDelimited(text: string): boolean {
  const c = text[text.length - 1]!;
  return (!isDigit(c) && c !== '.') || (c === '.' && twoDots(text));
}

/** A NAME, an edge operator or a NUMBER at an index, as scan.l's INITIAL rules match it. */
export interface Atom {
  /** End of the token, after chkNum's yyless gives back a badly delimited NUMBER's last unit. */
  readonly end: number;
  /** The NUMBER's text as matched, when chkNum warns about it; null otherwise. */
  readonly bad: string | null;
}

/**
 * The NAME, `--` / `->` or NUMBER rule that matches at i, or null when none
 * starts there (a one-character token or something the caller lexes). Both
 * re-lexers use it, so a scan.l rule is ported once.
 * @see lib/cgraph/scan.l:131-135 ("->", "--", {NAME}, {NUMBER}), chkNum
 */
export function scanAtom(s: string, i: number): Atom | null {
  if (isLetter(s[i])) {
    let j = i + 1;
    while (isLetter(s[j]) || isDigit(s[j])) j++;
    return { end: j, bad: null };
  }
  if (s[i] === '-' && (s[i + 1] === '-' || s[i + 1] === '>')) return { end: i + 2, bad: null };
  if (!startsNumber(s, i)) return null;
  const j = matchNumber(s, i);
  const text = s.slice(i, j);
  return badlyDelimited(text) ? { end: j - 1, bad: text } : { end: j, bad: null }; // yyless(leng-1)
}

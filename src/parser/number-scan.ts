// SPDX-License-Identifier: EPL-2.0

/**
 * scan.l's chkNum diagnostics. The NUMBER regexp allows one trailing '.' or
 * LETTER so the lexer can catch a number run into a name (`00splines`) or a
 * second dot (`1.2.3`); chkNum then warns and yyless() hands the last
 * character back, splitting the text into two tokens. The PEG grammar already
 * yields the split tokens; this pass reproduces the warnings, which a
 * backtracking PEG action would emit unreliably (an alternative that fails
 * after matching a number would re-run it).
 *
 * The walk runs over Stripper output (comments and string interiors blanked,
 * same length, newlines kept), lexing the INITIAL-state tokens that can
 * contain or abut a number: NAME, NUMBER, and the `--` / `->` edge operators.
 *
 * @see lib/cgraph/scan.l:106-110 (LETTER, DIGIT, NAME, NUMBER), :135, chkNum
 */

import { ESCAPE_BASE, encodeBytes, isEscapeCode } from '../common/byte-string.js';
import { LineModel } from './line-directive.js';
import { ASCII_DEL, isIgnoredBom, scanAtom } from './scan-chars.js';
import { scanDirectives } from './scan-token.js';

/** The largest code point one UTF-16 unit holds; above it is a surrogate pair. */
const UTF16_MAX_UNIT = 0xffff;

/** One chkNum warning: the matched NUMBER text, its line and the input's file. */
export interface NumberAmbiguity {
  /** The NUMBER as matched, its trailing character whole: see {@link wholeTrailing}. */
  text: string;
  line: number;
  offset: number;
  /** `InputFile` at the number: the file the last `#line` named, else null. */
  file: string | null;
}

/** What the message needs to know about its input (lex-diagnostics' LexedText). */
export interface AmbiguityInput {
  /** The text was decoded from bytes: the number's trailing character is cut as yytext is. */
  readonly fromBytes: boolean;
}

/**
 * Lex one INITIAL token at i; returns the next index and, for a badly
 * delimited NUMBER, its text (the next index is then yyless'd back by one).
 */
function lexToken(s: string, i: number): { next: number; bad: string | null } {
  if (isIgnoredBom(s, i)) return { next: i + 1, bad: null };
  const atom = scanAtom(s, i);
  return atom === null ? { next: i + 1, bad: null } : { next: atom.end, bad: atom.bad };
}

/**
 * `text`, matched at `offset` of `s`, with its trailing character whole.
 * `matchNumber` took one code unit, which for an astral character is the high
 * half of its pair; the low half that follows it in `s` joins it, so no
 * message holds a lone surrogate.
 */
function wholeTrailing(text: string, s: string, offset: number): string {
  const end = offset + text.length;
  return (s.codePointAt(end - 1) ?? 0) > UTF16_MAX_UNIT ? text + s[end]! : text;
}

/**
 * Every badly delimited NUMBER in `src`, in lexing order. `stripped` is
 * Stripper.strip(src) (same length); tokens are lexed from it, lines and
 * `#line` directives are read from `src` (the stripper blanks directives and
 * the newlines inside comments and strings, which scan.l still counts).
 * @see lib/cgraph/scan.l:chkNum, ppDirective
 */
export function scanNumberAmbiguities(src: string, stripped: string): NumberAmbiguity[] {
  const out: NumberAmbiguity[] = [];
  let lines: LineModel | undefined;
  for (let i = 0; i < stripped.length;) {
    const { next, bad } = lexToken(stripped, i);
    if (bad !== null) {
      lines ??= new LineModel(src, scanDirectives(src));
      const { line, file } = lines.at(i);
      out.push({ text: wholeTrailing(bad, stripped, i), line, offset: i, file });
    }
    i = next;
  }
  return out;
}

/**
 * yytext as scan.l holds it for byte input: the NUMBER rule took one LETTER
 * byte, so a trailing character of more than one byte is cut to its first
 * byte, written as that byte's escape (ADR-0005); `encodeBytes` gives C's
 * bytes. An ASCII character and an escape are one byte already.
 * @see lib/cgraph/scan.l:135 ({NUMBER}), chkNum (#342)
 */
function byteText(text: string): string {
  // The trailing character is a pair when the unit before the last starts one.
  const pair = text.length > 1 && (text.codePointAt(text.length - 2) ?? 0) > UTF16_MAX_UNIT;
  const last = pair ? text.length - 2 : text.length - 1;
  const c = text.charCodeAt(last);
  if (c <= ASCII_DEL || isEscapeCode(c)) return text;
  const lead = encodeBytes(text.slice(last))[0]!;
  return text.slice(0, last) + String.fromCharCode(ESCAPE_BASE + lead);
}

/**
 * The text agwarningf gets for one chkNum ambiguity; a parsed string is
 * "input" until a `#line` names a file. For byte input the number's trailing
 * character is cut to its first byte, as `yytext` is; for a string the whole
 * character stays (#415 asks for a ruling on string input).
 * @see lib/cgraph/scan.l:chkNum
 */
export function numberAmbiguityMessage(a: NumberAmbiguity, input: AmbiguityInput): string {
  const text = input.fromBytes ? byteText(a.text) : a.text;
  return `syntax ambiguity - badly delimited number '${text}' in line ${a.line} of ${a.file ?? 'input'} splits into two tokens`;
}

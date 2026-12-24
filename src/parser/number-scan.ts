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

/** One chkNum warning: the matched NUMBER text, its line and the input's file. */
export interface NumberAmbiguity {
  /** `yytext`: the NUMBER as matched, ending in one byte ({@link yytextOf}). */
  text: string;
  line: number;
  offset: number;
  /** `InputFile` at the number: the file the last `#line` named, else null. */
  file: string | null;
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
 * yytext as scan.l holds it for the NUMBER `text`, which `scanAtom` matched at
 * `offset` of `s`. The rule takes one LETTER byte, so a trailing character of
 * more than one byte is its first byte alone, written as that byte's escape
 * (ADR-0005, decision 8); `encodeBytes` gives C's bytes. An ASCII character
 * and an escape are one byte already. `text` ends in one code unit, so an
 * astral character is read from `s`, where its pair is whole.
 * @see lib/cgraph/scan.l:135 ({NUMBER}), chkNum
 */
function yytextOf(text: string, s: string, offset: number): string {
  const last = offset + text.length - 1;
  const c = s.charCodeAt(last);
  if (c <= ASCII_DEL || isEscapeCode(c)) return text;
  // Code review: the message holds a lone low surrogate, so an agseterrf sink
  // that calls encodeURIComponent throws URIError out of parse(). Revisit if
  // the #415 ruling (option A) is reopened.
  const lead = encodeBytes(String.fromCodePoint(s.codePointAt(last)!))[0]!;
  return text.slice(0, -1) + String.fromCharCode(ESCAPE_BASE + lead);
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
      out.push({ text: yytextOf(bad, stripped, i), line, offset: i, file });
    }
    i = next;
  }
  return out;
}

/**
 * The text agwarningf gets for one chkNum ambiguity; a parsed string is
 * "input" until a `#line` names a file.
 * @see lib/cgraph/scan.l:chkNum
 */
export function numberAmbiguityMessage(a: NumberAmbiguity): string {
  return `syntax ambiguity - badly delimited number '${a.text}' in line ${a.line} of ${a.file ?? 'input'} splits into two tokens`;
}

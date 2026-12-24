// SPDX-License-Identifier: EPL-2.0

/**
 * What scan.l's flex scanner holds when bison reports a syntax error: the
 * start condition, `yytext`, `line_num` and the string buffer. `aagerror`
 * prints these, so a Peggy syntax error (which knows only an offset) is
 * re-lexed here with scan.l's rules up to the offending token.
 *
 * The walk lexes the whole source from the start, the way flex does, because
 * `line_num` depends on every newline consumed (comments, strings, `#line`
 * directives) and an unterminated string or comment swallows the rest of the
 * input. It stops at the first token that ends after the error offset.
 *
 * @see lib/cgraph/scan.l:aagerror, :118-146 (rules)
 */

import { decodeBytes, encodeBytes } from '../common/byte-string.js';
import { countNewlines, ppDirective } from './line-directive.js';
import type { LineDirective, PlacedDirective } from './line-directive.js';
import { isIgnoredBom, isScanSpace, scanAtom } from './scan-chars.js';

/** flex start conditions of scan.l (`%x comment qstring hstring`). */
export type ScanState = 'INITIAL' | 'qstring' | 'hstring' | 'comment';

/** The scanner state `aagerror` reads. */
export interface ScanAtError {
  state: ScanState;
  /** `yytext` of the last token scanned; empty at EOF. */
  text: string;
  /** `yyextra->line_num`. */
  line: number;
  /** `yyextra->InputFile`: the file the last `#line` named, else null. */
  file: string | null;
  /** `yyextra->Sbuf`: processed string text pending in qstring/hstring. */
  buffer: string;
}

/** scan.l's YY_BUF_SIZE as printed by aagerror. @see lib/cgraph/scan.l:aagerror */
const YY_BUF_SIZE = 16384;
/** `%.80s` in aagerror's "String starting:" line. */
const STRING_STARTING_BYTES = 80;

/** One flex match: `end` is the next scan position. */
type Step =
  | { kind: 'skip'; end: number; directive?: LineDirective }
  | { kind: 'token'; end: number; text: string }
  | { kind: 'open'; state: ScanState; buffer: string };

/** End of the line holding i (the position of its '\n', or the length). */
function lineEnd(s: string, i: number): number {
  const nl = s.indexOf('\n', i);
  return nl === -1 ? s.length : nl;
}

/** `<qstring>` rules: `\"` adds `"`, an escaped newline vanishes. */
function qstringBuffer(body: string): string {
  return body.replace(/\\\\|\\"|\\\n/g, (m) => (m === '\\"' ? '"' : m === '\\\n' ? '' : m));
}

/** Lex a `"` string opened at i: closes, or runs to EOF still open. */
function lexQuoted(s: string, i: number): Step {
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === '\\' && j + 1 < s.length) j++;
    else if (s[j] === '"') return { kind: 'token', end: j + 1, text: '"' };
  }
  return { kind: 'open', state: 'qstring', buffer: qstringBuffer(s.slice(i + 1)) };
}

/** Lex a `<...>` HTML string opened at i, tracking nesting (scan.l:143-145). */
function lexHtml(s: string, i: number): Step {
  let nest = 1;
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === '<') nest++;
    else if (s[j] === '>' && --nest === 0) return { kind: 'token', end: j + 1, text: '>' };
  }
  return { kind: 'open', state: 'hstring', buffer: s.slice(i + 1) };
}

/** Lex a `/*` comment opened at i. */
function lexComment(s: string, i: number): Step {
  const close = s.indexOf('*/', i + 2);
  if (close === -1) return { kind: 'open', state: 'comment', buffer: '' };
  return { kind: 'skip', end: close + 2 };
}

/** Lex `#...`: a line directive at the start of a line, else a comment. */
function lexHash(s: string, i: number): Step {
  const end = lineEnd(s, i);
  const atLineStart = i === 0 || s[i - 1] === '\n';
  const directive = atLineStart ? ppDirective(s.slice(i, end)) : undefined;
  return directive === undefined ? { kind: 'skip', end } : { kind: 'skip', end, directive };
}

/** Lex NAME / NUMBER / edge operator / single character at i. */
function lexAtom(s: string, i: number): Step {
  const atom = scanAtom(s, i);
  if (atom === null) return { kind: 'token', end: i + 1, text: s[i]! };
  return { kind: 'token', end: atom.end, text: s.slice(i, atom.end) };
}

/** Whitespace, comments and `#` lines at i; undefined for any other start. */
function lexTrivia(s: string, i: number): Step | undefined {
  const c = s[i]!;
  if (isScanSpace(c)) return { kind: 'skip', end: i + 1 };
  if (isIgnoredBom(s, i)) return { kind: 'skip', end: i + 1 };
  if (c === '#') return lexHash(s, i);
  if (c !== '/') return undefined;
  if (s[i + 1] === '*') return lexComment(s, i);
  if (s[i + 1] === '/') return { kind: 'skip', end: lineEnd(s, i) };
  return undefined;
}

/** One INITIAL-state flex match at i. */
function lexStep(s: string, i: number): Step {
  const trivia = lexTrivia(s, i);
  if (trivia !== undefined) return trivia;
  if (s[i] === '"') return lexQuoted(s, i);
  if (s[i] === '<') return lexHtml(s, i);
  return lexAtom(s, i);
}

const HEADER_KEYWORDS = ['strict', 'graph', 'digraph'];

/**
 * The PEG matches the header keywords letter by letter, so a source ending in
 * a proper prefix of one (`digra`) fails at EOF, past the NAME flex returned;
 * C's parser rejects that NAME itself. Only the first token, or the one after
 * `strict`, is a header position.
 */
function isTruncatedHeaderKeyword(
  src: string,
  step: { end: number; text: string },
  offset: number,
  seen: readonly string[],
): boolean {
  if (offset !== src.length || step.end !== offset || seen.length > 1) return false;
  if (seen.length === 1 && seen[0]!.toLowerCase() !== 'strict') return false;
  const word = step.text.toLowerCase();
  return HEADER_KEYWORDS.some((k) => k.length > word.length && k.startsWith(word));
}

/**
 * True when the parser's rejection at `offset` belongs to this token: the
 * offset falls inside it or at its start. A stray '-' or '.' is the exception:
 * the PEG's failed NUMBER attempt consumed it (and a following '.' after '-')
 * before failing, so its offset lies just past the token flex returned.
 */
function reachesOffset(
  src: string,
  step: { end: number; text: string },
  offset: number,
  seen: readonly string[],
): boolean {
  if (step.end > offset) return true;
  if (isTruncatedHeaderKeyword(src, step, offset, seen)) return true;
  if (step.text !== '-' && step.text !== '.') return false;
  return offset <= step.end + (step.text === '-' && src[step.end] === '.' ? 1 : 0);
}

/**
 * Scanner state when the parser rejects the token at `offset`: lex from the
 * start and stop at the first token ending after `offset` (or at an
 * unterminated string/comment, which runs to EOF). Past the last token the
 * scanner is at EOF with an empty `yytext`.
 * @see lib/cgraph/scan.l:aagerror
 */
export function scanAtError(src: string, offset: number): ScanAtError {
  let line = 1;
  let file: string | null = null;
  let i = 0;
  const seen: string[] = [];
  while (i < src.length) {
    const step = lexStep(src, i);
    if (step.kind === 'open') {
      line += countNewlines(src, i, src.length);
      return { state: step.state, text: '', line, file, buffer: step.buffer };
    }
    if (step.kind === 'skip' && step.directive !== undefined) {
      line = step.directive.line;
      file = step.directive.file ?? file;
    }
    line += countNewlines(src, i, step.end);
    if (step.kind === 'token' && reachesOffset(src, step, offset, seen)) {
      return { state: 'INITIAL', text: step.text, line, file, buffer: '' };
    }
    if (step.kind === 'token') seen.push(step.text);
    i = step.end;
  }
  return { state: 'INITIAL', text: '', line, file, buffer: '' };
}

/**
 * Every `#line` directive the scanner obeys in `src`, in order, lexed with
 * the same rules as {@link scanAtError} (a `#` inside a string or a comment,
 * or not at the start of a line, is none). An unterminated string or comment
 * runs to the end.
 * @see lib/cgraph/scan.l:122, ppDirective
 */
export function scanDirectives(src: string): PlacedDirective[] {
  const out: PlacedDirective[] = [];
  for (let i = 0; i < src.length;) {
    const step = lexStep(src, i);
    if (step.kind === 'open') break;
    if (step.kind === 'skip' && step.directive !== undefined) out.push({ at: i, ...step.directive });
    i = step.end;
  }
  return out;
}

/** `%.80s`: the first 80 bytes (UTF-8) of the string buffer. */
// Code review: the message agseterrf gets can hold unpaired low surrogates
// (ADR-0005, decision 8): an escaped input byte, or, for string and byte input
// alike, the bytes of a character that byte 80 falls inside. Revisit if a
// consumer serialises the message with encodeURIComponent or JSON, or shows it
// in a UI.
function firstBytes(s: string): string {
  const bytes = encodeBytes(s);
  if (bytes.length <= STRING_STARTING_BYTES) return s;
  return decodeBytes(bytes.subarray(0, STRING_STARTING_BYTES));
}

/** The tail aagerror adds for an empty `yytext`, by start condition. */
function stateNote(at: ScanAtError): string {
  const start = at.buffer.length > 0 ? firstBytes(at.buffer) : '';
  switch (at.state) {
    case 'qstring':
      return ` scanning a quoted string (missing endquote? longer than ${YY_BUF_SIZE}?)`
        + (start === '' ? '' : `\nString starting:"${start}`);
    case 'hstring':
      return ` scanning a HTML string (missing '>'? bad nesting? longer than ${YY_BUF_SIZE}?)`
        + (start === '' ? '' : `\nString starting:<${start}`);
    case 'comment':
      return ` scanning a /*...*/ comment (missing '*/? longer than ${YY_BUF_SIZE}?)`;
    case 'INITIAL':
      return '';
  }
}

/**
 * The line `aagerror` hands to agerrorf for a syntax error at `offset`,
 * without the trailing newline. The `<file>: ` prefix is there when a `#line`
 * directive named a file; parsed text has no file name of its own (agmemread).
 * @see lib/cgraph/scan.l:aagerror
 */
export function syntaxErrorMessage(src: string, offset: number): string {
  const at = scanAtError(src, offset);
  const prefix = at.file === null ? '' : `${at.file}: `;
  const where = `${prefix}syntax error in line ${at.line}`;
  return at.text === '' ? where + stateNote(at) : `${where} near '${at.text}'`;
}

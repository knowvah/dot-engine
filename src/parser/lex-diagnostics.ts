// SPDX-License-Identifier: EPL-2.0

/**
 * The warnings C prints while it reads DOT text, in the order C prints them.
 * The PEG parser reads ahead and backtracks, so it prints nothing itself: it
 * records where attribute macros are, number-scan.ts finds the badly delimited
 * numbers, and this module merges the two once the parse is over.
 */

import { agerrPartial, agwarningf } from '../common/agerr.js';
import { numberAmbiguityMessage, scanNumberAmbiguities } from './number-scan.js';
import { isIgnoredBom, isScanSpace } from './scan-chars.js';

/** What one lexer run over a text left to report. */
export interface LexedText {
  readonly src: string;
  /** `Stripper.strip(src)`: comments and the inside of strings blanked. */
  readonly stripped: string;
  /** The offset just past each attribute statement with a macro name, ascending. */
  readonly macroEnds: ReadonlySet<number>;
  /** The text was decoded from bytes (`parse(Uint8Array)`): messages cut as yytext is. */
  readonly fromBytes: boolean;
}

const MACROS_NOT_IMPLEMENTED = 'attribute macros not implemented';

/** scan.l's `\n` and `[ \t\r]` rules, and an ignored BOM, at i. */
function isSkipped(s: string, i: number): boolean {
  return isScanSpace(s[i]) || isIgnoredBom(s, i);
}

/**
 * The offset of the first token at or after `from`, or the length of the text.
 * Only what scan.l skips is skipped (`stripped` has blanked comments already):
 * U+00A0 or another Unicode space is a LETTER there, the start of a NAME.
 */
function nextToken(stripped: string, from: number): number {
  let i = from;
  while (i < stripped.length && isSkipped(stripped, i)) i++;
  return i;
}

/**
 * Print what C's scanner and parser warn about up to the offset `upTo`, the
 * offending token of a syntax error included.
 *
 * bison reduces an attribute statement when it has seen the token after it, so
 * a warning about that token comes before the macro's. A `[` there means
 * another attribute list, which the parser could not finish: no reduction.
 * The macro's text has no newline, so the next message continues its line.
 *
 * @see lib/cgraph/grammar.y:nomacros ; lib/cgraph/scan.l:chkNum
 */
export function warnLexed(lexed: LexedText, upTo: number): void {
  const { src, stripped, macroEnds } = lexed;
  const numbers = scanNumberAmbiguities(src, stripped).filter((a) => a.offset <= upTo);
  let done = 0;
  const warnNumbers = (last: number): void => {
    for (; done < numbers.length && numbers[done]!.offset <= last; done++) {
      agwarningf(numberAmbiguityMessage(numbers[done]!, lexed));
    }
  };
  for (const end of macroEnds) {
    const next = nextToken(stripped, end);
    if (end > upTo || stripped[next] === '[') continue;
    warnNumbers(next);
    agerrPartial('warning', MACROS_NOT_IMPLEMENTED);
  }
  warnNumbers(upTo);
}

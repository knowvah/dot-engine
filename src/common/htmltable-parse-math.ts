// SPDX-License-Identifier: EPL-2.0
/**
 * The `<MATH>` tag of HTML-like labels. Not in C.
 * @see docs/adr/0011-latex-math-in-labels.md (items 3, 5 and 8)
 */

import type { HtmlMath, HtmlTextItem, OpenToken } from './htmltable-types.js';
import type { FontState } from './htmltable-parse-font.js';
import { consume, peek, type DrawMath, type ParseState } from './htmltable-parse-state.js';
import { consumeClose, MSG_SYNTAX_ERROR, parseError } from './htmltable-parse.js';

/** One drawing per font size: sizing and placement both ask for it. */
function drawnOnce(source: string, draw: DrawMath): HtmlMath {
  const drawn = new Map<number, ReturnType<HtmlMath>>();
  return (fontsize) => {
    const known = drawn.get(fontsize);
    if (known !== undefined) return known;
    const fresh = draw(source, fontsize);
    drawn.set(fontsize, fresh);
    return fresh;
  };
}

/** Only the size, face and colour of the font around it reach a formula. */
function mathItem(s: ParseState, source: string, font: FontState): HtmlTextItem {
  const blank = source.trim() === '';
  const item: HtmlTextItem = { text: blank ? source.replace(/[\t\n\r]/g, '') : source };
  if (font.fontColor) item.fontColor = font.fontColor;
  if (font.fontFace) item.fontFace = font.fontFace;
  if (font.fontSize !== undefined) item.fontSize = font.fontSize;
  if (!blank && s.drawMath !== undefined) item.math = drawnOnce(source, s.drawMath);
  return item;
}

/** `<MATH>` string `</MATH>`: like a `<B>`, it may not be empty, and it holds no tags. */
export function applyMathTag(s: ParseState, _t: OpenToken, fontStack: FontState[], items: HtmlTextItem[]): void {
  consume(s);
  const source = peek(s);
  if (source?.type !== 'text') throw parseError(s, source, MSG_SYNTAX_ERROR);
  consume(s);
  items.push(mathItem(s, source.value, fontStack[fontStack.length - 1] ?? {}));
  consumeClose(s, 'MATH');
}

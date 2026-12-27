// SPDX-License-Identifier: EPL-2.0

/**
 * The LaTeX of a label with `labelformat=latex`, cut into lines, with the DOT
 * escapes that are left in it resolved.
 *
 * @see docs/adr/0011-latex-math-in-labels.md (items 6 to 8)
 */

import type { LabelLine } from './make-label.js';
import { escapeValue, isSubstEscape, type GraphObj } from './subst.js';

/** A label's math, one formula per line. */
export interface MathSource {
  lines: LabelLine[];
  /** The whole source, names put in and line ends kept: the text of the label. */
  text: string;
}

/** A command name: every letter after the backslash, as in TeX. */
const COMMAND_NAME = /[A-Za-z]+/y;

function commandAt(str: string, i: number): string {
  COMMAND_NAME.lastIndex = i;
  return COMMAND_NAME.exec(str)?.[0] ?? '';
}

const isLineEnd = (name: string): name is 'n' | 'l' | 'r' => name === 'n' || name === 'l' || name === 'r';

/** TeX's special characters inside `\text{}`. A backslash has no text form in plain LaTeX. */
const TEXT_ESCAPES: Readonly<Record<string, string>> = {
  '{': '\\{', '}': '\\}', $: '\\$', '&': '\\&', '#': '\\#', _: '\\_', '%': '\\%',
  '^': '\\^{}', '~': '\\~{}', '\n': ' ', '\r': ' ',
};

/** A name as LaTeX that shows it literally. */
export function texText(name: string): string {
  if (name === '') return '';
  const parts = name.split('\\').map(
    (part) => `\\text{${part.replace(/[{}$&#_%^~\n\r]/g, (c) => TEXT_ESCAPES[c]!)}}`,
  );
  return parts.length === 1 ? parts[0]! : `{${parts.join('\\backslash')}}`;
}

/** `\G` and the like: the name as text, or the escape itself where it names nothing. */
function substituted(escape: string, obj: GraphObj): string {
  if (!isSubstEscape(escape)) return `\\${escape}`;
  const value = escapeValue(escape, obj);
  return value === null ? `\\${escape}` : texText(value);
}

/**
 * Cut `str` into formulas at `\n`, `\l` and `\r`, and put in the names of
 * `\G \N \E \T \H \L`. An escape counts only when its letter stands alone; everything else
 * is LaTeX and stays unchanged.
 */
export function splitMathSource(str: string, obj: GraphObj): MathSource {
  const lines: LabelLine[] = [];
  let cur = '';
  let text = '';
  for (let i = 0; i < str.length; i++) {
    if (str[i] !== '\\') { cur += str[i]!; continue; }
    const name = commandAt(str, i + 1);
    if (isLineEnd(name)) {
      lines.push({ text: cur, just: name });
      text += `${cur}\\${name}`;
      cur = '';
    } else if (name !== '') cur += substituted(name, obj);
    else cur += str.slice(i, i + 2); // `\\`, `\{`, `\,`: the next character is not a new escape
    i += name === '' ? 1 : name.length;
  }
  if (cur !== '') lines.push({ text: cur, just: 'n' });
  return { lines, text: text + cur };
}

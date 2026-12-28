// SPDX-License-Identifier: EPL-2.0

/**
 * Writes MathJax's drawing as SVG that is safe inside any page. Only the elements and
 * attribute values below are written, and anything else is an error, since a formula can ask
 * for others: `\mmlToken` takes attributes such as `href`, `id` and `style`.
 * @see docs/adr/0011-latex-math-in-labels.md (items 9 and 16)
 */

import type { LiteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js';
import type { LiteElement, LiteNode } from '@mathjax/src/js/adaptors/lite/Element.js';

/** Something in the drawing that a label may not hold. */
export class NotAllowedError extends Error {
  constructor(what: string) {
    super(`${what} is not allowed in a formula`);
    this.name = 'NotAllowedError';
  }
}

const ELEMENTS: ReadonlySet<string> = new Set(['g', 'svg', 'path', 'rect', 'line', 'text']);

/** The elements that lines and frames of a table are drawn with. */
const RULE_ELEMENTS: ReadonlySet<string> = new Set(['line', 'rect']);

const NUMBER = /^-?[\d.]+(?:px)?$/;
const WORDS = /^[\w ,-]+$/;
const PAINT = /^(?:currentColor|none)$/;

const ATTRIBUTES: Readonly<Record<string, RegExp>> = {
  d: /^[A-Za-z\d., -]*$/,
  fill: PAINT,
  'font-family': WORDS,
  'font-size': NUMBER,
  'font-style': WORDS,
  'font-weight': WORDS,
  height: NUMBER,
  stroke: PAINT,
  'stroke-width': NUMBER,
  transform: /^(?:(?:translate|scale|rotate|matrix)\([\d., -]+\) ?)+$/,
  viewBox: /^[\d. -]+$/,
  width: NUMBER,
  x: NUMBER, x1: NUMBER, x2: NUMBER,
  y: NUMBER, y1: NUMBER, y2: NUMBER,
};

/**
 * What MathJax's style sheet does for the lines and the frame of a table. A label has no
 * style sheet, and without this a line has no width and a frame is a filled box.
 */
const RULE = ' fill="none" stroke-width="70"';
const RULE_CLASSES: Readonly<Record<string, string>> = {
  'mjx-solid': RULE,
  'mjx-dashed': `${RULE} stroke-dasharray="140"`,
  'mjx-dotted': `${RULE} stroke-linecap="round" stroke-dasharray="0,140"`,
};

const XML_ESCAPES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const NOT_XML = /[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/u;

function textMarkup(text: string): string {
  const bad = NOT_XML.exec(text)?.[0];
  if (bad !== undefined) {
    throw new NotAllowedError(`U+${bad.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`);
  }
  return text.replace(/[&<>]/g, (c) => XML_ESCAPES[c]!);
}

function attributeMarkup(element: string, name: string, value: string): string {
  if (name.startsWith('data-')) return '';
  if (name === 'class' && RULE_ELEMENTS.has(element) && Object.hasOwn(RULE_CLASSES, value)) return RULE_CLASSES[value]!;
  // `\rule` is black unless a colour command says otherwise, and there are none.
  const written = name === 'fill' && value === 'black' ? 'currentColor' : value;
  if (!Object.hasOwn(ATTRIBUTES, name) || !ATTRIBUTES[name]!.test(written)) {
    throw new NotAllowedError(`${name}="${value}"`);
  }
  return ` ${name}="${written}"`;
}

/** The markup of `node` and all in it. @throws NotAllowedError */
export function safeMarkup(node: LiteNode, adaptor: LiteAdaptor): string {
  const kind = adaptor.kind(node);
  if (kind === '#text') return textMarkup(adaptor.value(node));
  if (!ELEMENTS.has(kind)) throw new NotAllowedError(`<${kind}>`);
  const element = node as LiteElement;
  const attributes = adaptor.allAttributes(element)
    .map(({ name, value }) => attributeMarkup(kind, name, String(value))).join('');
  const children = adaptor.childNodes(element).map((child) => safeMarkup(child, adaptor)).join('');
  return children === '' ? `<${kind}${attributes}/>` : `<${kind}${attributes}>${children}</${kind}>`;
}

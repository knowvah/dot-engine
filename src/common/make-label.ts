// SPDX-License-Identifier: EPL-2.0

/**
 * Label construction for plain-text and HTML node labels.
 * Unified entry point mirrors C labels.c:make_label which branches
 * internally on is_html.
 *
 * @see lib/common/labels.c:make_label
 * @see lib/common/htmltable.c:make_html_label
 */

import type { TextlabelT } from './types.js';
import type { TextMeasurer, TextSize } from './textmeasure.js';
import type { TextSpan } from './emit-types.js';
import { makeHtmlLabelTo } from './htmltable-label.js';
import { labelStderr } from './htmltable-attr-warn.js';
import { substObj, type GraphObj } from './subst.js';
import { Edge } from '../model/edge.js';
import { Node } from '../model/node.js';
import { nodeAttr, graphAttrInherited } from './attr-get.js';
import { Graph, isDirectedKind } from '../model/graph.js';
import { htmlEntityUTF8, latin1ToUTF8, substituteEntities } from './html-entities.js';
import { CHAR_LATIN1 } from './graph-init.js';
import { usershapeDpi } from '../gvc/usershape.js';
import { isHtmlValue, htmlValueContent } from './html-string.js';
import { agNameOf, agNamesOf } from '../model/cgraph-ops.js';
import { hasMathLabels, makeMathLabel, warnMathOnHtml } from './math-label.js';

export const DEFAULT_FONTSIZE = 14.0;
/** C's default fontname (non-Windows); renderers alias it, e.g. SVG
 * font-family="Times,serif". @see lib/common/const.h:67 */
export const DEFAULT_FONTNAME = 'Times-Roman';
export const DEFAULT_COLOR = 'black';

// htmlEntityUTF8 moved to html-entities.ts (a leaf module) so the HTML lexer
// can decode entities in text runs without an import cycle. Re-exported here
// for existing callers. @see lib/common/utils.c:htmlEntityUTF8 / htmlEntity
export { htmlEntityUTF8 };

/**
 * The object's pen color: `pencolor` attr, else `color` attr, else undefined
 * (no default). An HTML table/cell border with no explicit COLOR inherits it.
 * Read as C's agget does, so declared defaults count: a node's `node [...]`
 * snapshot and a subgraph's inherited graph attributes (894589). Edge
 * defaults are already materialized into `attrs` by the builder.
 * @see lib/common/htmltable.c:getPenColor
 */
function getPenColor(obj?: GraphObj): string | undefined {
  if (obj === undefined) return undefined;
  const pc = aggetObj(obj, 'pencolor');
  if (pc !== undefined && pc !== '') return pc;
  const c = aggetObj(obj, 'color');
  if (c !== undefined && c !== '') return c;
  return undefined;
}

/** `agget(obj, key)` for any object kind. @see lib/cgraph/attr.c:agxget */
export function aggetObj(obj: GraphObj, key: string): string | undefined {
  if (obj instanceof Node) return nodeAttr(obj, obj.root, key);
  if (obj instanceof Graph) return graphAttrInherited(obj, key);
  return obj.attrs.get(key);
}

/** The root graph owning `obj` (edges resolve through their tail node). */
export function rootOf(obj: GraphObj): Graph {
  return obj instanceof Edge ? obj.tail.root : obj.root;
}

/**
 * The `agerr(AGPREV, ...)` continuation make_label prints when
 * make_html_label reports a problem (no `Error:`/`Warning:` prefix).
 * @see lib/common/labels.c:make_label (148-163)
 */
export function inLabelOf(obj: GraphObj): string {
  if (obj instanceof Edge) {
    const sep = isDirectedKind(obj.head.root.kind) ? '->' : '--';
    const [tail, head] = agNamesOf(obj.tail, obj.head);
    return `in label of edge ${tail} ${sep} ${head}`;
  }
  return `in label of ${obj instanceof Graph ? 'graph' : 'node'} ${agNameOf(obj)}`;
}

/** Font attributes bundle — mirrors C fontinfo_t fields used in label init. */
export interface FontInfo {
  fontname: string;
  fontsize: number;
  fontcolor: string;
}

function buildSpan(
  text: string,
  font: FontInfo,
  measured: TextSize,
): TextSpan {
  return {
    str: text,
    fontName: font.fontname,
    fontSize: font.fontsize,
    fontColor: font.fontcolor,
    fontFlags: 0,
    yoffset_layout: 0,
    yoffset_centerline: measured.yoffsetCenterline ?? 0.05 * font.fontsize,
    size: { x: measured.w, y: measured.h },
    just: 'n',
  };
}

/** One line split out of a label, with its justification terminator. */
export interface LabelLine { text: string; just: 'n' | 'l' | 'r'; }

const isJust = (c: string | undefined): c is 'n' | 'l' | 'r' =>
  c === 'n' || c === 'l' || c === 'r';

/**
 * Split label text into lines at \n / \l / \r escapes and literal
 * newlines; the terminator becomes the line's justification. Any other
 * escape drops its backslash and keeps the following character
 * (including \\ → \) — the lexer delivers escapes verbatim and this
 * is where C interprets them.
 * @see lib/common/labels.c:make_simple_label
 */
export function splitLabelLines(text: string): LabelLine[] {
  const lines: LabelLine[] = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === '\\' && i + 1 < text.length) {
      const e = text[++i]!;
      if (isJust(e)) {
        lines.push({ text: cur, just: e });
        cur = '';
      } else {
        cur += e; // C default: agxbputc(&line, *p) — backslash dropped
      }
    } else if (c === '\n') {
      lines.push({ text: cur, just: 'n' });
      cur = '';
    } else {
      cur += c;
    }
  }
  if (cur.length > 0) lines.push({ text: cur, just: 'n' });
  return lines;
}

/** C LINESPACING — empty lines take (int)(fontsize * 1.2). @see const.h:LINESPACING */
const LINESPACING = 1.2;

/** Build one measured span for a label line. @see labels.c:storeline */
export function buildLineSpan(line: LabelLine, font: FontInfo, measurer: TextMeasurer): TextSpan {
  const measured = line.text.length > 0
    ? measurer.measure(line.text, font.fontname, font.fontsize)
    : { w: 0, h: Math.trunc(font.fontsize * LINESPACING) };
  const span = buildSpan(line.text, font, measured);
  span.just = line.just;
  return span;
}

/** @see lib/common/labels.c:make_simple_label / storeline */
function makePlainLabel(
  text: string,
  font: FontInfo,
  measurer: TextMeasurer,
): TextlabelT {
  return textLabelOf(text, font, splitLabelLines(text).map((ln) => buildLineSpan(ln, font, measurer)));
}

/** A label of `spans`, one per line. @see lib/common/labels.c:storeline */
export function textLabelOf(text: string, font: FontInfo, spans: TextSpan[]): TextlabelT {
  // dimen.x = max line width; dimen.y accumulates heights; space = dimen.
  const w = spans.reduce((a, sp) => Math.max(a, sp.size.x), 0);
  const h = spans.reduce((a, sp) => a + sp.size.y, 0);
  return {
    text, ...font, charset: 0,
    dimen: { x: w, y: h },
    space: { x: w, y: h },
    pos: { x: 0, y: 0 },
    u: { kind: 'txt', span: spans, nspans: spans.length },
    valign: 'c'.charCodeAt(0),
    set: false, html: false,
  };
}

/**
 * Create a TextlabelT for a plain-text label string.
 * @see lib/common/labels.c:make_label
 */
export function makeLabel(
  text: string,
  fontname: string,
  fontsize: number,
  fontcolor: string,
  measurer: TextMeasurer,
): TextlabelT {
  return makePlainLabel(text, { fontname, fontsize, fontcolor }, measurer);
}

/**
 * make_label's is_record branch: keep the raw text for record_init to parse
 * and set html, measuring nothing; parse_reclbl measures each field.
 * @see lib/common/labels.c:make_label (119, 139-144)
 */
export function makeRecordLabel(str: string, font: FontInfo): TextlabelT {
  const text = isHtmlValue(str) ? htmlValueContent(str) : str;
  return {
    text, ...font, charset: 0,
    dimen: { x: 0, y: 0 }, space: { x: 0, y: 0 }, pos: { x: 0, y: 0 },
    u: { kind: 'txt', span: [], nspans: 0 },
    valign: 'c'.charCodeAt(0), set: false,
    html: isHtmlValue(str) && text !== '', // labels.c:119
  };
}

/**
 * Unified label entry mirroring C labels.c:make_label(obj, str, kind).
 *
 * C branches on `kind & LT_HTML` (labels.c:145,147). isHtml is the port
 * equivalent (aghtmlstr / HTML_STRING_MARK).
 *
 * Empty-string case (labels.c:119): "disregard HTML intent for empty
 * string labels" — C: is_html &= !streq(str, "");
 *
 * Parse-failure fallback (htmltable.c:1884-1907): "Parse of label failed;
 * revert to simple text label" — C sets lp->html=false and substitutes the
 * object name. The port has no object context so it keeps the markup text,
 * matching makeHtmlLabel's existing fallback contract.
 *
 * @see lib/common/labels.c:make_label
 * @see lib/common/htmltable.c:make_html_label
 */
export function makeAnyLabel(
  content: string,
  isHtml: boolean,
  font: FontInfo,
  measurer: TextMeasurer,
  obj?: GraphObj,
): TextlabelT {
  // labels.c:119 — is_html &= !streq(str, "");
  if (isHtml && content !== '') {
    if (obj !== undefined) warnMathOnHtml(obj);
    // labels.c:145-161; htmltable.c:1856 — on parse failure falls back to
    // plain text (html=false) per htmltable.c:1892. Thread the owning object's
    // pen color so an HTML table/cell border with no explicit COLOR inherits
    // it (htmltable.c:1911 getPenColor). @see getPenColor
    // ADR-2: a per-context sizer (when set) wins over the global one.
    const root = obj !== undefined ? rootOf(obj) : undefined;
    const imageSizer = root?.info.gvc?.imageSizer;
    const imageResolver = root?.info.gvc?.imageResolver;
    const mathRenderer = root?.info.gvc?.mathRenderer;
    const imageDpi = root !== undefined ? usershapeDpi(root.attrs) : undefined;
    // One stderr for the label: doInt's unterminated warning runs into the
    // next write, `in label of ...` included (agerr AGPREV).
    const stderr = labelStderr();
    const { label, rv } = makeHtmlLabelTo(content, { ...font, pencolor: getPenColor(obj), imageSizer, imageResolver, imageDpi, mathRenderer }, measurer, stderr);
    if (rv !== 0 && obj !== undefined) stderr.write(`${inLabelOf(obj)}\n`);
    stderr.flush();
    return label;
  }
  // Plain path: resolve \G \N \E \T \H \L against the owning object
  // BEFORE measuring, as C does (labels.c:169, escBackslash=0; the
  // formatting escapes \n \l \r are handled separately), then convert to
  // UTF-8 by the graph's charset (labels.c:170-177).
  if (obj === undefined) return makePlainLabel(substituteEntities(content), font, measurer);
  if (hasMathLabels(obj)) return makeMathLabel(content, font, measurer, obj); // ADR-0011
  const text = charsetToUTF8(substObj(content, obj, false), rootOf(obj));
  return makePlainLabel(text, font, measurer);
}

/**
 * A label for an attribute value read with its html flag, behind C's guard
 * `(str = agxget(obj, sym)) && str[0]`: `str` is the text, so an empty html
 * string `<>` fails it like `""` and makes no label. Otherwise
 * `make_label(obj, str, aghtmlstr(str), ...)`.
 * @see lib/common/utils.c:common_init_node (443), common_init_edge (517-545)
 */
export function makeValueLabel(
  raw: string | undefined,
  font: FontInfo,
  measurer: TextMeasurer,
  obj: GraphObj,
): TextlabelT | null {
  if (raw === undefined) return null;
  const isHtml = isHtmlValue(raw);
  const content = isHtml ? htmlValueContent(raw) : raw;
  if (content === '') return null; // str[0] == '\0'
  return makeAnyLabel(content, isHtml, font, measurer, obj);
}

/**
 * make_label's `switch (rv->charset)`: latin1ToUTF8 for `charset=latin1`,
 * htmlEntityUTF8 otherwise (`default: UTF8`, which Big-5 takes too).
 * @see lib/common/labels.c:make_label (170-177)
 */
function charsetToUTF8(str: string, g: Graph): string {
  return g.info.charset === CHAR_LATIN1 ? latin1ToUTF8(str) : htmlEntityUTF8(str, g);
}

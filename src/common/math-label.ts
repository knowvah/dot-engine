// SPDX-License-Identifier: EPL-2.0

/**
 * Labels with `labelformat=latex`: each line is a formula that the caller's
 * {@link MathRenderer} draws.
 *
 * @see docs/adr/0011-latex-math-in-labels.md
 */

import type { TextlabelT } from './types.js';
import type { TextMeasurer } from './textmeasure.js';
import type { TextSpan } from './emit-types.js';
import { ShapeKind } from './types.js';
import { Node } from '../model/node.js';
import type { Edge } from '../model/edge.js';
import { nodeShapeDesc } from './node-shape.js';
import { agerr, agerrorf, agwarningf } from './agerr.js';
import { emitOnce } from './emit-once.js';
import { escapesAsLatin1 } from './byte-string.js';
import { CHAR_LATIN1 } from './graph-init.js';
import type { GraphObj } from './subst.js';
import {
  aggetObj, buildLineSpan, inLabelOf, rootOf, textLabelOf, type FontInfo, type LabelLine,
} from './make-label.js';
import { splitMathSource } from './math-source.js';
import { drawMath, getGlobalMathRenderer, type MathDrawing, type MathRenderer } from './math-renderer.js';

const ATTRIBUTE = 'labelformat';
const LATEX = 'latex';
const TEXT_INVALID = 'Invalid LaTeX';
const TEXT_NO_RENDERER = 'Install a math renderer';

/** True if `obj` asks for math. Reports a value that is neither `latex` nor empty, once per
 * render: a default would repeat it for every object. */
function wantsMath(obj: GraphObj): boolean {
  const value = aggetObj(obj, ATTRIBUTE) ?? '';
  if (value === LATEX) return true;
  const message = `unknown ${ATTRIBUTE} "${value}" ignored`;
  if (value !== '' && emitOnce(message)) agwarningf(message);
  return false;
}

const isRecord = (obj: GraphObj): boolean =>
  obj instanceof Node && nodeShapeDesc(obj)?.kind === ShapeKind.SH_RECORD;

/** True if the plain labels of `obj` are math. A record node's never are; its own label warns. */
export function hasMathLabels(obj: GraphObj): boolean {
  return wantsMath(obj) && !isRecord(obj);
}

function warnNoEffect(obj: GraphObj, on: string): void {
  if (!wantsMath(obj)) return;
  agwarningf(`${ATTRIBUTE} has no effect on ${on}`);
  agerr('prev', inLabelOf(obj));
}

/** An HTML-like label has the `<MATH>` tag instead. */
export function warnMathOnHtml(obj: GraphObj): void {
  if (!isRecord(obj)) warnNoEffect(obj, 'HTML-like labels');
}

/** A record label uses `{`, `}` and `|` itself. */
export function warnMathOnRecord(obj: GraphObj): void {
  warnNoEffect(obj, 'record nodes');
}

/**
 * The span of a drawing. C puts the baseline of a line `fontsize` below its top and lets
 * `yoffset_centerline` correct that, so the offset can put it anywhere. The line is as high
 * as the drawing, but not lower than a line of text in the label's font.
 * @see lib/common/labels.c:emit_label
 */
function drawingSpan(line: LabelLine, m: MathDrawing, font: FontInfo, measurer: TextMeasurer): TextSpan {
  const strut = buildLineSpan({ text: 'x', just: line.just }, font, measurer);
  const textAscent = font.fontsize - strut.yoffset_centerline;
  const ascent = Math.max(textAscent, m.height - m.depth);
  const descent = Math.max(strut.size.y - textAscent, m.depth);
  return {
    ...strut,
    str: line.text,
    mathSvg: m.svg,
    size: { x: m.width, y: ascent + descent },
    yoffset_centerline: font.fontsize - ascent,
  };
}

/** True if a label of `e` holds a drawing. */
export function edgeDrawsMath(e: Edge): boolean {
  const labels = [e.info.label, e.info.xlabel, e.info.head_label, e.info.tail_label];
  return (labels as Array<TextlabelT | undefined>).some((lp) => lp?.u.kind === 'txt'
    && (lp.u.span as TextSpan[]).some((span) => span.mathSvg !== undefined));
}

/** What every line of one label shares. */
interface MathEnv { obj: GraphObj; font: FontInfo; measurer: TextMeasurer; renderer: MathRenderer }

function mathSpan(line: LabelLine, env: MathEnv): TextSpan {
  const { obj, font, measurer, renderer } = env;
  if (line.text.trim() === '') return buildLineSpan(line, font, measurer);
  const m = drawMath(renderer, line.text, { format: LATEX, fontsize: font.fontsize, display: true });
  if (!('error' in m)) return drawingSpan(line, m, font, measurer);
  agerrorf(`invalid LaTeX: ${m.error}`);
  agerr('prev', inLabelOf(obj));
  return buildLineSpan({ text: TEXT_INVALID, just: line.just }, font, measurer);
}

/** Make the label of `obj` whose value `content` is LaTeX. */
export function makeMathLabel(content: string, font: FontInfo, measurer: TextMeasurer, obj: GraphObj): TextlabelT {
  const root = rootOf(obj);
  const utf8 = root.info.charset === CHAR_LATIN1 ? escapesAsLatin1(content) : content;
  const { lines, text } = splitMathSource(utf8, obj);
  const renderer = root.info.gvc?.mathRenderer ?? getGlobalMathRenderer();
  if (renderer === null && lines.some((l) => l.text.trim() !== '')) {
    agerrorf('no math renderer: set one with setMathRenderer');
    agerr('prev', inLabelOf(obj));
    return textLabelOf(text, font, [buildLineSpan({ text: TEXT_NO_RENDERER, just: 'n' }, font, measurer)]);
  }
  const spans = lines.map((line) => (renderer === null
    ? buildLineSpan(line, font, measurer)
    : mathSpan(line, { obj, font, measurer, renderer })));
  return textLabelOf(text, font, spans);
}

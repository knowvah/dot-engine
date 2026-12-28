// SPDX-License-Identifier: EPL-2.0

/**
 * The drawing of a formula in the SVG output. Not in C.
 * @see docs/adr/0011-latex-math-in-labels.md (items 9 and 12)
 */

import type { Point } from '../model/geom.js';
import type { RenderJob } from '../gvc/job.js';
import type { TextSpan } from '../common/emit-types.js';
import { textFillAttrs } from './color-resolve.js';

/**
 * The attributes that make `currentColor` the label's colour. Text says nothing for black,
 * the initial fill; `color` is inherited from the page, so black is written.
 */
function mathColorAttrs(fontColor: string | null): string {
  const fill = textFillAttrs(fontColor);
  if (fill === '') return ' color="black"';
  return fill.replace(' fill=', ' color=').replace(' fill-opacity=', ' opacity=');
}

/** Left end of the drawing for a span placed at `x`, as `text-anchor` would. */
function leftOf(x: number, span: TextSpan): number {
  if (span.just === 'l') return x;
  return x - (span.just === 'r' ? span.size.x : span.size.x / 2);
}

/** Write the drawing `svg` of `span`, whose place is that of a text. */
export function svgMathspan(pos: Point, span: TextSpan, svg: string, job: RenderJob): void {
  job.write(`<g${mathColorAttrs(span.fontColor)} transform="translate(`);
  job.printDouble(leftOf(pos.x, span));
  job.write(' ');
  job.printDouble(-(pos.y + span.yoffset_centerline));
  job.write(`)">${svg}</g>\n`);
}

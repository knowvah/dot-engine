// SPDX-License-Identifier: EPL-2.0

/**
 * What gvrender_set_style does to an object's pen, and the test gvrender makes
 * before it draws with that pen.
 *
 * @see lib/gvc/gvrender.c:gvrender_set_style
 */

import { PenType } from '../gvc/context.js';
import { atof } from './scan-doubles.js';

/** @see lib/gvc/gvcjob.h:PENWIDTH_BOLD */
const PENWIDTH_BOLD = 2.0;

/** The pen each pen token sets. @see lib/gvc/gvrender.c:gvrender_set_style */
const PEN_OF_STYLE: ReadonlyMap<string, PenType> = new Map([
  ['solid', PenType.Solid],
  ['dashed', PenType.Dashed],
  ['dotted', PenType.Dotted],
  ['invis', PenType.None],
  ['invisible', PenType.None],
]);

/** The two pen fields a style list can change; `null` leaves the width alone. */
export interface StylePen {
  pen: PenType;
  /** Width from the last `bold` or `setlinewidth(N)`. */
  styleWidth: number | null;
}

/** The name C compares: parse_style stores a token's `(args)` after its NUL. */
export function styleName(token: string): string {
  const paren = token.indexOf('(');
  return paren < 0 ? token : token.slice(0, paren);
}

/** `atof` of a token's first argument, 0 without one. */
function firstArg(token: string): number {
  const paren = token.indexOf('(');
  return paren < 0 ? 0 : atof(token.slice(paren + 1));
}

/**
 * Applies one style token to `p`. C walks the list in order and each token
 * changes only the field it names, so the last pen token and the last width
 * token win: `dashed,solid` is solid, `dashed,bold` stays dashed.
 * @see lib/gvc/gvrender.c:gvrender_set_style
 */
export function applyPenToken(p: StylePen, token: string): void {
  const name = styleName(token);
  const pen = PEN_OF_STYLE.get(name);
  if (pen !== undefined) p.pen = pen;
  else if (name === 'bold') p.styleWidth = PENWIDTH_BOLD;
  else if (name === 'setlinewidth') p.styleWidth = firstArg(token);
}

/**
 * gvrender's test before an ellipse, polygon, beziercurve, polyline or
 * textspan: with no pen, nothing is drawn, the fill included.
 * @see lib/gvc/gvrender.c:gvrender_polygon (job->obj->pen != PEN_NONE)
 */
export function penDraws(job: { readonly obj: { readonly pen: PenType } | null }): boolean {
  return job.obj === null || job.obj.pen !== PenType.None;
}

// SPDX-License-Identifier: EPL-2.0
/**
 * The drawings of the `<MATH>` tags of one HTML-like label. Not in C.
 * @see docs/adr/0011-latex-math-in-labels.md (items 5, 12 and 14)
 */

import type { StderrLines } from './htmltable-attr-warn.js';
import type { DrawMath } from './htmltable-parse-state.js';
import {
  drawMath, getGlobalMathRenderer, invalidMath, NO_MATH_RENDERER, TEXT_INVALID, TEXT_NO_RENDERER, type MathRenderer,
} from './math-renderer.js';

/** Draws the formulas of a label, and knows if one of them failed. */
export interface TagMath {
  draw: DrawMath;
  failed: () => boolean;
}

/** {@link TagMath} with `own`, or else the global renderer; the reasons of failures go to `stderr`. */
export function tagMath(own: MathRenderer | null | undefined, stderr: StderrLines): TagMath {
  const renderer = own ?? getGlobalMathRenderer();
  let failed = false;
  const draw: DrawMath = (source, fontsize) => {
    if (renderer === null) {
      if (!failed) stderr.write(`Error: ${NO_MATH_RENDERER}\n`);
      failed = true;
      return TEXT_NO_RENDERER;
    }
    const m = drawMath(renderer, source, { format: 'latex', fontsize, display: false });
    if (!('error' in m)) return m;
    stderr.write(`Error: ${invalidMath(m.error)}\n`);
    failed = true;
    return TEXT_INVALID;
  };
  return { draw, failed: () => failed };
}

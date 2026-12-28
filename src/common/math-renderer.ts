// SPDX-License-Identifier: EPL-2.0

/**
 * The caller-supplied renderer of math in labels. Not in C: the one language
 * extension of the port.
 *
 * @see docs/adr/0011-latex-math-in-labels.md
 */

import { invalidArgType } from '../errors.js';

/** What a {@link MathRenderer} is asked to draw besides the source. */
export interface MathOptions {
  /** What the source is written in. Report an error for a value you do not know. */
  readonly format: 'latex';
  /** Font size of the label, in points. */
  readonly fontsize: number;
  /** True for display style, false for math inside a line of text. */
  readonly display: boolean;
}

/** A drawn formula. */
export interface MathDrawing {
  /** Width, in points. */
  width: number;
  /** Total height, in points. */
  height: number;
  /** The part of `height` below the baseline, in points. */
  depth: number;
  /**
   * Well-formed markup for the inside of a `<g>`: the origin is the left end of the baseline,
   * y points down, one unit is a point, it paints with `currentColor` and has no `id`s. It is
   * written to the SVG as it is, so it must be safe there whatever the source was.
   */
  svg: string;
}

/** A drawing, or why there is none. */
export type MathResult = MathDrawing | {
  /** The reason, for the error stream. */
  error: string;
};

/** Draws the math of labels. */
export interface MathRenderer {
  /** Draw `source`. Synchronous, because layout is. Reports bad input as `error`, not by throwing. */
  render(source: string, options: MathOptions): MathResult;
}

/** What a label shows in place of a formula that cannot be drawn. */
export const TEXT_INVALID = 'Invalid LaTeX';
/** What a label shows in place of a formula when there is no renderer. */
export const TEXT_NO_RENDERER = 'Install a math renderer';
/** The error stream's text for the latter. */
export const NO_MATH_RENDERER = 'no math renderer: set one with setMathRenderer';
/** The error stream's text for a formula refused for `reason`. */
export const invalidMath = (reason: string): string => `invalid LaTeX: ${reason}`;

let activeRenderer: MathRenderer | null = null;

/**
 * Argument check of every place that takes a renderer.
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `r` has no `render` function
 */
export function checkMathRenderer(r: unknown): void {
  if (typeof r !== 'object' || r === null || typeof (r as { render?: unknown }).render !== 'function') {
    throw invalidArgType('renderer', 'MathRenderer', r);
  }
}

/**
 * Register (or clear, with null) the renderer that draws the math of labels with
 * `labelformat=latex`. Without one, such a label says "Install a math renderer".
 * @throws TypeError `ERR_INVALID_ARG_TYPE` if `renderer` is neither a
 *   MathRenderer nor null
 */
export function setMathRenderer(renderer: MathRenderer | null): void {
  if (renderer !== null) checkMathRenderer(renderer);
  activeRenderer = renderer;
}

/** The renderer {@link setMathRenderer} registered, if any. */
export function getGlobalMathRenderer(): MathRenderer | null {
  return activeRenderer;
}

const isSize = (n: unknown): boolean => typeof n === 'number' && Number.isFinite(n) && n >= 0;

/** Ask `renderer` for a drawing; one without a usable size is an error. */
export function drawMath(renderer: MathRenderer, source: string, options: MathOptions): MathResult {
  const r = renderer.render(source, options);
  if ('error' in r) return r;
  // The depth is negative for a formula above the baseline, such as a minus sign.
  if (isSize(r.width) && isSize(r.height) && Number.isFinite(r.depth)) return r;
  return { error: 'the math renderer gave no usable size' };
}

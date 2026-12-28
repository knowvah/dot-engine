// SPDX-License-Identifier: EPL-2.0

/**
 * The math of dot-engine's labels, drawn by MathJax.
 * @see docs/adr/0011-latex-math-in-labels.md
 */

import type { MathOptions, MathRenderer, MathResult } from '@knowvah/dot-engine';
import { TeX } from '@mathjax/src/js/input/tex.js';
import type TexError from '@mathjax/src/js/input/tex/TexError.js';
import { SVG } from '@mathjax/src/js/output/svg.js';
import { HTMLHandler } from '@mathjax/src/js/handlers/html/HTMLHandler.js';
import { liteAdaptor, type LiteAdaptor } from '@mathjax/src/js/adaptors/liteAdaptor.js';
import type { LiteElement } from '@mathjax/src/js/adaptors/lite/Element.js';
import { MathJaxTexFont } from '@mathjax/mathjax-tex-font/js/svg.js';
import { safeMarkup } from './drawing.js';
import { MAX_SIZE_EM, MAX_SOURCE_LENGTH } from './limits.js';
import { PACKAGES } from './packages.js';

/** MathJax's drawings have this many units to the em. */
const UNITS_PER_EM = 1000;

/** The page that MathJax lays formulas out for: too wide for any to be broken into lines. */
const METRICS = { em: 16, ex: 8, containerWidth: 1e6 };

function toDrawing(svg: LiteElement, fontsize: number, adaptor: LiteAdaptor): MathResult {
  const viewBox = adaptor.getAttribute(svg, 'viewBox');
  if (!viewBox) return { error: 'a formula as wide as the page is not supported' };
  const [, top, width, height] = viewBox.split(' ').map(Number) as [number, number, number, number];
  if (Math.max(width, height) > MAX_SIZE_EM * UNITS_PER_EM) return { error: `larger than ${MAX_SIZE_EM} em` };
  const scale = fontsize / UNITS_PER_EM;
  const markup = adaptor.childNodes(svg).map((child) => safeMarkup(child, adaptor)).join('');
  return {
    width: width * scale,
    height: height * scale,
    depth: (top + height) * scale,
    svg: `<g transform="scale(${scale})">${markup}</g>`,
  };
}

function reasonOf(e: unknown): string {
  if (e instanceof RangeError) return 'nested too deeply';
  return e instanceof Error ? e.message : String(e);
}

/**
 * A renderer for `setMathRenderer` of dot-engine. It knows the base and AMS commands of
 * LaTeX, without links and definitions, and its SVG is safe whatever the source is.
 */
export function createMathRenderer(): MathRenderer {
  const adaptor = liteAdaptor();
  const input = new TeX<LiteElement, never, never>({
    packages: [...PACKAGES],
    ams: { multlineWidth: 'auto' }, // not that of the page
    // MathJax's TexError is not an Error.
    formatError: (_jax: unknown, e: TexError) => { throw new Error(e.message); },
  });
  const output = new SVG({ fontData: new MathJaxTexFont(), fontCache: 'none', linebreaks: { inline: false } });
  const document = new HTMLHandler(adaptor).create('', { InputJax: input, OutputJax: output });
  return {
    render(source: string, { format, fontsize, display }: MathOptions): MathResult {
      if (format !== 'latex') return { error: `unknown math format "${String(format)}"` };
      if (source.length > MAX_SOURCE_LENGTH) return { error: `longer than ${MAX_SOURCE_LENGTH} characters` };
      try {
        input.reset(); // the labels of earlier formulas
        const root = document.convert(source, { display, ...METRICS }) as LiteElement;
        return toDrawing(adaptor.tags(root, 'svg')[0]!, fontsize, adaptor);
      } catch (e) {
        return { error: reasonOf(e) };
      }
    },
  };
}

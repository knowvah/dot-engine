// SPDX-License-Identifier: EPL-2.0
/**
 * Pieces of an svg document that a pin compares with native graphviz. The
 * prologue before the graph's `<g>` differs by design: the generator comment
 * names this library, not graphviz, and the `<svg>` attributes wrap onto other
 * lines. So a pin compares the canvas size and everything from the graph's
 * `<g id="graph0"` on, as the walks do. Both helpers throw on a document that
 * lacks what they read, so a broken render cannot compare equal to another.
 */

const GRAPH0 = '<g id="graph0"';

/** The root `<svg>` element's canvas attributes. */
export interface SvgCanvas {
  width: string;
  height: string;
  viewBox: string;
}

/** The document from the root graph's `<g id="graph0"` to its end. */
export function svgFromGraph0(svg: string): string {
  const at = svg.indexOf(GRAPH0);
  if (at < 0) throw new Error('svg has no <g id="graph0"');
  return svg.slice(at);
}

/** The root `<svg>` element's `width`, `height` and `viewBox` values. */
export function svgCanvas(svg: string): SvgCanvas {
  const open = /<svg\b[^>]*>/.exec(svg)?.[0];
  if (open === undefined) throw new Error('svg has no <svg> element');
  const attr = (name: string): string => {
    const value = new RegExp(`\\b${name}="([^"]*)"`).exec(open)?.[1];
    if (value === undefined) throw new Error(`<svg> has no ${name} attribute`);
    return value;
  };
  return { width: attr('width'), height: attr('height'), viewBox: attr('viewBox') };
}

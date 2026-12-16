// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import { svgCanvas, svgFromGraph0 } from './svg-body.js';

const DOC = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg width="62pt" height="116pt"
 viewBox="0.00 0.00 62.00 116.00" xmlns="http://www.w3.org/2000/svg">
<g id="graph0" class="graph">
</g>
</svg>
`;

describe('svgFromGraph0', () => {
  it('returns the document from <g id="graph0" on', () => {
    expect(svgFromGraph0(DOC)).toBe('<g id="graph0" class="graph">\n</g>\n</svg>\n');
  });

  it('throws on a document with no graph0 group', () => {
    expect(() => svgFromGraph0('<svg width="1pt"></svg>')).toThrow('svg has no <g id="graph0"');
  });
});

describe('svgCanvas', () => {
  it('reads width, height and viewBox across wrapped lines', () => {
    expect(svgCanvas(DOC)).toEqual({ width: '62pt', height: '116pt', viewBox: '0.00 0.00 62.00 116.00' });
  });

  it('throws on a document with no <svg> element', () => {
    expect(() => svgCanvas('')).toThrow('svg has no <svg> element');
  });

  it('throws on an <svg> that lacks an attribute', () => {
    expect(() => svgCanvas('<svg width="1pt" height="2pt">')).toThrow('<svg> has no viewBox attribute');
  });
});

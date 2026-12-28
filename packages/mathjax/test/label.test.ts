// SPDX-License-Identifier: EPL-2.0
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setMathRenderer } from '../../../src/index.js';
import { renderStderr } from '../../../test/helpers/stderr.js';
import { createMathRenderer } from '../src/index.js';

const INVALID = 'Invalid LaTeX';

/** The SVG and the error stream of a node with `label`. */
function node(label: string, name = 'n'): { svg: string; stderr: string } {
  const { stdout, stderr, error } = renderStderr(
    `digraph { ${name} [labelformat=latex, label="${label}"] }`, 'dot', 'svg',
  );
  expect(error).toBeNull();
  return { svg: stdout, stderr };
}

describe('labels of dot-engine', () => {
  beforeEach(() => { setMathRenderer(createMathRenderer()); });
  afterEach(() => { setMathRenderer(null); });

  it('are drawn', () => {
    const { svg, stderr } = node(String.raw`\Gamma = \frac{a}{b}`);
    expect(stderr).toBe('');
    expect(svg).toMatch(/<g color="black" transform="translate\([^)]*\)"><g transform="scale\(0\.014\)">/);
    expect(svg).not.toContain(INVALID);
  });

  it('show a name as it is, whatever it holds', () => {
    // An underscore outside \text{} would be a subscript, and `\mmlToken` a command.
    const name = String.raw`a_b{}$&#%^~\\mmlToken`;
    const { svg, stderr } = node(String.raw`\N`, `"${name}"`);
    expect(stderr).toBe('');
    expect(svg).not.toContain(INVALID);
  });

  it('say what is wrong', () => {
    const { svg, stderr } = node(String.raw`\mmlToken{mi}[href='javascript:alert(1)']{y}`);
    expect(stderr).toBe('Error: invalid LaTeX: <a> is not allowed in a formula\nin label of node n\n');
    expect(svg).toContain(`>${INVALID}</text>`);
    expect(svg).not.toContain('javascript');
  });
});

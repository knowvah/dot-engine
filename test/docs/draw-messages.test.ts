// SPDX-License-Identifier: EPL-2.0
import { afterEach, describe, expect, it, vi } from 'vitest';
import { agseterrf, renderSvg } from '../../src/index.js';
import { drawWithMessages, splitMessages } from '../../docs-site/.vitepress/theme/draw-messages.js';

const draw = (source: string) => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  return drawWithMessages({ renderSvg, agseterrf }, source, 'dot');
};
afterEach(() => vi.restoreAllMocks());

describe('splitMessages', () => {
  it('keeps the lines that continue a message with it', () => {
    expect(splitMessages('Error: bad tag\n... x ...\nin label of node a\nWarning: other\n'))
      .toEqual(['Error: bad tag\n... x ...\nin label of node a', 'Warning: other']);
  });

  it('shows a repeated message once', () => {
    expect(splitMessages('Warning: same\nWarning: same\n')).toEqual(['Warning: same']);
  });

  it('is empty without messages', () => {
    expect(splitMessages('')).toEqual([]);
  });
});

describe('drawWithMessages', () => {
  it('gives the drawing and no messages when all is well', () => {
    const { svg, messages } = draw('digraph { a -> b }');
    expect(svg).toContain('<title>a&#45;&gt;b</title>');
    expect(messages).toEqual([]);
  });

  it('gives the drawing and the warning for an unknown shape', () => {
    const { svg, messages } = draw('digraph { a [shape=bx] }');
    expect(svg).toContain('<title>a</title>');
    expect(messages).toEqual(['Warning: using box for unknown shape bx']);
  });

  it('names the line of a syntax error, without the list of expected characters', () => {
    expect(draw('digraph {\n  a -> }'))
      .toEqual({ svg: null, messages: ["Error: syntax error in line 2 near '}'"] });
  });

  it('adds what the parser knows about a wrong edge operator', () => {
    expect(draw('graph { a -> b }')).toEqual({
      svg: null,
      messages: [
        "Error: syntax error in line 1 near '->'",
        "directed edge operator '->' is not allowed in an undirected graph; use '--'",
      ],
    });
  });

  it('still writes the messages to the console', () => {
    draw('digraph { a [shape=bx] }');
    expect(vi.mocked(console.warn).mock.calls).toEqual([['Warning: using box for unknown shape bx']]);
    draw('digraph { a -> }');
    expect(vi.mocked(console.error).mock.calls).toEqual([["Error: syntax error in line 1 near '}'"]]);
  });

  it('puts the previous message function back, also after an error', () => {
    const mine = () => {};
    const before = agseterrf(mine);
    draw('digraph { a -> }');
    expect(agseterrf(before)).toBe(mine);
  });
});

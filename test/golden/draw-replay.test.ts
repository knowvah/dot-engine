// SPDX-License-Identifier: EPL-2.0

/**
 * Golden inputs for init_xdot's replay of a graph's `_background` and `_draw_`
 * (122). No corpus input carries either attribute, so the survey and bytediff
 * never reach the replay. The inputs are hand-written: generated `_draw_`
 * opens with its own pen and fill and can never observe the state
 * emit_background leaves behind. Refs are native graphviz 16.1.3 captures
 * (`refs/draw-replay-*.svg`, `refs-xdot/draw-replay-*.xdot`).
 *
 * `draw-replay-both` holds both attributes: init_xdot reads `_background` first
 * and ignores `_draw_` when it is non-empty, so the ref replays `_background` only.
 * `draw-replay-a13` is known divergence A13: after a gradient `bgcolor` native
 * prints freed memory (`fill=""`) for the first op that has no fill of its own.
 * `draw-replay-style-order` walks gvrender_set_style's accumulation (follow-up 125).
 * `draw-replay-text-background` and `draw-replay-text-graph-draw` hold text ops (`T`).
 * 16.1.3's gvrender_textspan skips a text op with no span (lib/gvc/gvrender.c:389),
 * and only xdotBB builds one, under `neato -n` alone (lib/neatogen/neatoinit.c:560),
 * which the port does not have. So native draws no text for a `T` op here, and
 * neither does the port.
 *
 * @see lib/common/emit.c:init_xdot
 * @see lib/common/emit.c:emit_background
 * @see lib/common/emit.c:emit_xdot
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { parse, render, renderSvg } from '../../src/index.js';
import { compareSvg } from './compare.js';
import { compareXdot } from './compare-xdot.js';

const read = (p: string): string => readFileSync(new URL(p, import.meta.url), 'utf8');
const input = (id: string): string => read(`./inputs/${id}.dot`);
const svgRef = (id: string): string => read(`./refs/${id}.svg`);
const xdotRef = (id: string): string => read(`./refs-xdot/${id}.xdot`);

/** Native prints `fill=""` here (A13); the port prints the gradient's first stop. */
const FREED_FILL = '<polygon fill=""';
const MEANT_FILL = '<polygon fill="red"';

const EXACT_CASES = [
  'draw-replay-background',
  'draw-replay-graph-draw',
  'draw-replay-both',
  'draw-replay-style-order',
  'draw-replay-text-background',
  'draw-replay-text-graph-draw',
];
const A13_CASE = 'draw-replay-a13';

describe('init_xdot replay golden inputs', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(EXACT_CASES)('%s svg matches native', (id) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { pass, diffs } = compareSvg(renderSvg(input(id), 'dot'), svgRef(id), 'deterministic');
    expect(diffs.slice(0, 4)).toEqual([]);
    expect(pass).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  it.each([...EXACT_CASES, A13_CASE])('%s xdot matches native', (id) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(compareXdot(render(parse(input(id)), 'xdot'), xdotRef(id)).diffs).toEqual([]);
  });

  it('a13 svg: the colour C meant, where native prints freed memory', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const ref = svgRef(A13_CASE);
    // The ref must hold the freed read, or this case proves nothing.
    expect(ref).toContain(FREED_FILL);
    const { pass, diffs } = compareSvg(
      renderSvg(input(A13_CASE), 'dot'),
      ref.replaceAll(FREED_FILL, MEANT_FILL),
      'deterministic',
    );
    expect(diffs.slice(0, 4)).toEqual([]);
    expect(pass).toBe(true);
  });

  it('style ops change only the field a token names', () => {
    const svg = renderSvg(input('draw-replay-style-order'), 'dot');
    expect(svg).toContain('stroke-width="2" stroke-dasharray="5,2" points="0,-10 10,-20"');
    expect(svg).toContain('stroke="#0000ff" stroke-width="2" points="0,-20 10,-30"');
    expect(svg).toContain('stroke-width="3" stroke-dasharray="1,5" points="0,-40 10,-50"');
    // The invis pen draws nothing, and the next op's `dashed` keeps the width.
    expect(svg).not.toContain('points="0,-70 10,-80"');
    expect(svg).toContain('stroke-width="4" stroke-dasharray="5,2" points="0,-80 10,-90"');
    // Within one op, tokens apply in order: `bold` after `setlinewidth(3)` wins.
    expect(svg).toContain('stroke-width="2" stroke-dasharray="5,2" points="0,-90 10,-100"');
    expect(svg).toContain('stroke-width="5" stroke-dasharray="1,5" points="0,-100 10,-110"');
  });

  // gvrender_textspan returns on the NULL span; the colour and ellipse ops after it still replay.
  it('a `T` op with no span draws nothing, and the ops after it draw', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const svg = renderSvg(input('draw-replay-text-background'), 'dot');
    expect(svg).not.toContain('>hello<');
    expect(svg).not.toContain('>bye<');
    expect(svg.match(/<text /g)).toHaveLength(1);
    expect(svg).toContain('>a</text>');
    expect(svg).toContain('<ellipse fill="#00ff00" stroke="#ff0000" cx="30" cy="-30"');
    expect(warn).not.toHaveBeenCalled();
  });

  it('both: `_background` wins over `_draw_`', () => {
    const svg = renderSvg(input('draw-replay-both'), 'dot');
    expect(svg).toContain('stroke-dasharray="1,5" points="0,0 70,-70"');
    expect(svg).not.toContain('points="5,-5');
  });
});

// SPDX-License-Identifier: EPL-2.0

/**
 * graphviz `tests/2746.dot` (upstream #2746, fixed for 16.1.2 by `fbd49b34f`):
 * an edge label with fontsize 3.008e26 puts the ranks 7.35e26 points apart,
 * and `reallyroutespline` finds no split point for a two-point part its first
 * `splinefits` pass rejected. `Proutespline` returns -1, `routesplines_`
 * prints `in routesplines, Proutespline failed` and returns no points, the
 * edge keeps no spline, and `map_edge` prints `lost 00 1 edge` (rankdir=LR, so
 * `translate_drawing` visits every edge).
 *
 * The two error lines are the carried 16.1.2 oracle's stderr for
 * `dot -Tsvg tests/2746.dot`, captured 2026-12-02 with
 * GVBINDIR=/tmp/ghl1612-carried (exit 1, no output; kept in
 * plans/issue-302-routespline-fail/harness/native-2746-svg.err). Native's
 * first line is the lexer's `syntax ambiguity` warning, which names the input
 * file; the port names it `input`.
 *
 * Native writes no document after a layout error. The port renders anyway
 * (issue #299's ruling: as libgvc does after `gvLayoutJobs` fails), so a
 * document comes back.
 *
 * @see lib/pathplan/route.c:reallyroutespline (`if (maxi < 0) return -1;`)
 * @see lib/common/routespl.c:routesplines_ (`Proutespline failed`)
 * @see lib/common/postproc.c:map_edge (`lost %s %s edge`)
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderSvg } from '../../index.js';

/** tests/2746.dot, all 135 bytes. */
const DOT_2746 =
  'graph{graph[rankdir="LR"]0[shape="point"]1[height="83000000000"shape="point"]' +
  '00--1[fontsize=300800000000000000000000000label="e0000"]}\n';

const SYNTAX_WARNING =
  "Warning: syntax ambiguity - badly delimited number '300800000000000000000000000l'" +
  ' in line 1 of input splits into two tokens';

describe('tests/2746.dot: Proutespline fails, the edge is lost', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('transcribes tests/2746.dot byte for byte (135 bytes)', () => {
    expect(DOT_2746).toHaveLength(135);
  });

  it('prints native\'s two errors after the syntax warning and still renders', () => {
    const lines: string[] = [];
    const keep = (...args: unknown[]): void => { lines.push(String(args[0])); };
    vi.spyOn(console, 'error').mockImplementation(keep);
    vi.spyOn(console, 'warn').mockImplementation(keep);
    const svg = renderSvg(DOT_2746, 'dot');
    expect(lines).toEqual([
      SYNTAX_WARNING,
      'Error: in routesplines, Proutespline failed',
      'Error: lost 00 1 edge',
    ]);
    // All three nodes are drawn.
    for (const [id, name] of [['node1', '0'], ['node2', '1'], ['node3', '00']]) {
      expect(svg).toContain(`<g id="${id}" class="node">\n<title>${name}</title>`);
    }
    // The lost edge keeps its title and label but has no path.
    const edge = /<g id="edge1" class="edge">[\s\S]*?<\/g>/.exec(svg)?.[0] ?? '';
    expect(edge).toContain('<title>00&#45;&#45;1</title>');
    expect(edge).toContain('>e0000</text>');
    expect(edge).not.toContain('<path');
  });
});

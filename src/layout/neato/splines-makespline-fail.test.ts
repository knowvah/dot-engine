// SPDX-License-Identifier: EPL-2.0

/**
 * neato's `makeSpline` when `Proutespline` fails: C prints
 * `makeSpline: failed to make spline edge (t,h)` and returns before
 * `clip_and_install` and `addEdgeLabels`, so the edge keeps no spline
 * (neatosplines.c:560-563). The port's `routeSpline` reports that failure as
 * `[]` (issue #302).
 *
 * No known input makes `Proutespline` fail under neato, so `routeSpline` is
 * mocked to `[]`. The expected stderr is nevertheless native's: the carried
 * 16.1.2 oracle (GVBINDIR=/tmp/ghl1612-carried-all, 2026-12-02) run with a
 * libpathplan whose `Proutespline` returns -1 on entry
 * (plans/issue-302-routespline-fail/harness/t2/route-fail-inject.patch, loaded
 * through DYLD_LIBRARY_PATH; the `dot` binary and the neato plugin are the
 * oracle's own). Native exits 1 and writes no document; the port renders
 * (issue #299's ruling).
 *
 * Whether `lost t h edge` follows is `translate_drawing`'s doing
 * (postproc.c:147-164): it calls `map_edge` only when `Offset` or `Rankdir` is
 * non-zero. neato leaves `Rankdir` 0 and `spline_edges` shifts the layout so
 * that the bounding box starts at the origin, so:
 * - PLAIN: `Offset` is (0, 0), `translate_drawing` returns at once, no `lost`
 *   line;
 * - LABELLED: the root label sits below the drawing, `dotneato_postprocess`
 *   lowers `GD_bb.LL.y` by the label's height (postproc.c:660-661), `Offset.y`
 *   is non-zero and `map_edge` reports the edge.
 *
 * @see lib/neatogen/neatosplines.c:makeSpline
 * @see lib/common/postproc.c:translate_drawing
 * @see lib/common/postproc.c:map_edge
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderSvg } from '../../index.js';
import { parse } from '../../parser/index.js';
import { neatoLayout } from './index.js';
import { renderFormat } from '../../../test/helpers/render-format.js';
import { MAKESPLINE_FAILED_AB as MAKESPLINE_FAILED } from '../../../test/helpers/neato-diagnostics.js';

// C's Proutespline, switchable per test: `failFit` makes the port's
// routeSpline give the `[]` that stands for C's `Proutespline < 0`.
const pathplanStub = vi.hoisted(() => ({ failFit: false }));
vi.mock('../../pathplan/index.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../pathplan/index.js')>();
  return {
    ...actual,
    routeSpline: (...args: Parameters<typeof actual.routeSpline>) =>
      (pathplanStub.failFit ? [] : actual.routeSpline(...args)),
  };
});

const graphOf = (extra: string): string => `graph G {
  splines=true
  ${extra}
  a [pos="0,0!"]
  b [pos="2,0!"]
  c [pos="1,1.5!"]
  a -- b
}`;

const PLAIN = graphOf('');
const LABELLED = graphOf('label="L"');

const LOST = 'Error: lost a b edge';

/** Run `fn`, returning its result and every stderr line in order. */
function captured<T>(fn: () => T): [T, string[]] {
  const lines: string[] = [];
  const keep = (...args: unknown[]): void => { lines.push(String(args[0])); };
  vi.spyOn(console, 'error').mockImplementation(keep);
  vi.spyOn(console, 'warn').mockImplementation(keep);
  return [fn(), lines];
}

describe('neato makeSpline: Proutespline failure', () => {
  afterEach(() => {
    pathplanStub.failFit = false;
    vi.restoreAllMocks();
  });

  it('control: the fit succeeds, nothing is printed, the edge has a spline', () => {
    const [svg, lines] = captured(() => renderSvg(PLAIN, 'neato'));
    expect(lines).toEqual([]);
    expect(svg.match(/<path/g)).toHaveLength(1);
  });

  it('prints C\'s error and installs no spline (Offset zero: no lost-edge line)', () => {
    pathplanStub.failFit = true;
    const [svg, lines] = captured(() => renderSvg(PLAIN, 'neato'));
    expect(lines).toEqual([MAKESPLINE_FAILED]);
    expect(svg).toContain('<svg');
    expect(svg).not.toContain('<path');
  });

  it('names two nameless ends as agnameof\'s one buffer does', () => {
    pathplanStub.failFit = true;
    const src = PLAIN.replace('a [', '"%x" [').replace('b [', '"%y" [').replace('a -- b', '"%x" -- "%y"');
    const [, lines] = captured(() => renderSvg(src, 'neato'));
    expect(lines).toEqual(['Error: makeSpline: failed to make spline edge (%3,%3)']);
  });

  it('a root label makes Offset non-zero, so map_edge reports the lost edge', () => {
    pathplanStub.failFit = true;
    const [svg, lines] = captured(() => renderSvg(LABELLED, 'neato'));
    expect(lines).toEqual([MAKESPLINE_FAILED, LOST]);
    expect(svg).not.toContain('<path');
  });

  it('leaves ED_spl unset on the edge', () => {
    pathplanStub.failFit = true;
    const g = parse(PLAIN);
    captured(() => neatoLayout(g));
    expect(g.edges).toHaveLength(1);
    expect(g.edges[0]!.info.spl ?? null).toBeNull();
  });

  // Native writes no document after the error (#299), so these follow the C
  // writers for an edge whose ED_spl is NULL, as 16.1.1 wrote them.
  it('plain: the edge line keeps only its style and colour (output.c:write_plain)', () => {
    pathplanStub.failFit = true;
    const [out] = captured(() => renderFormat(parse(PLAIN), 'plain', 'neato'));
    // C prints "edge t h n points" only inside `if (ED_spl(e))`; the style
    // and colour are printed for every edge.
    expect(out.split('\n').slice(4, 6)).toEqual([' solid black', 'stop']);
  });

  it.each(['dot', 'xdot'])('%s: the edge gets no pos and no _draw_ (output.c:attach_attrs)', (format) => {
    pathplanStub.failFit = true;
    const [out] = captured(() => renderFormat(parse(PLAIN), format, 'neato'));
    expect(out).toContain('\ta -- b;\n}');
  });

  it('json: the edge object has no pos and no _draw_', () => {
    pathplanStub.failFit = true;
    const [out] = captured(() => renderFormat(parse(PLAIN), 'json', 'neato'));
    const edges = (JSON.parse(out) as { edges: Record<string, unknown>[] }).edges;
    expect(edges).toHaveLength(1);
    expect(edges[0]!['pos']).toBeUndefined();
    expect(edges[0]!['_draw_']).toBeUndefined();
  });
});

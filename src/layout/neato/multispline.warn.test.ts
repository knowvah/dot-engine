// SPDX-License-Identifier: EPL-2.0

/**
 * "Could not create control points for multiple spline for edge (t,h)"
 * warnings from genroute. Native prints these through agwarningf (stderr
 * "Warning: " prefix). No known input reaches any of its five sites, so each
 * failure is injected. Sites 1 (corridor) and 3 (member corridor) are
 * `Pshortestpath < 0`. Inputs reached them until graphviz!5265 (#450), which
 * accepts an end point that a rounding error puts outside; `shortestPath` is
 * now mocked to return null for one call. Sites 2 and 5 are
 * `Proutespline < 0`, which the port's `routeSpline` reports as `[]` (issue
 * #302), so `routeSpline` is mocked to `[]` (C's
 * failure). A throw from `routeSpline` is a port fault: C has no catch, and
 * since #318 AD-4 neither `routeMember` nor `makeSpline`'s port does, so it
 * surfaces as InternalError with no C message. Site 4 (mkCtrlPts returns null) needs a
 * degenerate triangle corridor that no known input provokes, so it has no
 * test.
 *
 * Every expected C message and path is native's (a throw is the port's own
 * fault, above): the carried 16.1.3 oracle
 * (GVBINDIR=/tmp/ghl1613-carried-all, 2026-12-24), for the injected cases with
 * a libpathplan that fails the same call. Sites 1 and 3:
 * `M450_FAIL_PSHORTESTPATH=<call>` and
 * plans/issue-450-pathplan-rounding/harness/t3/pshortestpath-fail-inject.patch.
 * Sites 2 and 5: `Proutespline` returns -1 on entry
 * (plans/issue-302-routespline-fail/harness/t2/route-fail-inject.patch).
 * After the warning genroute returns 1 and spline_edges_ falls through to
 * makeSpline for each edge of the group (neatosplines.c:681-696). makeSpline
 * does not call Pshortestpath, so it draws the edges of sites 1 and 3; at sites
 * 2 and 5 it fails the same way, and as PAIR's bounding box does not start at
 * the origin, map_edge then reports each lost edge.
 *
 * @see lib/neatogen/multispline.c:genroute
 * @see lib/neatogen/neatosplines.c:makeSpline
 */

import { describe, test, expect, vi, afterEach } from 'vitest';
import { InternalError, renderSvg } from '../../index.js';
import { routeSpline } from '../../pathplan/index.js';
import { shortestPath } from '../../pathplan/shortest.js';
import { failShortestPathCall } from '../../../test/helpers/fault-injection.js';
import { MAKESPLINE_FAILED_AB as MAKESPLINE_FAILED } from '../../../test/helpers/neato-diagnostics.js';

vi.mock('../../pathplan/index.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../pathplan/index.js')>();
  return { ...orig, routeSpline: vi.fn(orig.routeSpline) };
});

vi.mock('../../pathplan/shortest.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../pathplan/shortest.js')>();
  return { ...orig, shortestPath: vi.fn(orig.shortestPath) };
});

const PREFIX = 'Warning: Could not create control points for multiple spline for edge';

const MSG = 'Could not create control points';

afterEach(() => {
  // mockReset puts back the implementation vi.fn was created with (the real
  // function); restoreAllMocks alone leaves a mockImplementation in place.
  vi.mocked(routeSpline).mockReset();
  vi.mocked(shortestPath).mockReset();
  vi.restoreAllMocks();
});

interface Drawing {
  /** Every stderr line of one render, in order. */
  lines: string[];
  /** The `d` of every edge path, in order. */
  paths: string[];
}

function draw(dot: string, engine: string): Drawing {
  const lines: string[] = [];
  const keep = (...args: unknown[]): void => { lines.push(String(args[0])); };
  vi.spyOn(console, 'warn').mockImplementation(keep);
  vi.spyOn(console, 'error').mockImplementation(keep);
  const svg = renderSvg(dot, engine);
  return { lines, paths: [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]!) };
}

function stderr(dot: string, engine: string): string[] {
  return draw(dot, engine).lines;
}

function warnings(dot: string, engine: string): string[] {
  return stderr(dot, engine).filter((m) => m.includes(MSG));
}

// graphviz tests/2168_1.dot: a rounding error puts the sw port outside of its
// triangle. Pshortestpath failed on it (site 1) until graphviz!5265.
const DOT_2168_1 = `digraph {
  splines=true;
  node [width=0.78, height=0.53];
  node [peripheries=0];
  node1 -> node2:sw;
}`;

describe('genroute — control point warnings', () => {
  test('an end point that rounding puts outside is routed (tests/2168_1.dot)', () => {
    expect(draw(DOT_2168_1, 'neato')).toEqual({
      lines: [],
      paths: ['M53.67,-14.37C59.19,-10.87 65.41,-7.44 76.49,-4.6'],
    });
  });

  test('Pshortestpath failure warns with tail and head names (site 1)', () => {
    failShortestPathCall(vi.mocked(shortestPath), 1);
    expect(draw(DOT_2168_1, 'neato')).toEqual({
      lines: [`${PREFIX} (node1,node2)`],
      paths: ['M58.36,-16.99C65.14,-13.59 72.08,-10.1 77.48,-7.38'],
    });
  });

  test('a routable edge emits no such warning', () => {
    expect(warnings('graph G { a -- b }', 'neato')).toEqual([]);
  });

  const CORRIDOR = (extra: string, n: number): string => `graph G {
    layout=neato
    splines=true
    ${extra}
    node [shape=ellipse width=0.5 height=0.35]
    o1 [pos="-1,0!"]
    o2 [pos="5,0!"]
    o3 [pos="2,-1.2!"]
    a  [pos="0,0!"]
    b  [pos="4,0!"]
    m1 [pos="1.3,0.05!"]
    m2 [pos="2.7,-0.05!"]
    ${'a -- b\n'.repeat(n)}
  }`;

  /** A port fault under routeSpline (C has no counterpart). */
  const FORCED = new Error('forced');
  const THROWS = (): never => {
    throw FORCED;
  };
  /** C's `Proutespline < 0`. */
  const FAILS = (): never[] => [];

  /** Render expecting the throw to surface; returns what was printed first. */
  function stderrOfThrow(dot: string): string[] {
    let printed: string[] = [];
    let caught: unknown = null;
    try {
      printed = stderr(dot, 'neato');
    } catch (e) {
      caught = e;
      printed = [...vi.mocked(console.warn).mock.calls, ...vi.mocked(console.error).mock.calls]
        .map((args) => String(args[0]));
    }
    expect(caught).toBeInstanceOf(InternalError);
    expect((caught as InternalError).cause).toBe(FORCED);
    return printed;
  }

  test('Proutespline failure on a single corridor warns (site 2, [])', () => {
    vi.mocked(routeSpline).mockImplementation(FAILS);
    expect(stderr(CORRIDOR('concentrate=true', 3), 'neato')).toEqual([
      `${PREFIX} (a,b)`,
      MAKESPLINE_FAILED,
    ]);
  });

  test('a throw under routeSpline on a single corridor propagates, no C message (site 2)', () => {
    vi.mocked(routeSpline).mockImplementation(THROWS);
    expect(stderrOfThrow(CORRIDOR('concentrate=true', 3)).filter((m) => m.includes(MSG))).toEqual([]);
  });

  // Two parallel edges around an obstacle; the member corridor of the first
  // is routable, so genroute reaches its Proutespline (site 5).
  const PAIR = `graph G {
    layout=neato
    splines=true
    node [shape=ellipse width=0.5 height=0.35]
    a [pos="0,0!"] b [pos="3,3!"] c [pos="1.4,1.6!"] d [pos="4,0!"] e [pos="-1,3!"]
    a -- b
    a -- b
  }`;
  const LOST = 'Error: lost a b edge';

  /** PAIR's first member as genroute draws it, and any member as makeSpline does. */
  const MEMBER_0 = 'M104.25,-28.68C126.73,-46.51 171.56,-83.07 206.18,-117.71 240.7,-152.23 277.13,-196.92 294.89,-219.33';
  const FALLBACK = 'M104.18,-28.63C126.67,-46.47 171.54,-83.05 206.18,-117.71 240.72,-152.25 277.17,-196.97 294.95,-219.4';

  test('control: uninjected, PAIR routes both members', () => {
    expect(draw(PAIR, 'neato')).toEqual({
      lines: [],
      paths: [
        MEMBER_0,
        'M105.08,-27.25C134.43,-46.31 198.23,-88.53 216.79,-107.1 235.3,-125.62 277.34,-189.24 296.32,-218.5',
      ],
    });
  });

  // Call 1 is the group's corridor, calls 2 and 3 are its members'. A member that
  // was routed before the failure keeps that path, and gets makeSpline's as well.
  test.each([
    [2, [FALLBACK, FALLBACK]],
    [3, [MEMBER_0, FALLBACK, FALLBACK]],
  ])('Pshortestpath failure on a member corridor warns once (site 3, call %i)', (call, paths) => {
    failShortestPathCall(vi.mocked(shortestPath), call);
    expect(draw(PAIR, 'neato')).toEqual({ lines: [`${PREFIX} (a,b)`], paths });
  });

  test('a throw under routeSpline on a member corridor propagates, no C message (site 5)', () => {
    vi.mocked(routeSpline).mockImplementation(THROWS);
    expect(stderrOfThrow(PAIR)).toEqual([]);
  });

  test('a throw under routeSpline in makeSpline propagates, no C message', () => {
    // One edge: spline_edges_ routes it through makeSpline, not genroute.
    vi.mocked(routeSpline).mockImplementation(THROWS);
    expect(stderrOfThrow('graph G { splines=true; a -- b }')).toEqual([]);
    expect(vi.mocked(routeSpline)).toHaveBeenCalled();
  });

  test('Proutespline failure on a member corridor warns (site 5, [])', () => {
    vi.mocked(routeSpline).mockImplementation(FAILS);
    expect(stderr(PAIR, 'neato')).toEqual([
      `${PREFIX} (a,b)`,
      MAKESPLINE_FAILED,
      MAKESPLINE_FAILED,
      LOST,
      LOST,
    ]);
  });
});

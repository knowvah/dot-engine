// SPDX-License-Identifier: EPL-2.0

/**
 * "Could not create control points for multiple spline for edge (t,h)"
 * warnings from genroute. Native prints these through agwarningf (stderr
 * "Warning: " prefix). Site 1 (corridor Pshortestpath) and site 3 (member
 * Pshortestpath) occur natively on corpus-shaped input. Sites 2 and 5 are
 * `Proutespline < 0`, which the port's `routeSpline` reports as `[]` (issue
 * #302); no known input fails there, so `routeSpline` is mocked to `[]` (C's
 * failure). A throw from `routeSpline` is a port fault: C has no catch, and
 * since #318 AD-4 neither `routeMember` nor `makeSpline`'s port does, so it
 * surfaces as InternalError with no C message. Site 4 (mkCtrlPts returns null) needs a
 * degenerate triangle corridor that no known input provokes, so it has no
 * test.
 *
 * The site 2 and site 5 expectations are native's: the carried 16.1.2 oracle
 * (GVBINDIR=/tmp/ghl1612-carried-all, 2026-12-02) run with a libpathplan
 * whose `Proutespline` returns -1 on entry
 * (plans/issue-302-routespline-fail/harness/t2/route-fail-inject.patch).
 * That run also shows which fixture reaches which site: on PAIR, uninjected
 * native routes member 0 and fails member 1 at site 3 (it prints
 * `source point not in any triangle` first), and injected native fails
 * member 0 at site 5 with no such line. After the warning genroute returns 1
 * and spline_edges_ falls through to makeSpline for each edge of the group
 * (neatosplines.c:681-696), which fails the same way; PAIR's bounding box
 * does not start at the origin, so map_edge then reports each lost edge.
 * On the site 2 fixture injected native prints the warning and then traps in
 * genroute's `finish:` (`free(poly.ps)` on the corridor polygon it borrowed
 * from `trip`, filed as #351), so only the warning is compared there.
 *
 * @see lib/neatogen/multispline.c:genroute
 * @see lib/neatogen/neatosplines.c:makeSpline
 */

import { describe, test, expect, vi, afterEach } from 'vitest';
import { InternalError, renderSvg } from '../../index.js';
import { routeSpline } from '../../pathplan/index.js';
import { MAKESPLINE_FAILED_AB as MAKESPLINE_FAILED } from '../../../test/helpers/neato-diagnostics.js';

vi.mock('../../pathplan/index.js', async (importOriginal) => {
  const orig = await importOriginal<typeof import('../../pathplan/index.js')>();
  return { ...orig, routeSpline: vi.fn(orig.routeSpline) };
});

const PREFIX = 'Warning: Could not create control points for multiple spline for edge';

const MSG = 'Could not create control points';

afterEach(() => {
  // mockReset puts back the implementation vi.fn was created with (the real
  // routeSpline); restoreAllMocks alone leaves a mockImplementation in place.
  vi.mocked(routeSpline).mockReset();
  vi.restoreAllMocks();
});

/** Every stderr line of one render, in order. */
function stderr(dot: string, engine: string): string[] {
  const lines: string[] = [];
  const keep = (...args: unknown[]): void => { lines.push(String(args[0])); };
  vi.spyOn(console, 'warn').mockImplementation(keep);
  vi.spyOn(console, 'error').mockImplementation(keep);
  renderSvg(dot, engine);
  return lines;
}

function warnings(dot: string, engine: string): string[] {
  return stderr(dot, engine).filter((m) => m.includes(MSG));
}

// graphviz tests/2168_1.dot: the sw port lies outside the obstacle, so the
// destination point is in no triangle and Pshortestpath fails (site 1).
const DOT_2168_1 = `digraph {
  splines=true;
  node [width=0.78, height=0.53];
  node [peripheries=0];
  node1 -> node2:sw;
}`;

describe('genroute — control point warnings', () => {
  test('Pshortestpath failure warns with tail and head names (site 1)', () => {
    expect(warnings(DOT_2168_1, 'neato')).toEqual([
      `${PREFIX} (node1,node2)`,
    ]);
  });

  test('a routable edge emits no such warning', () => {
    expect(warnings('graph G { a -- b }', 'neato')).toEqual([]);
  });

  // Fixture from multispline.branch.test.ts; native
  // graphviz 16.1.0 prints exactly one warning, for (n3,n4) (site 3).
  test('member Pshortestpath failure warns once for the failing group (site 3)', () => {
    const dot = `graph G {
      layout=neato
      splines=true
      node [shape=ellipse width=0.5 height=0.35]
      n0 [pos="4.0,4.5!"]
      n1 [pos="1.5,3.0!"]
      n2 [pos="2.0,1.5!"]
      n3 [pos="6.0,4.5!"]
      n4 [pos="0.0,0.0!"]
      n5 [pos="4.0,2.0!"]
      n2 -- n5
      n2 -- n5
      n3 -- n4
      n3 -- n4
      n4 -- n1
      n4 -- n1
    }`;
    expect(warnings(dot, 'neato')).toEqual([`${PREFIX} (n3,n4)`]);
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
    // Code review: site 2 compares only the warning; native traps in genroute's
    // finish: (free on the borrowed trip polygon, #351). Revisit if #351 is
    // fixed upstream: extend to native's full stderr.
    vi.mocked(routeSpline).mockImplementation(FAILS);
    expect(warnings(CORRIDOR('concentrate=true', 3), 'neato')).toEqual([`${PREFIX} (a,b)`]);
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

  test('control: uninjected, PAIR fails its second member at Pshortestpath (site 3)', () => {
    expect(stderr(PAIR, 'neato')).toEqual([
      'source point not in any triangle',
      `${PREFIX} (a,b)`,
    ]);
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

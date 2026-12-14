// SPDX-License-Identifier: EPL-2.0
/**
 * The stderr of routespl.c's box router: every `agerrorf`/`agwarningf` of
 * `checkpath` and `routesplines_`, at C's site and with C's text (graphviz
 * 16.1.2, the oracle of ADR-0004).
 *
 * Where a native input reaches the site, the expected line is native's
 * (`tests/2723.dot` for the forward `illegal values`). Where none is known
 * (the two `LL coord > UR coord` errors, the reverse `illegal values`), the
 * expected text is C's format string applied to the values the C statements
 * compute for the given boxes; each such case says so.
 *
 * @see lib/common/routespl.c:checkpath
 * @see lib/common/routespl.c:routesplines_
 * @see lib/common/routespl.c:printpath
 */

import { afterEach, describe, it, expect, vi } from 'vitest';
import { makePort } from '../model/edgeInfo.js';
import type { Box, Point } from '../model/geom.js';
import { parse } from '../parser/index.js';
import type { Path } from './types.js';
import {
  checkPath, limitBoxes, routePolylines, routeSplines, setRouteDump,
} from './splines-routespl.js';
import { INIT_DELTA, LOOP_TRIES } from './splines-constants.js';
import { makePolyline } from '../pathplan/index.js';

// C's Proutespline and make_polyline, switchable per test: `failFit` makes
// the port's routeSpline give the `[]` that stands for C's `Proutespline < 0`
// (issue #302; the one native input known to fail there, tests/2746.dot, is
// pinned in layout/dot/proutespline-fail-2746.test.ts), `emptyPolyline` makes
// make_polyline give no points (the `spl.pn == 0` C guards against).
const pathplanStub = vi.hoisted(() => ({ failFit: false, emptyPolyline: false }));
vi.mock('../pathplan/index.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../pathplan/index.js')>();
  return {
    ...actual,
    routeSpline: (...args: Parameters<typeof actual.routeSpline>) =>
      (pathplanStub.failFit ? [] : actual.routeSpline(...args)),
    makePolyline: (...args: Parameters<typeof actual.makePolyline>) =>
      (pathplanStub.emptyPolyline ? [] : actual.makePolyline(...args)),
  };
});

/** A NORMAL edge as `beginpath` stores it in `P->data`. */
function realEdge(tail = 'a', head = 'b'): unknown {
  return { tail: { name: tail }, head: { name: head }, info: { edge_type: 0 } };
}

/** A VIRTUAL edge (edge_type 1) standing for `orig`, as class2/MAKEFWDEDGE make. */
function virtualEdge(orig: unknown): unknown {
  return { tail: { name: 'v0' }, head: { name: 'v1' }, info: { edge_type: 1, to_orig: orig } };
}

function box(llx: number, lly: number, urx: number, ury: number): Box {
  return { ll: { x: llx, y: lly }, ur: { x: urx, y: ury } };
}

/** An unconstrained path over `boxes` from `s` to `e`. */
function pathOver(boxes: Box[], s: [number, number], e: [number, number], data: unknown = realEdge()): Path {
  const start = makePort();
  start.p = { x: s[0], y: s[1] };
  const end = makePort();
  end.p = { x: e[0], y: e[1] };
  return { start, end, nbox: boxes.length, boxes, data };
}

/** Run `fn`, returning its result and every stderr line in order. */
function captured<T>(fn: () => T): [T, string[]] {
  const lines: string[] = [];
  const keep = (...args: unknown[]): void => { lines.push(String(args[0])); };
  vi.spyOn(console, 'error').mockImplementation(keep);
  vi.spyOn(console, 'warn').mockImplementation(keep);
  return [fn(), lines];
}

const PORTS_UNCONSTRAINED = (s: string, e: string): string[] => [
  `start port: ${s}, tangent angle: 0, not constrained`,
  `end port: ${e}, tangent angle: 0, not constrained`,
];

afterEach(() => {
  vi.restoreAllMocks();
  setRouteDump(null);
  pathplanStub.failFit = false;
  pathplanStub.emptyPolyline = false;
});

// ---------------------------------------------------------------------------
// checkpath: `box N has LL coord > UR coord` (#227). No native input is known
// to reach either site; the lines are C's format strings (routespl.c:619-631)
// followed by printpath's dump of the path as checkpath left it.
// ---------------------------------------------------------------------------

describe('checkPath reports a box whose LL is beyond its UR (#227)', () => {
  it('box 0: error, path dump, hard failure', () => {
    const pp = pathOver([box(10, 0, 0, 5), box(0, 5, 10, 9)], [1, 1], [2, 8]);
    const [failed, lines] = captured(() => checkPath(pp.nbox, pp.boxes, pp));
    expect(failed).toBe(true);
    expect(lines).toEqual([
      'Error: in checkpath, box 0 has LL coord > UR coord',
      '2 boxes:',
      '0 (10, 0), (0, 5)',
      '1 (0, 5), (10, 9)',
      ...PORTS_UNCONSTRAINED('(1, 1)', '(2, 8)'),
    ]);
  });

  it('box 0 inverted in y only', () => {
    const pp = pathOver([box(0, 5, 10, 0)], [1, 1], [2, 2]);
    const [failed, lines] = captured(() => checkPath(pp.nbox, pp.boxes, pp));
    expect(failed).toBe(true);
    expect(lines).toEqual([
      'Error: in checkpath, box 0 has LL coord > UR coord',
      '1 boxes:',
      '0 (0, 5), (10, 0)',
      ...PORTS_UNCONSTRAINED('(1, 1)', '(2, 2)'),
    ]);
  });

  it('box 1: the message carries bi + 1', () => {
    const pp = pathOver([box(0, 0, 10, 10), box(0, 20, 10, 10)], [1, 1], [2, 12]);
    const [failed, lines] = captured(() => checkPath(pp.nbox, pp.boxes, pp));
    expect(failed).toBe(true);
    expect(lines).toEqual([
      'Error: in checkpath, box 1 has LL coord > UR coord',
      '2 boxes:',
      '0 (0, 0), (10, 10)',
      '1 (0, 20), (10, 10)',
      ...PORTS_UNCONSTRAINED('(1, 1)', '(2, 12)'),
    ]);
  });

  it('box 2: the index is the compacted one, and the dump shows the stale slot', () => {
    // Four boxes; the second (0.005 tall) drops out of the degenerate filter,
    // so the inverted fourth box is box 2 of the compacted list. printpath
    // walks pp->nbox (4, never written back): slots 0-2 are the compacted
    // boxes and slot 3 is the stale struct copy of the old fourth box.
    const pp = pathOver(
      [box(0, 0, 10, 10), box(0, 10, 10, 10.005), box(0, 10, 10, 20), box(5, 30, 8, 20)],
      [1, 1], [6, 25],
    );
    const [failed, lines] = captured(() => checkPath(pp.nbox, pp.boxes, pp));
    expect(failed).toBe(true);
    expect(lines).toEqual([
      'Error: in checkpath, box 2 has LL coord > UR coord',
      '4 boxes:',
      '0 (0, 0), (10, 10)',
      '1 (0, 10), (10, 20)',
      '2 (5, 30), (8, 20)',
      '3 (5, 30), (8, 20)',
      ...PORTS_UNCONSTRAINED('(1, 1)', '(6, 25)'),
    ]);
  });
});

// ---------------------------------------------------------------------------
// routesplines_: `illegal values of prev %d and next %d, line %d` (#229).
// `line` is C's `__LINE__`: 340 in the forward loop and 374 in the reverse
// one on graphviz 16.1.2.
// ---------------------------------------------------------------------------

describe('routeSplines reports illegal prev/next (#229)', () => {
  /** The path of the lost `415 -- 407` group of tests/2723.dot, as
   *  routesplines_ receives it (the port's S1_INPUT stage dump). */
  function path2723(): Path {
    return pathOver(
      [box(-157, 284.4, 112, 302.4), box(-157, 297.4, 526, 302.4), box(299, 284.4, 526, 302.4)],
      [44, 284.4], [367, 284.4], realEdge('407', '415'),
    );
  }

  it('forward loop: native\'s line on tests/2723.dot', () => {
    const pp = path2723();
    const [ps, lines] = captured(() => routeSplines(pp));
    expect(ps).toBeNull();
    // Native 16.1.2 stderr, first line (carried oracle, `dot tests/2723.dot`).
    expect(lines).toEqual([
      'Error: in routesplines, illegal values of prev 1 and next 1, line 340',
    ]);
  });

  it('returns with the boxes still flipped, as C does', () => {
    // checkpath trims box 0 to y 302.4 and box 2 to ur.y 297.4; box 0 then
    // lies above box 1, so routesplines_ negates every y and returns from the
    // forward loop before the matching un-flip (routespl.c:297-305, :341).
    const pp = path2723();
    captured(() => routeSplines(pp));
    expect(pp.boxes.map((b) => [b.ll.y, b.ur.y])).toEqual([
      [-302.4, -302.4], [-302.4, -297.4], [-297.4, -284.4],
    ]);
  });

  it('reverse loop: C\'s text with line 374', () => {
    // No native input is known for this site. ll.y is 0, 10, 0, 0: no flip
    // (box 0 is not above box 1). The forward loop passes every box (box 2:
    // prev 1, next -1 because box 3's ll.y is not greater). The reverse loop
    // at box 2 reads prev from box 3 (not greater: 1) and next from box 1
    // (greater: 1), which is C's `!(prev == -1 && next == -1)` failure
    // (routespl.c:345-376).
    const pp = pathOver(
      [box(0, 0, 10, 10), box(0, 10, 30, 20), box(20, 0, 30, 10), box(30, 0, 40, 10)],
      [5, 5], [35, 5],
    );
    const [ps, lines] = captured(() => routeSplines(pp));
    expect(ps).toBeNull();
    expect(lines).toEqual([
      'Error: in routesplines, illegal values of prev 1 and next 1, line 374',
    ]);
  });
});

// ---------------------------------------------------------------------------
// routesplines_: the real edge behind `pp->data` (routespl.c:271-277), and
// the loop error (:308, :387-392). Native never prints either on the corpus
// (both guard invariants of the callers), so the lines are C's format strings.
// ---------------------------------------------------------------------------

const NO_NORMAL_EDGE = 'Error: in routesplines, cannot find NORMAL edge';

/** Two stacked boxes; the shortest path bends at box 0's corner (10, 10). */
function twoBoxPath(data: unknown): Path {
  return pathOver([box(0, 0, 10, 10), box(0, 10, 20, 20)], [2, 1], [18, 12], data);
}

describe('routeSplines resolves the real edge first', () => {
  it('no edge on the path: error, before checkpath runs', () => {
    // Box 0 is inverted: checkpath would report it, were it reached.
    const pp = pathOver([box(10, 0, 0, 5)], [1, 1], [2, 2], null);
    const [ps, lines] = captured(() => routeSplines(pp));
    expect(ps).toBeNull();
    expect(lines).toEqual([NO_NORMAL_EDGE]);
  });

  it('a virtual edge whose to_orig chain ends without a NORMAL edge', () => {
    const pp = twoBoxPath(virtualEdge(virtualEdge(undefined)));
    const [ps, lines] = captured(() => routePolylines(pp));
    expect(ps).toBeNull();
    expect(lines).toEqual([NO_NORMAL_EDGE]);
  });

  it('a virtual edge whose chain reaches a NORMAL edge routes as that edge does', () => {
    const [direct] = captured(() => routeSplines(twoBoxPath(realEdge())));
    const [viaChain, lines] = captured(
      () => routeSplines(twoBoxPath(virtualEdge(virtualEdge(realEdge())))),
    );
    expect(lines).toEqual([]);
    expect(direct).not.toBeNull();
    expect(direct![0]).toEqual({ x: 2, y: 1 });
    expect(direct![direct!.length - 1]).toEqual({ x: 18, y: 12 });
    expect(viaChain).toEqual(direct);
  });

  it('names the stage dump after the real edge, not the virtual one', () => {
    const seen: string[] = [];
    setRouteDump((stage, tail, head) => { seen.push(`${stage} ${tail}->${head}`); });
    captured(() => routeSplines(twoBoxPath(virtualEdge(realEdge('t', 'h')))));
    expect(seen).toEqual([
      'S1_INPUT t->h', 'S2_CHECKED t->h', 'S3_POLY t->h', 'S4_SPL t->h',
    ]);
  });
});

describe('routeSplines rejects a loop', () => {
  /** A NORMAL edge whose tail is its head. */
  function loopEdge(name: string): unknown {
    const n = { name };
    return { tail: n, head: n, info: { edge_type: 0 } };
  }

  it('error names the head node', () => {
    const [ps, lines] = captured(() => routeSplines(twoBoxPath(loopEdge('n7'))));
    expect(ps).toBeNull();
    expect(lines).toEqual(['Error: in routesplines, edge is a loop at n7']);
  });

  it('is found through the to_orig chain', () => {
    const [ps, lines] = captured(() => routePolylines(twoBoxPath(virtualEdge(loopEdge('x')))));
    expect(ps).toBeNull();
    expect(lines).toEqual(['Error: in routesplines, edge is a loop at x']);
  });

  it('returns after the flip and before the un-flip, as C does', () => {
    // Box 0 lies above box 1 (ll.y 10 > 0), so C negates every y first; the
    // loop branch then returns without restoring them (routespl.c:297-305,
    // :387-392).
    const pp = pathOver([box(0, 10, 10, 20), box(0, 0, 20, 10)], [2, 19], [18, 8], loopEdge('n'));
    captured(() => routeSplines(pp));
    expect(pp.boxes.map((b) => [b.ll.y, b.ur.y])).toEqual([[-20, -10], [-10, -0]]);
  });

  it('leaves unflipped boxes as checkpath left them', () => {
    const pp = twoBoxPath(loopEdge('n'));
    captured(() => routeSplines(pp));
    expect(pp.boxes.map((b) => [b.ll.y, b.ur.y])).toEqual([[0, 10], [10, 20]]);
  });
});

// ---------------------------------------------------------------------------
// routesplines_: `Proutespline failed` (routespl.c:443-448). C's Proutespline
// returns -1 when the fit fails; the port's signal is routeSpline's `[]`.
// ---------------------------------------------------------------------------

describe('routeSplines reports a failed spline fit', () => {
  it('prints C\'s error and returns null', () => {
    pathplanStub.failFit = true;
    const [ps, lines] = captured(() => routeSplines(twoBoxPath(realEdge())));
    expect(ps).toBeNull();
    expect(lines).toEqual(['Error: in routesplines, Proutespline failed']);
  });

  it('routepolylines never calls Proutespline', () => {
    pathplanStub.failFit = true;
    const [ps, lines] = captured(() => routePolylines(twoBoxPath(realEdge())));
    expect(lines).toEqual([]);
    // make_polyline of the shortest path (start, the corner, end).
    expect(ps).toEqual([
      { x: 2, y: 1 }, { x: 2, y: 1 }, { x: 10, y: 10 }, { x: 10, y: 10 }, { x: 10, y: 10 },
      { x: 18, y: 12 }, { x: 18, y: 12 },
    ]);
  });
});

// ---------------------------------------------------------------------------
// routesplines_: box-space reclaim (routespl.c:464-545).
// ---------------------------------------------------------------------------

const reclaimWarning = (tail: string, head: string): string =>
  `Warning: Unable to reclaim box space in spline routing for edge "${tail}" -> "${head}". ` +
  'Something is probably seriously wrong.';
const RECLAIM_WARNING = reclaimWarning('a', 'b');

/**
 * The path of `a:s -> b:n` in the aux graph of probe c276-reclaim (#276:
 * `{rank=same; a [height=40000000]; b [height=40000000]} a:s -> b:n ...`), as
 * routesplines_ receives it (the port's S1_INPUT stage dump). Native 16.1.2
 * prints RECLAIM_WARNING once for it.
 */
function reclaimPath(data?: unknown): Path {
  const pp = pathOver(
    [
      box(-1440000047, -98, -1439999999.1582627, -71),
      box(-1440000047, -108.6103515625, 1440000049, -98),
      box(-1440000047, -123.3896484375, -29.8, -108.6103515625),
      box(-1440000047, -134, 1440000049, -123.3896484375),
      box(1440000001.1582627, -161, 1440000049, -134),
    ],
    [-1440000000.1582627, -71], [1440000002.1582627, -161], data,
  );
  pp.start.theta = -Math.PI;
  pp.start.constrained = true;
  pp.end.theta = 0;
  pp.end.constrained = true;
  return pp;
}

/** Fresh copies of `boxes` with C's INITIAL_LLX / INITIAL_URX x-extents. */
function unlimited(boxes: Box[]): Box[] {
  return boxes.map((b) => box(Number.MAX_VALUE, b.ll.y, -Number.MAX_VALUE, b.ur.y));
}

const xExtent = (b: Box): [number, number] => [b.ll.x, b.ur.x];
const UNTOUCHED: [number, number] = [Number.MAX_VALUE, -Number.MAX_VALUE];

/**
 * All 15 limitBoxes passes run here, each sample through the software fma
 * (common/fma.ts); about 4 s under v8 coverage locally, more on CI runners.
 */
const SAMPLING_TIMEOUT_MS = 60_000;

describe('routeSplines warns when the limitBoxes loop cannot bound a box (#276)', () => {
  it('names two nameless ends as agnameof\'s one buffer does', () => {
    const e = parse('digraph g { "%x" -> "%y" }').edges[0]!;
    const [, lines] = captured(() => routeSplines(reclaimPath(e)));
    expect(lines).toEqual([reclaimWarning('%3', '%3')]);
  }, SAMPLING_TIMEOUT_MS);

  it('prints the warning once, then bounds the boxes with the shortest path', () => {
    const pp = reclaimPath();
    let pl: Point[] = [];
    setRouteDump((stage, _t, _h, payload) => {
      if (stage === 'S3_POLY') pl = (payload as { pl: Point[] }).pl;
    });
    const [ps, lines] = captured(() => routeSplines(pp));
    expect(lines).toEqual([RECLAIM_WARNING]);
    expect(ps).not.toBeNull();
    expect(ps!.length).toBe(7);

    // The premise: no pass of C's loop (delta 10, 20, ... over LOOP_TRIES
    // tries) samples the spline inside every box.
    const bySpline = unlimited(pp.boxes);
    for (let cnt = 0, delta = INIT_DELTA; cnt < LOOP_TRIES; cnt++, delta *= 2) {
      limitBoxes(bySpline, bySpline.length, ps!, ps!.length, delta);
    }
    const missed = bySpline.flatMap((b, bi) => (b.ll.x === Number.MAX_VALUE ? [bi] : []));
    expect(missed).toEqual([2, 3]);

    // The fallback: C samples make_polyline of the shortest path at
    // INIT_DELTA. A box the spline never reached holds exactly those extents.
    const polyspl = makePolyline(pl);
    const byPolyline = unlimited(pp.boxes);
    limitBoxes(byPolyline, byPolyline.length, polyspl, polyspl.length, INIT_DELTA);
    for (const bi of missed) {
      expect(xExtent(pp.boxes[bi])).toEqual(xExtent(byPolyline[bi]));
      expect(xExtent(pp.boxes[bi])).not.toEqual(UNTOUCHED);
    }
  }, SAMPLING_TIMEOUT_MS);

  it('does not warn when the first pass bounds every box', () => {
    const [ps, lines] = captured(() => routeSplines(twoBoxPath(realEdge())));
    expect(ps).not.toBeNull();
    expect(lines).toEqual([]);
  });

  it('an empty route is not trivially bounded: C\'s `spl.pn > 0`', () => {
    // make_polyline giving no points is not reachable from a real path; the
    // stub stands for it. C's is_horizontal/is_vertical start as `spl.pn >
    // 0`, so nothing is trivially bounded, every limitBoxes pass is a no-op,
    // the loop runs out, C warns, and the (again empty) fallback leaves the
    // boxes at their initial extents (routespl.c:471, :485, :509-545).
    pathplanStub.emptyPolyline = true;
    const pp = twoBoxPath(realEdge());
    const [ps, lines] = captured(() => routePolylines(pp));
    expect(ps).toEqual([]);
    expect(lines).toEqual([RECLAIM_WARNING]);
    expect(pp.boxes.map(xExtent)).toEqual([UNTOUCHED, UNTOUCHED]);
  });
});

// SPDX-License-Identifier: EPL-2.0
import { afterEach, describe, it, expect, vi } from 'vitest';
import { approxEqPt, evalBezier, updateBbBz } from './splines-geom.js';
import { newSpline, clipAndInstall } from './splines-clip.js';
import { routeSplines } from './splines-routespl.js';
import { MILLIPOINT } from './splines-constants.js';
import { Graph } from '../model/graph.js';
import { Node } from '../model/node.js';
import { Edge } from '../model/edge.js';
import { makeNodeInfo } from '../model/nodeInfo.js';
import { makePort, makeEdgeInfo } from '../model/edgeInfo.js';
import type { Path } from './types.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeNode(id: number): Node {
  const g = new Graph('g', 'directed');
  const n = new Node(id, `n${id}`, g);
  n.info = makeNodeInfo();
  n.info.coord = { x: 0, y: 0 };
  n.info.rw = 36;
  n.info.ht = 36;
  n.info.lw = 36;
  return n;
}

function makeEdge(tail: Node, head: Node): Edge {
  const tp = makePort();
  const hp = makePort();
  const e = new Edge(tail, head, 'e');
  e.info = makeEdgeInfo(tp, hp);
  return e;
}

// ---------------------------------------------------------------------------
// AC1: approxEqPt — same-point tolerance
// ---------------------------------------------------------------------------

describe('approxEqPt', () => {
  it('AC1a: returns true when distance is below tolerance', () => {
    const p = { x: 0, y: 0 };
    const q = { x: 0.0005, y: 0 };
    expect(approxEqPt(p, q, MILLIPOINT)).toBe(true);
  });

  it('AC1b: returns false when distance is above tolerance', () => {
    const p = { x: 0, y: 0 };
    const q = { x: 1, y: 0 };
    expect(approxEqPt(p, q, MILLIPOINT)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// AC2: evalBezier — midpoint of a horizontal cubic
// ---------------------------------------------------------------------------

describe('evalBezier', () => {
  it('AC2: midpoint of a straight horizontal cubic is the centre', () => {
    // A straight line from (0,0) to (12,0) expressed as a degenerate cubic
    const sp = [
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 8, y: 0 },
      { x: 12, y: 0 },
    ];
    const mid = evalBezier(sp, 0.5, null, null);
    expect(mid.x).toBeCloseTo(6, 5);
    expect(mid.y).toBeCloseTo(0, 5);
  });
});

// ---------------------------------------------------------------------------
// AC3: updateBbBz — expands bounding box correctly
// ---------------------------------------------------------------------------

describe('updateBbBz', () => {
  it('AC3: expands an empty bb to the refined curve extent, not the hull', () => {
    const bb = { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } };
    const cp = [
      { x: -5, y: -5 },
      { x: 10, y: 3 },
      { x: 7, y: 20 },
      { x: 2, y: 1 },
    ];
    updateBbBz(bb, cp);
    // C update_bb_bz adaptively refines to the actual curve, which stays well
    // inside the control hull (10,20): the curve never reaches x=10 or y=20.
    expect(bb.ll.x).toBe(-5);
    expect(bb.ll.y).toBe(-5);
    expect(bb.ur.x).toBeCloseTo(6.25, 2);
    expect(bb.ur.y).toBeCloseTo(10.15625, 4);
  });

  it('refines a wide curve for 10 levels and skips what is still unrefined', () => {
    const bb = { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } };
    updateBbBz(bb, [
      { x: 0, y: 0 },
      { x: 3e6, y: 1e6 },
      { x: -2e6, y: 5e5 },
      { x: 10, y: 7 },
    ]);
    // native 16.1.1 update_bb_bz (harness/native-bb.c of
    // plans/issue-150-update-bb-bz-limit)
    expect(bb.ll.x).toBe(-413400.40513363667);
    expect(bb.ll.y).toBe(0);
    expect(bb.ur.x).toBe(921725.5469250213);
    expect(bb.ur.y).toBe(577351.0327252895);
  });

  it('leaves the bb alone when no segment is refined within 10 levels', () => {
    const bb = { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } };
    updateBbBz(bb, [
      { x: 0, y: 0 },
      { x: -3e7, y: 1e8 },
      { x: 7e7, y: -2e7 },
      { x: 100, y: 5 },
    ]);
    // native 16.1.1 update_bb_bz (harness/native-bb.c of
    // plans/issue-150-update-bb-bz-limit)
    expect(bb.ll.x).toBe(0);
    expect(bb.ll.y).toBe(0);
    expect(bb.ur.x).toBe(0);
    expect(bb.ur.y).toBe(0);
  });

  it('returns on coordinates too large to ever refine', () => {
    // This curve hangs native 16.1.0 and the unbounded port: halving never
    // brings the control points within tolerance of the chord.
    const bb = { ll: { x: 0, y: 0 }, ur: { x: 0, y: 0 } };
    updateBbBz(bb, [
      { x: 0, y: 0 },
      { x: 1e17, y: 7e17 },
      { x: -1e17, y: 3e17 },
      { x: 5, y: 7 },
    ]);
    // native 16.1.1 update_bb_bz (harness/native-bb.c of
    // plans/issue-150-update-bb-bz-limit)
    expect(bb.ll.x).toBe(0);
    expect(bb.ll.y).toBe(0);
    expect(bb.ur.x).toBe(0);
    expect(bb.ur.y).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// AC4: newSpline — attaches a Bezier record to an edge's spl list
// ---------------------------------------------------------------------------

describe('newSpline', () => {
  it('AC4: creates spl on demand and returns a Bezier of the requested size', () => {
    const tail = makeNode(1);
    const head = makeNode(2);
    const e = makeEdge(tail, head);
    expect(e.info.spl == null).toBe(true);
    const bz = newSpline(e, 4);
    expect(e.info.spl).not.toBeNull();
    expect(e.info.spl!.list.length).toBe(1);
    expect(bz.list.length).toBe(4);
    expect(bz.size).toBe(4);
  });

  it('AC4b: second call appends to existing spl list', () => {
    const tail = makeNode(1);
    const head = makeNode(2);
    const e = makeEdge(tail, head);
    newSpline(e, 4);
    newSpline(e, 7);
    expect(e.info.spl!.size).toBe(2);
    expect(e.info.spl!.list.length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// AC5: clipAndInstall — installs a straight-line spline (no clipping)
// ---------------------------------------------------------------------------

describe('clipAndInstall', () => {
  it('AC5: installs a 4-point bezier for a simple straight-line path', () => {
    const tail = makeNode(1);
    const head = makeNode(2);
    head.info.coord = { x: 100, y: 0 };
    const e = makeEdge(tail, head);
    const ps = [
      { x: 0, y: 0 }, { x: 33, y: 0 },
      { x: 67, y: 0 }, { x: 100, y: 0 },
    ];
    const info = { swapEnds: null, splineMerge: null, ignoreSwap: true, isOrtho: false };
    clipAndInstall(e, head, ps, 4, info);
    expect(e.info.spl).not.toBeNull();
    const bz = e.info.spl!.list[0];
    expect(bz.size).toBe(4);
    expect(bz.list[0]).toEqual({ x: 0, y: 0 });
    // Directed graph: clip_and_install arrow-clips the head end — the
    // path is shortened to the arrowhead BASE and the boundary point
    // becomes the arrow tip (spl.ep). @see lib/common/splines.c:arrow_clip
    expect(bz.eflag).toBe(1);
    expect(bz.ep).toEqual({ x: 100, y: 0 });
    expect(bz.list[3].y).toBe(0);
    expect(bz.list[3].x).toBeLessThan(100);
    expect(bz.list[3].x).toBeGreaterThan(85);
  });
});

// ---------------------------------------------------------------------------
// AC6: routeSplines — returns null for a degenerate (inverted) box
// ---------------------------------------------------------------------------

describe('routeSplines', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('AC6: returns null when the single box is degenerate (ll > ur)', () => {
    // A degenerate box (ll.x > ur.x) signals hard failure in checkPath, which
    // reports it and dumps the path. @see lib/common/routespl.c:checkpath
    const pp: Path = {
      start: makePort(),
      end: makePort(),
      boxes: [{ ll: { x: 10, y: 0 }, ur: { x: 5, y: 10 } }],
      nbox: 1,
      data: { tail: { name: 'a' }, head: { name: 'b' }, info: { edge_type: 0 } },
    };
    const err = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const result = routeSplines(pp);
    expect(result).toBeNull();
    expect(err.mock.calls.map((call) => String(call[0]))).toEqual([
      'Error: in checkpath, box 0 has LL coord > UR coord',
      '1 boxes:',
      '0 (10, 0), (5, 10)',
      'start port: (0, 0), tangent angle: 0, not constrained',
      'end port: (0, 0), tangent angle: 0, not constrained',
    ]);
  });
});

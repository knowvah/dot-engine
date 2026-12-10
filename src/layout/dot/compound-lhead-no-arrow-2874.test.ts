// SPDX-License-Identifier: EPL-2.0
//
// Upstream issue 2874, `test_2874` (tests/test_regression.py, graphviz
// 16.1.2): `lhead` on an edge without arrowheads. Before upstream 2ffee4000,
// `makeCompoundEdge`'s `lhead` block assumed an arrowhead in two places and
// asserted it; a build without assertions clipped against the zeroed
// placeholder end point instead:
//
//   1. no Bezier segment crosses the head cluster box: it clipped to the head
//      arrow end point `bez->ep`. 16.1.2 does that only when `bez->eflag`, and
//      leaves `endi` at the last control point otherwise.
//   2. the spline starts inside the head cluster box: it clipped against the
//      tail arrow end point `bez->sp`. 16.1.2 does that only when
//      `bez->sflag`, and leaves the head unclipped otherwise.
//
// Upstream's test renders two inline sources, one per case, and checks only
// that dot does not abort. They are not corpus files, so they are pinned here.
//
// This is a pin, not a red test. The port already had both guards
// (`clipHeadNormal`: `endi === size - 1 && bez.eflag`; `applyHeadClip`:
// `bez.sflag && !inBoxf(bez.sp, bb)`) and drew both sources as native 16.1.2
// does before issue #298, which only confirmed it. Removing either guard makes
// the matching "takes the 16.1.2 branch" test below fail, and the matching
// direct test of the guard at the end of the file.
//
// NATIVE_*_PLAIN are native 16.1.2 carried's stdout; stderr is empty on both:
//   GVBINDIR=/tmp/ghl1612-carried \
//     ~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot -Tplain <source>
// In both the spline equals the one the same source draws without `lhead`:
// the fix leaves the spline as it is.
// @see https://gitlab.com/graphviz/graphviz/-/issues/2874
// @see lib/dotgen/compound.c:makeCompoundEdge
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { Edge } from '../../model/edge.js';
import type { Bezier, Box, Point } from '../../model/geom.js';
import { Graph } from '../../model/graph.js';
import { Node } from '../../model/node.js';
import { makeNodeInfo } from '../../model/nodeInfo.js';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import { boxIntersectf, inBoxf, splineIntersectf } from './compound-clip.js';
import { applyHeadClip, clipHeadNormal } from './compound.js';

// The three geometry tests `makeCompoundEdge` branches on, wrapped so a render
// through the public pipeline shows which branch it took. Each still runs the
// real function.
vi.mock('./compound-clip.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./compound-clip.js')>();
  return {
    ...actual,
    inBoxf: vi.fn(actual.inBoxf),
    splineIntersectf: vi.fn(actual.splineIntersectf),
    boxIntersectf: vi.fn(actual.boxIntersectf),
  };
});

/** `test_2874` source 1: no head arrow, and the spline never crosses the head cluster box. */
const SRC_NO_CROSSING =
  'digraph { compound=true; margin=10; A;' +
  ' subgraph cluster_0 { margin=0; B [height=5, shape=box]; }' +
  ' A -> B [dir=none, lhead=cluster_0]; }';

/** `test_2874` source 2: no tail arrow, and the spline starts inside the head cluster box. */
const SRC_STARTS_INSIDE =
  'digraph { compound=true; rankdir=LR; A [height=5];' +
  ' subgraph cluster_0 { B; }' +
  ' A -> B [dir=none, lhead=cluster_0, tailport=ne, constraint=false]; }';

const NATIVE_NO_CROSSING_PLAIN = `graph 1 0.97222 6.1111
node A 0.48611 5.8611 0.75 0.5 A solid ellipse black lightgrey
node B 0.48611 2.6111 0.75 5 B solid box black lightgrey
edge A B 4 0.48611 5.605 0.48611 5.4777 0.48611 5.3076 0.48611 5.1129 solid black
stop
`;

const NATIVE_STARTS_INSIDE_PLAIN = `graph 1 1.2642 5.9722
node A 0.59722 2.5 0.75 5 A solid ellipse black lightgrey
node B 0.59722 5.5 0.75 0.5 B solid ellipse black lightgrey
edge A B 4 0.73342 5.2638 1.0219 4.7617 1.6171 3.5338 0.97098 2.8876 solid black
stop
`;

/** The result of every call a spied function saw, in call order. */
function results<A extends unknown[], R>(fn: (...args: A) => R): R[] {
  return vi.mocked(fn).mock.results.map((r) => r.value as R);
}

function renderPlain(src: string): string {
  return render(parse(src), 'plain', { engine: 'dot' });
}

describe('upstream 2874: lhead without arrowheads renders as native 16.1.2 does', () => {
  let stderr: MockInstance<typeof console.error>;

  beforeEach(() => {
    vi.clearAllMocks();
    // Code review: "nothing is printed" spies only console.error; warning-level
    // agerr lines go to console.warn (agerr.ts:117). Revisit if
    // makeCompoundEdge or compound-clip gains an agwarningf call.
    // Code review: console.error is silenced for the whole describe but asserted
    // only in the test.each cases. Revisit if the branch-pin tests start
    // rendering sources that could print.
    stderr = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    stderr.mockRestore();
  });

  test.each([
    ['no head arrow, no crossing', SRC_NO_CROSSING, NATIVE_NO_CROSSING_PLAIN],
    ['no tail arrow, starts inside', SRC_STARTS_INSIDE, NATIVE_STARTS_INSIDE_PLAIN],
  ])('%s: -Tplain equals native and nothing is printed', (_case, src, native) => {
    expect(renderPlain(src)).toBe(native);
    expect(stderr).not.toHaveBeenCalled();
  });

  test('no head arrow, no crossing: takes the 16.1.2 branch of clipHeadNormal', () => {
    renderPlain(SRC_NO_CROSSING);
    // The head is in its cluster box and the spline starts outside it, so the
    // scan of clipHeadNormal runs: one segment, which does not cross the box.
    expect(results(inBoxf)).toEqual([true, false]);
    expect(results(splineIntersectf)).toEqual([false]);
    // `endi == size - 1` with `eflag` false: `bez->ep` is not clipped.
    expect(boxIntersectf).not.toHaveBeenCalled();
  });

  test('no tail arrow, starts inside: takes the 16.1.2 branch of applyHeadClip', () => {
    renderPlain(SRC_STARTS_INSIDE);
    // The head is in its cluster box and so is the spline's first point. C
    // then tests the tail node (outside: no `tail is inside head cluster`
    // warning, #318). With `sflag` false, `bez->sp` is never tested against
    // the box (that would be a fourth inBoxf call) and the head is left
    // unclipped.
    expect(results(inBoxf)).toEqual([true, true, false]);
    expect(splineIntersectf).not.toHaveBeenCalled();
    expect(boxIntersectf).not.toHaveBeenCalled();
  });
});

// The two guards, called directly on a hand-built spline. The renders above
// show that upstream's two sources reach these branches; these show what each
// guard does there, without depending on the order makeCompoundEdge calls the
// box tests in. Each has a contrast case with the flag set, which takes the
// clip the guard holds back.
describe('upstream 2874: the eflag and sflag guards, called directly', () => {
  /** The head cluster box. The zeroed placeholder end point (0, 0) is outside it. */
  const BB: Box = { ll: { x: 10, y: 10 }, ur: { x: 100, y: 100 } };
  const PLACEHOLDER: Point = { x: 0, y: 0 };
  /** One segment that never touches BB. */
  const OUTSIDE: Point[] = [
    { x: 150, y: 150 }, { x: 160, y: 150 }, { x: 170, y: 150 }, { x: 180, y: 150 },
  ];
  /** One segment that lies inside BB. */
  const INSIDE: Point[] = [
    { x: 50, y: 50 }, { x: 60, y: 50 }, { x: 70, y: 50 }, { x: 80, y: 50 },
  ];

  function makeEdge(): Edge {
    const g = new Graph('g', 'directed');
    const tail = new Node(0, 'tail', g);
    tail.info = makeNodeInfo();
    const head = new Node(1, 'head', g);
    head.info = makeNodeInfo();
    return new Edge(tail, head, '');
  }

  /** A clip state over one segment, as makeCompoundEdge builds it. */
  function makeState(pts: Point[], flags: Pick<Bezier, 'sflag' | 'eflag' | 'sp' | 'ep'>) {
    const bez: Bezier = { list: pts.map((p) => ({ ...p })), size: pts.length, ...flags };
    return { e: makeEdge(), bez, size: pts.length, endi: 0, starti: 0 };
  }

  test('clipHeadNormal, no crossing, no head arrow: bez.ep is left alone', () => {
    const state = makeState(OUTSIDE, { sflag: 0, eflag: 0, sp: PLACEHOLDER, ep: PLACEHOLDER });
    clipHeadNormal(state, BB);
    expect(state.endi).toBe(OUTSIDE.length - 1);
    expect(state.bez.ep).toEqual(PLACEHOLDER);
    expect(state.bez.list).toEqual(OUTSIDE);
  });

  test('clipHeadNormal, no crossing, head arrow: bez.ep is clipped to the box', () => {
    const ep: Point = { x: 50, y: 50 };
    const state = makeState(OUTSIDE, { sflag: 0, eflag: 1, sp: PLACEHOLDER, ep });
    clipHeadNormal(state, BB);
    expect(state.endi).toBe(OUTSIDE.length - 1);
    expect(state.bez.ep).toEqual({ x: 100, y: 88 });
    expect(state.bez.list).toEqual(OUTSIDE);
  });

  test('applyHeadClip, starts inside, no tail arrow: the head is left unclipped', () => {
    const state = makeState(INSIDE, { sflag: 0, eflag: 0, sp: PLACEHOLDER, ep: PLACEHOLDER });
    expect(applyHeadClip(state, BB)).toBe(false);
    expect(state.endi).toBe(0);
    expect(state.bez.list).toEqual(INSIDE);
  });

  test('applyHeadClip, starts inside, tail arrow outside: the head is clipped', () => {
    const state = makeState(INSIDE, { sflag: 1, eflag: 0, sp: PLACEHOLDER, ep: PLACEHOLDER });
    expect(applyHeadClip(state, BB)).toBe(true);
    expect(state.endi).toBe(3);
    expect(state.bez.list[3]).toEqual({ x: 10, y: 10 });
  });
});

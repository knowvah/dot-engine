// SPDX-License-Identifier: EPL-2.0

/**
 * resolvePort: a dynamic (`_`) port resolves to the exposed side whose face is
 * nearest the other endpoint, then re-runs compassPort. Verified against C
 * graphviz 15.0.0 (lib/common/shapes.c:closestSide:4248, resolvePort:4322).
 *
 * concSlope: the two fallbacks graphviz 16.1.2 gives conc_slope for a node
 * with no in edges or no out edges (upstream #2764).
 *
 * @see lib/common/splines.c:resolvePort
 * @see lib/common/splines.c:conc_slope
 */

import { describe, it, expect } from 'vitest';
import { concSlope, resolvePort } from './splines-path-shared.js';
import { makePort } from '../model/edgeInfo.js';
import { makeNodeInfo } from '../model/nodeInfo.js';
import type { Edge } from '../model/edge.js';
import type { Node } from '../model/node.js';
import { TOP, BOTTOM, LEFT, RIGHT } from './splines-constants.js';

/** A 54×36 node at (x,y), rankdir=TB. */
function node(x: number, y: number) {
  const info = Object.assign(makeNodeInfo(), {
    coord: { x, y }, lw: 27, rw: 27, ht: 36,
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { info, root: { info: { rankdir: 0 } } } as any;
}

function dynaPort(side: number) {
  const p = makePort();
  p.dyna = true; p.side = side; p.bp = null;
  return p;
}

describe('resolvePort — dynamic ports', () => {
  it('picks the TOP face when the other endpoint is above', () => {
    const rv = resolvePort(node(0, 0), node(0, 100), dynaPort(TOP | BOTTOM));
    expect(rv.p).toEqual({ x: 0, y: 18 });
    expect(rv.side & TOP).toBe(TOP);
  });

  it('picks the BOTTOM face when the other endpoint is below', () => {
    const rv = resolvePort(node(0, 0), node(0, -100), dynaPort(TOP | BOTTOM));
    expect(rv.p).toEqual({ x: 0, y: -18 });
    expect(rv.side & BOTTOM).toBe(BOTTOM);
  });

  it('all sides exposed → center (null compass): port not pinned to a face', () => {
    const rv = resolvePort(node(0, 0), node(0, 100), dynaPort(TOP | BOTTOM | LEFT | RIGHT));
    expect(rv.defined).toBe(false);
  });
});

describe('resolvePort — non-dynamic passthrough', () => {
  it('returns a non-dyna port unchanged (same reference)', () => {
    const p = makePort();
    expect(resolvePort(node(0, 0), node(0, 100), p)).toBe(p);
  });
});

/**
 * A test double for a fast edge: concSlope reads only `tail` and `head` (and
 * their `info.coord`), so nothing else is built.
 */
const edge = (tail: Node, head: Node): Edge => ({ tail, head }) as unknown as Edge;

/**
 * `n` with fast in edges from `tails` and fast out edges to `heads`, as
 * conc_slope reads them (ND_in(n).list, ND_out(n).list). `null` leaves the
 * list absent, which the port counts as C's empty list.
 */
function withEdges(n: Node, tails: Node[] | null, heads: Node[] | null): Node {
  if (tails !== null) n.info.in = { list: tails.map((t) => edge(t, n)), size: tails.length };
  if (heads !== null) n.info.out = { list: heads.map((h) => edge(n, h)), size: heads.length };
  return n;
}

/**
 * The slot C's zapinlist leaves behind: NULL in C, `undefined` in the port
 * (src/layout/dot/fastgr.ts), past the list's `size`.
 */
const FREED_SLOT = undefined as unknown as Edge;

/**
 * The expected values are literals, computed outside the port from C's four
 * expressions with the platform libm (python3 `math.atan2`), so a misreading
 * of C that the port and a formula in this file shared would not pass.
 * @see lib/common/splines.c:conc_slope (16.1.2, 154365525 and fe5ff99a6)
 */
describe('concSlope (16.1.2 fallbacks)', () => {
  // The node conc_slope runs on, and the neighbours its sums read.
  const X = 135;
  const Y = 18.5;
  const TAILS: Array<[number, number]> = [[27, 164.5], [108, 91.5]];
  const HEADS: Array<[number, number]> = [[200, -40], [90, -55]];
  const tails = (): Node[] => TAILS.map(([x, y]) => node(x, y));
  const heads = (): Node[] => HEADS.map(([x, y]) => node(x, y));
  // splines.c:305-308 (cnt_in > 0): the mean tail x, the first tail's y.
  // atan2(18.5 - 164.5, 135 - (27 + 108) / 2)
  const M_IN = -1.1377372269569301;
  // splines.c:312-315 (cnt_out > 0): the mean head x, the first head's y.
  // atan2(-40 - 18.5, (200 + 90) / 2 - 135)
  const M_OUT = -1.4014925486391092;
  // splines.c:310 (cnt_in == 0, fe5ff99a6): m_in = atan2(y, x).
  // atan2(18.5, 135)
  const M_IN_FALLBACK = 0.13618876164991234;
  // splines.c:317 (cnt_out == 0, 154365525): m_out = atan2(-y, -x).
  // atan2(-18.5, -135)
  const M_OUT_FALLBACK = -3.005403891939881;
  // splines.c:319: (m_in + m_out) / 2.0, for each pair of branches.
  const BOTH = -1.2696148877980198;
  const NO_OUT = -2.0715705594484053;
  const NO_IN = -0.6326518934945984;
  const NEITHER = -1.4346075651449843;

  it('the literals are the means of the four angles', () => {
    expect((M_IN + M_OUT) / 2.0).toBe(BOTH);
    expect((M_IN + M_OUT_FALLBACK) / 2.0).toBe(NO_OUT);
    expect((M_IN_FALLBACK + M_OUT) / 2.0).toBe(NO_IN);
    expect((M_IN_FALLBACK + M_OUT_FALLBACK) / 2.0).toBe(NEITHER);
  });

  it('both lists non-empty: the mean of the in and out angles', () => {
    expect(concSlope(withEdges(node(X, Y), tails(), heads()))).toBe(BOTH);
  });

  it('no out edges: m_out falls back to atan2(-y, -x)', () => {
    expect(concSlope(withEdges(node(X, Y), tails(), []))).toBe(NO_OUT);
  });

  it('no in edges: m_in falls back to atan2(y, x)', () => {
    expect(concSlope(withEdges(node(X, Y), [], heads()))).toBe(NO_IN);
  });

  it('neither: the mean of the two fallbacks', () => {
    expect(concSlope(withEdges(node(X, Y), [], []))).toBe(NEITHER);
  });

  it('absent lists count as empty and take both fallbacks', () => {
    const n = withEdges(node(X, Y), null, null);
    expect(n.info.in).toBeUndefined();
    expect(n.info.out).toBeUndefined();
    expect(concSlope(n)).toBe(NEITHER);
  });

  // C walks each list to its NULL; the port walks it to `size`. A list is
  // longer than its size once zapinlist has freed a slot.
  it('a list longer than its size is read up to size', () => {
    const n = withEdges(node(X, Y), tails(), heads());
    n.info.in!.list.push(FREED_SLOT);
    n.info.out!.list.push(FREED_SLOT);
    expect(n.info.in!.list).toHaveLength(TAILS.length + 1);
    expect(n.info.in!.size).toBe(TAILS.length);
    expect(concSlope(n)).toBe(BOTH);
  });

  it('a list whose only slots are freed counts as empty', () => {
    const n = withEdges(node(X, Y), tails(), []);
    n.info.out!.list.push(FREED_SLOT);
    expect(n.info.out!.size).toBe(0);
    expect(concSlope(n)).toBe(NO_OUT);
  });

  it("2764's hackflag head (2 in, 0 out) gets native's slope", () => {
    // Ho0er0est at (135, 18.5), with in edges from the merge vnode (108, 91.5)
    // and from t (163, 91.5): tests/2764_1.dot as laid out before graphviz!5212
    // (issue #378), since when it no longer reaches the fallback. lldb on native
    // 16.1.2 carried read conc_slope's first return on that input as
    // -2.2915247133493564.
    const n = withEdges(node(135, 18.5), [node(108, 91.5), node(163, 91.5)], []);
    expect(concSlope(n)).toBe(-2.2915247133493564);
  });
});

// SPDX-License-Identifier: EPL-2.0

/**
 * resolvePort: a dynamic (`_`) port resolves to the exposed side whose face is
 * nearest the other endpoint, then re-runs compassPort. Verified against C
 * graphviz 15.0.0 (lib/common/shapes.c:closestSide:4248, resolvePort:4322).
 *
 * concSlope: the two fallbacks graphviz 16.1.2 gives conc_slope for a node
 * with no in edges or no out edges (upstream #2764), and its four atan2 calls
 * pinned to the correctly rounded model on inputs where V8 differs (#370).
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
/** A node at each point. */
const nodesAt = (pts: ReadonlyArray<readonly [number, number]>): Node[] =>
  pts.map(([x, y]) => node(x, y));

/**
 * One conc_slope input and C's values on it: the node at (x, y), the tails
 * of its in edges and the heads of its out edges; the four angles (m_in and
 * m_out with a non-empty list, and their fallbacks); and the four means
 * conc_slope returns, one per pair of branches.
 */
interface ConcBranches {
  x: number;
  y: number;
  tails: ReadonlyArray<readonly [number, number]>;
  heads: ReadonlyArray<readonly [number, number]>;
  mIn: number;
  mOut: number;
  mInFallback: number;
  mOutFallback: number;
  both: number;
  noOut: number;
  noIn: number;
  neither: number;
}

/** The means check and one test per pair of branches, on one input. */
function itTakesEachBranch(c: ConcBranches): void {
  const at = (): Node => node(c.x, c.y);

  it('the literals are the means of the four angles', () => {
    expect((c.mIn + c.mOut) / 2.0).toBe(c.both);
    expect((c.mIn + c.mOutFallback) / 2.0).toBe(c.noOut);
    expect((c.mInFallback + c.mOut) / 2.0).toBe(c.noIn);
    expect((c.mInFallback + c.mOutFallback) / 2.0).toBe(c.neither);
  });

  it('both lists non-empty: the mean of the in and out angles', () => {
    expect(concSlope(withEdges(at(), nodesAt(c.tails), nodesAt(c.heads)))).toBe(c.both);
  });

  it('no out edges: m_out falls back to atan2(-y, -x)', () => {
    expect(concSlope(withEdges(at(), nodesAt(c.tails), []))).toBe(c.noOut);
  });

  it('no in edges: m_in falls back to atan2(y, x)', () => {
    expect(concSlope(withEdges(at(), [], nodesAt(c.heads)))).toBe(c.noIn);
  });

  it('neither: the mean of the two fallbacks', () => {
    expect(concSlope(withEdges(at(), [], []))).toBe(c.neither);
  });
}

/**
 * The expected values are literals, computed outside the port from C's four
 * expressions with the platform libm (python3 `math.atan2`), so a misreading
 * of C that the port and a formula in this file shared would not pass.
 * @see lib/common/splines.c:conc_slope (16.1.2, 154365525 and fe5ff99a6)
 */
describe('concSlope (16.1.2 fallbacks)', () => {
  const FALLBACKS: ConcBranches = {
    // The node conc_slope runs on, and the neighbours its sums read.
    x: 135,
    y: 18.5,
    tails: [[27, 164.5], [108, 91.5]],
    heads: [[200, -40], [90, -55]],
    // splines.c:305-308 (cnt_in > 0): the mean tail x, the first tail's y.
    // atan2(18.5 - 164.5, 135 - (27 + 108) / 2)
    mIn: -1.1377372269569301,
    // splines.c:312-315 (cnt_out > 0): the mean head x, the first head's y.
    // atan2(-40 - 18.5, (200 + 90) / 2 - 135)
    mOut: -1.4014925486391092,
    // splines.c:310 (cnt_in == 0, fe5ff99a6): m_in = atan2(y, x).
    // atan2(18.5, 135)
    mInFallback: 0.13618876164991234,
    // splines.c:317 (cnt_out == 0, 154365525): m_out = atan2(-y, -x).
    // atan2(-18.5, -135)
    mOutFallback: -3.005403891939881,
    // splines.c:319: (m_in + m_out) / 2.0, for each pair of branches.
    both: -1.2696148877980198,
    noOut: -2.0715705594484053,
    noIn: -0.6326518934945984,
    neither: -1.4346075651449843,
  };
  const at = (): Node => node(FALLBACKS.x, FALLBACKS.y);
  const tails = (): Node[] => nodesAt(FALLBACKS.tails);
  const heads = (): Node[] => nodesAt(FALLBACKS.heads);

  itTakesEachBranch(FALLBACKS);

  it('absent lists count as empty and take both fallbacks', () => {
    const n = withEdges(at(), null, null);
    expect(n.info.in).toBeUndefined();
    expect(n.info.out).toBeUndefined();
    expect(concSlope(n)).toBe(FALLBACKS.neither);
  });

  // C walks each list to its NULL; the port walks it to `size`. A list is
  // longer than its size once zapinlist has freed a slot.
  it('a list longer than its size is read up to size', () => {
    const n = withEdges(at(), tails(), heads());
    n.info.in!.list.push(FREED_SLOT);
    n.info.out!.list.push(FREED_SLOT);
    expect(n.info.in!.list).toHaveLength(FALLBACKS.tails.length + 1);
    expect(n.info.in!.size).toBe(FALLBACKS.tails.length);
    expect(concSlope(n)).toBe(FALLBACKS.both);
  });

  it('a list whose only slots are freed counts as empty', () => {
    const n = withEdges(at(), tails(), []);
    n.info.out!.list.push(FREED_SLOT);
    expect(n.info.out!.size).toBe(0);
    expect(concSlope(n)).toBe(FALLBACKS.noOut);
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

/**
 * The ruling on #370: conc_slope's four atan2 calls use the correctly rounded
 * model (src/common/libm-atan2.ts). On each angle below V8's `Math.atan2` is
 * one unit in the last place from the platform libm, and python3
 * `math.atan2` (the platform libm) equals the model, so each branch test
 * fails with `Math.atan2`. The literals are python3's, computed from C's
 * expressions. The second tail and head sit at other y values than the first,
 * so reading any list element but `list[0]` for y would fail too.
 * @see lib/common/splines.c:conc_slope
 */
describe('concSlope (the correctly rounded atan2, #370)', () => {
  itTakesEachBranch({
    x: 27,
    y: 77.5,
    tails: [[0, 150], [108, 91.5]],
    heads: [[12, -60], [90, -55]],
    // atan2(77.5 - 150, 27 - (0 + 108) / 2) = atan2(-72.5, -27);
    // V8 -1.9272977120046948.
    mIn: -1.9272977120046946,
    // atan2(-60 - 77.5, (12 + 90) / 2 - 27) = atan2(-137.5, 24);
    // V8 -1.397991733002708.
    mOut: -1.3979917330027078,
    // atan2(77.5, 27); V8 1.2355591142383813.
    mInFallback: 1.2355591142383815,
    // atan2(-77.5, -27); V8 -1.906033539351412.
    mOutFallback: -1.9060335393514118,
    both: -1.662644722503701,
    noOut: -1.9166656256780532,
    noIn: -0.08121630938216318,
    neither: -0.3352372125565152,
  });

  // C negates ND_coord(n).y, so y = 0 gives -0.0 and atan2(-0.0, -27) is -π
  // (python3); +0.0 would give +π and a mean of +π/2.
  it('neither, at y = 0: the m_out fallback reads -0.0', () => {
    // atan2(0.0, 27) = 0.0, atan2(-0.0, -27) = -3.141592653589793.
    expect(concSlope(withEdges(node(27, 0), [], []))).toBe(-1.5707963267948966);
  });
});

// SPDX-License-Identifier: EPL-2.0

/**
 * A chain that ends at a virtual node with no out edge (graphviz 16.1.1,
 * upstream issue 2765). 16.1.0 read `ND_out(hn).list[0]` there and crashed.
 * 16.1.1's `make_regular_edge` routes to that node, `recover_slack` resizes it
 * and stops, and the edge gets no spline (upstream 4f9ef1d9e, a79e42588,
 * f3da7c569).
 *
 * Until graphviz!5212 `concentrate` left such a chain on corpus 2765: it
 * orphaned the first vnode of a repeated cluster edge's chain. That edge is now
 * IGNORED (issue #378), and no known input reaches the guards. C keeps them, so
 * they are tested here on chains cut by hand after position.
 *
 * @see lib/dotgen/dotsplines.c:make_regular_edge, recover_slack
 * @see https://gitlab.com/graphviz/graphviz/-/issues/2765
 */

import { describe, it, expect } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import type { Graph } from '../../model/graph.js';
import type { Node } from '../../model/node.js';
import type { Edge } from '../../model/edge.js';
import type { Box } from '../../model/geom.js';
import type { Path } from '../../common/types.js';
import { makePort } from '../../model/edgeInfo.js';
import { cutChainAfter, layoutToPosition, SRC_LONG_EDGE } from '../../../test/helpers/dot-position.js';
import { VIRTUAL } from './fastgr.js';
import { IGNORED } from './rank.js';
import { dotSplines } from './splines.js';
import { recoverSlack, routeEntryRun, routeMultiRankEdgeFaithful } from './edge-route-chain.js';

// ---------------------------------------------------------------------------
// recover_slack's two exits at a vnode with no out edge
// ---------------------------------------------------------------------------

/** A chain vnode at height `y`, 2 wide at x = 0, with `outSize` out edges. */
function vnode(y: number, outSize: number): Node {
  return {
    info: {
      coord: { x: 0, y }, lw: 1, rw: 1, node_type: VIRTUAL, label: undefined,
      out: { list: [], size: outSize }, in: { list: [], size: 1 },
    },
  } as unknown as Node;
}

const segTo = (head: Node): Edge => ({ head, info: {} }) as unknown as Edge;

function pathOf(boxes: Box[]): Path {
  return { start: makePort(), end: makePort(), nbox: boxes.length, boxes, data: null };
}

const geometry = (n: Node) => ({ x: n.info.coord.x, lw: n.info.lw, rw: n.info.rw });
const UNTOUCHED = { x: 0, lw: 1, rw: 1 };

/** Boxes run from high y to low y, as a routed path's do. */
const BOX_AT_100: Box = { ll: { x: 0, y: 90 }, ur: { x: 20, y: 110 } };
const BOX_AT_50: Box = { ll: { x: 40, y: 40 }, ur: { x: 80, y: 60 } };
const CENTRED_IN_BOX_AT_100 = { x: 10, lw: 10, rw: 10 };
const CENTRED_IN_BOX_AT_50 = { x: 60, lw: 20, rw: 20 };

describe('recover_slack stops at a vnode with no out edge (16.1.1)', () => {
  it('after resizing it, leaving the next head as it was', () => {
    const [v0, v1] = [vnode(100, 0), vnode(50, 1)];
    recoverSlack([segTo(v0), segTo(v1)], pathOf([BOX_AT_100, BOX_AT_50]));
    expect(geometry(v0)).toEqual(CENTRED_IN_BOX_AT_100);
    expect(geometry(v1)).toEqual(UNTOUCHED);
  });

  it('at once when its box does not reach it, leaving both heads as they were', () => {
    // The only box left ends below v0 (`UR.y < ND_coord(vn).y`) and holds v1.
    const [v0, v1] = [vnode(100, 0), vnode(50, 1)];
    recoverSlack([segTo(v0), segTo(v1)], pathOf([BOX_AT_50]));
    expect(geometry(v0)).toEqual(UNTOUCHED);
    expect(geometry(v1)).toEqual(UNTOUCHED);
  });

  it('goes on past a vnode that has an out edge, in both cases', () => {
    const [a0, a1] = [vnode(100, 1), vnode(50, 1)];
    recoverSlack([segTo(a0), segTo(a1)], pathOf([BOX_AT_100, BOX_AT_50]));
    expect(geometry(a0)).toEqual(CENTRED_IN_BOX_AT_100);
    expect(geometry(a1)).toEqual(CENTRED_IN_BOX_AT_50);

    const [b0, b1] = [vnode(100, 1), vnode(50, 1)];
    recoverSlack([segTo(b0), segTo(b1)], pathOf([BOX_AT_50]));
    expect(geometry(b0)).toEqual(UNTOUCHED);
    expect(geometry(b1)).toEqual(CENTRED_IN_BOX_AT_50);
  });
});

// ---------------------------------------------------------------------------
// Corpus 2765 leaves no dead end since graphviz!5212
// ---------------------------------------------------------------------------

/** Verbatim copy of graphviz tests/2765.dot. */
const SRC_2765 = 'digraph{concentrate=true;node[shape=record]{0[0=""]}[0=""][0=""]{0[0=""]}'
  + 'subgraph cluster{0[]Ho0er0tra0eTo0top[label="|<Target>"]}Ho0erTo0light[]'
  + 'Ho0er0tra0eTo0top:0->Ho0er0est:0Ho0er0tra0eTo0top:Target->Ho0er0est:0'
  + 'Ho0er0tra0eTo0top:0->Ho0erTo0light:0Ho0er0tra0eTo0top:Target->Ho0er0est:0'
  + 'Ho0erTo0light->Ho0er0est}\n';

/** The node at which an edge's chain of fast edges stops. */
function chainTip(e: Edge): Node | undefined {
  let cur = e.info.to_virt;
  let tip: Node | undefined;
  while (cur !== undefined) {
    while (cur.info.to_virt !== undefined) cur = cur.info.to_virt;
    tip = cur.head;
    cur = tip.info.node_type === VIRTUAL ? tip.info.out?.list[0] : undefined;
  }
  return tip;
}

describe('corpus 2765: concentrate leaves no chain at a vnode with no out edge', () => {
  it('each chain reaches its head, and the repeated Target edge is IGNORED', () => {
    const g = layoutToPosition(SRC_2765);
    const ignored = g.edges.filter(e => e.info.edge_type === IGNORED);
    const targets = g.edges.filter(e => e.attrs.get('tailport') === 'Target');
    expect(targets).toHaveLength(2);
    expect(ignored).toEqual([targets[1]]);
    expect(targets[1]!.info.to_virt).toBeUndefined();
    const routed = g.edges.filter(e => !ignored.includes(e));
    expect(routed.map(e => chainTip(e)?.name)).toEqual(routed.map(e => e.head.name));
  });
});

// ---------------------------------------------------------------------------
// make_regular_edge's dead-end close, on a chain cut by hand
// ---------------------------------------------------------------------------

/** A plain chain vnode as position leaves it. */
const POSITIONED_WIDTH = { lw: 10, rw: 10 };
/** The route of SRC_LONG_EDGE is a vertical line, so its boxes have no width. */
const ON_THE_LINE = { x: 0, lw: 0, rw: 0 };

describe('a forward edge whose chain ends at a vnode with no out edge', () => {
  /** SRC_LONG_EDGE after position, its chain `a -> v1 -> v2 -> z` cut after v1. */
  function cutForward(): { g: Graph; e: Edge; v1: Node; v2: Node } {
    const g = layoutToPosition(SRC_LONG_EDGE);
    const e = g.edges[0]!;
    const v1 = e.info.to_virt!.head;
    const v2 = v1.info.out!.list[0]!.head;
    expect([v1, v2].map(geometry)).toEqual(Array(2).fill({ x: 0, ...POSITIONED_WIDTH }));
    cutChainAfter(v1);
    return { g, e, v1, v2 };
  }

  it('is routed to the dead end and lost; only the vnode at the cut is resized', () => {
    const { g, e, v1, v2 } = cutForward();
    expect(routeMultiRankEdgeFaithful(g, e)).toBe('lost');
    expect(geometry(v1)).toEqual(ON_THE_LINE);
    expect(geometry(v2)).toEqual({ x: 0, ...POSITIONED_WIDTH });
  });

  it('gets no spline from the splines pass', () => {
    const { g, e, v1 } = cutForward();
    expect(dotSplines(g)).toBe(0);
    expect(e.info.spl).toBeUndefined();
    expect(geometry(v1)).toEqual(ON_THE_LINE);
  });
});

// ---------------------------------------------------------------------------
// The same dead end on a back edge
// ---------------------------------------------------------------------------

/** `c -> a` is a back edge; its chain is `a -> v -> c`. */
const SRC_LONG_BACK = 'digraph { a -> b -> c; c -> a; }';
/**
 * The vnode at the cut, centred in the last box of the route to it. These are
 * the port's values: no native run reaches this state.
 */
const CUT_BACK_VNODE = { x: 26.962962962962962, width: 1.037037037037036 };
/** Digits for toBeCloseTo: |delta| < 5e-10. */
const DIGITS = 9;

describe('a back edge whose chain ends at a vnode with no out edge', () => {
  it('is routed to the dead end and lost', () => {
    const g = layoutToPosition(SRC_LONG_BACK);
    const back = g.edges[2]!;
    const v = back.info.to_virt!.head;
    expect([back.tail.name, back.info.to_virt!.tail.name]).toEqual(['c', 'a']);
    expect(geometry(v)).toEqual({ x: 28, ...POSITIONED_WIDTH });
    cutChainAfter(v);
    expect(dotSplines(g)).toBe(0);
    expect(g.edges.map(e => e.info.spl?.size)).toEqual([1, 1, undefined]);
    expect(v.info.coord.x).toBeCloseTo(CUT_BACK_VNODE.x, DIGITS);
    expect(v.info.lw).toBeCloseTo(CUT_BACK_VNODE.width, DIGITS);
    expect(v.info.rw).toBeCloseTo(CUT_BACK_VNODE.width, DIGITS);
  });
});

/**
 * 2765_1 with its port edges turned round and a weighted `Top -> Light -> Est`
 * spine, so the two `:Target` edges are back edges across two ranks. Hand-built
 * for issue #161, when the second one reached the dead end; it is now IGNORED.
 */
const SRC_BACK = `digraph {
  concentrate=true;
  node [shape=record]
  subgraph cluster{
    Top [label="|<Target>"]
  }
  Light
  Top -> Light [weight=10]
  Light -> Est [weight=10]
  Est:n -> Top:n
  Est:n -> Top:Target
  Light:n -> Top:n
  Est:n -> Top:Target
}
`;

/**
 * Native `dot -Tplain` stdout for SRC_BACK: the carried 16.1.3 build
 * (`GVBINDIR=/tmp/ghl1613-carried`, exit 0, empty stderr), captured 2026-12-13.
 */
const NATIVE_BACK_PLAIN = `graph 1 1.3657 2.7639
node Top 0.59722 2.2847 0.75 0.51389 "|<Target>" solid record black lightgrey
node Light 0.59722 1.2708 0.75 0.51389 "\\N" solid record black lightgrey
node Est 0.59722 0.25694 0.75 0.51389 "\\N" solid record black lightgrey
edge Top Light 4 0.59722 2.0321 0.59722 1.9267 0.59722 1.8 0.59722 1.6811 solid black
edge Light Top 10 0.59722 1.5278 0.59722 1.8056 0.88438 1.7643 0.97222 2.0278 1.0435 2.2415 1.1286 2.3725 0.97222 2.5347 0.90893 2.6004 0.80271 2.6483 0.71945 2.6509 solid black
edge Light Est 4 0.59722 1.0182 0.59722 0.91285 0.59722 0.78613 0.59722 0.66721 solid black
edge Est Top 11 1.3611 1.2847 1.3611 1.8665 1.4343 2.1812 0.97222 2.5347 0.83976 2.6361 0.59722 2.7154 0.59722 2.5486 0.59722 0.51389 0.59722 0.92647 1.1769 0.8247 1.3263 1.1047 solid black
edge Est Top 4 1.3611 1.2847 1.3611 1.7012 0.78125 1.6044 0.78125 2.0208 solid black
 solid black
stop
`;

describe('a repeated back edge into a cluster under concentrate', () => {
  it('is drawn once, as native draws it', () => {
    const g = parse(SRC_BACK);
    expect(render(g, 'plain', { engine: 'dot' })).toBe(NATIVE_BACK_PLAIN);
    const targets = g.edges.filter(e => e.attrs.get('headport') === 'Target');
    expect(targets.map(e => e.info.spl?.size)).toEqual([1, undefined]);
  });
});

// ---------------------------------------------------------------------------
// An entry run that stops at a dead end
// ---------------------------------------------------------------------------

/**
 * `p -> z` and `q -> z` across four ranks: concentrate merges the two chains
 * into `u1 -> u2 -> u3 -> z`, where `u1` has both in edges (a merge node), so
 * `u1 -> u2` is collected as its own entry and routed as a run.
 */
const SRC_MERGED = 'digraph { concentrate=true; p -> z [minlen=4]; q -> z [minlen=4]; }';

describe('an entry run whose chain ends at a vnode with no out edge', () => {
  it('is routed to the dead end: no spline, and the vnodes past it keep their size', () => {
    const g = layoutToPosition(SRC_MERGED);
    const u1 = g.edges[0].tail.info.out!.list[0].head;
    expect(u1.info.in!.size).toBe(2);
    const entry = u1.info.out!.list[0];
    const u2 = entry.head;
    const u3 = u2.info.out!.list[0].head;
    expect(u3.info.node_type).toBe(VIRTUAL);
    const before = geometry(u3);
    // No input is known where concentrate orphans a vnode below a merge node,
    // so cut the chain here: empty u2's out list by size, as C's lists are.
    u2.info.out!.size = 0;
    expect(routeEntryRun(g, entry)).toBe(g.edges[0]);
    expect(g.edges[0].info.spl).toBeUndefined();
    expect(geometry(u3)).toEqual(before);
  });
});

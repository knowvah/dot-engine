// SPDX-License-Identifier: EPL-2.0
//
// Upstream's two `test_2764` inputs (tests/test_regression.py:test_2764, which
// asserts only that `dot` does not crash on them), and conc_slope's calls on
// them (lib/common/splines.c).
//
// Issue #301: graphviz 16.1.2 (upstream 154365525 and fe5ff99a6, gitlab #2764)
// gave conc_slope a fallback for a node with no out edges or no in edges. The
// two inputs reached it through the hackflag view of a repeated cluster edge:
// make_regular_edge's last endpath (lib/dotgen/dotsplines.c:1851-1852) tests
// the merge on the chain walk's edge head and hands endpath a copy whose head
// is the real head, `Ho0er0est`, which has no out edges.
//
// Since graphviz!5212 (carried patches 0004 to 0006, issue #378) class2 marks
// that repeated edge IGNORED, so it is not routed and neither fallback is
// reached here. No known input reaches one. The unit tests of `concSlope` in
// src/common/splines-path-shared.test.ts cover both.
//
// NATIVE_*_PLAIN are the `-Tplain` stdout of the carried 16.1.3 build
// (`~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot`,
// `GVBINDIR=/tmp/ghl1613-carried`), captured 2026-12-13. NATIVE_SHAPE and
// NATIVE_CMAPX are read from the same build's svg, xdot, `-Tdot`, json and
// cmapx: `nodes`, `drawn` and `clusters` are the counts of `class="node"`,
// `class="edge"` and `class="cluster"` in the svg, `edges` counts the json's
// edges, the IGNORED one included, `subgraphs` is the json's `objects` less its
// nodes, and `bb` is the graph's `bb` in `-Tdot`, xdot and json.
// NATIVE_EDGE_POS are the edges' `pos` in native's `-Tdot`, which its xdot
// repeats; the IGNORED edge has none. Native exits 0 on both inputs.
//
// NATIVE_CONC_SLOPES are conc_slope's returns in call order, read with lldb
// on that build (a breakpoint on the function's `ret`, register d0); they are
// the same three on both inputs. The probe and its command line are
// plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb, with
// the 16.1.3 binary and GVBINDIR in place of the 16.1.2 ones.
//
// Native's stderr, recorded here and not asserted. On 2764.dot, three times:
//   Warning: syntax ambiguity - badly delimited number '0H' in line 1 of
//   <path>/2764.dot splits into two tokens
// then on both inputs:
//   Warning: node Ho0er0est, port 0 unrecognized
//   Warning: node Ho0er0tra0e0o0top, port 0 unrecognized
//   Warning: node Ho0er0est, port 0 unrecognized
//   Warning: node Ho0er0est, port 0 unrecognized
//   Warning: node Ho0er0est, port 0 unrecognized
// The port names its input `input`, not a file path, in the first warning, so
// its stderr cannot equal native's on 2764. The `port … unrecognized` lines
// equal native's since issue #216 (#318 T3; PORT_0_LINES). What the port
// prints is pinned, and any other diagnostic fails the test that printed it.
// @see https://gitlab.com/graphviz/graphviz/-/issues/2764
// @see lib/common/splines.c:conc_slope
// @see lib/dotgen/dotsplines.c:make_regular_edge
// @see plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import { agseterrf } from '../../common/agerr.js';
import { createDefaultContext } from '../../gvc/default-context.js';
import { cutChainAfter, layoutToPosition, SRC_LONG_EDGE } from '../../../test/helpers/dot-position.js';
import { routeMultiRankEdgeFaithful } from './edge-route-chain.js';
import { VIRTUAL } from './fastgr.js';

/** A merge slope as beginpath or endpath stored it on the path. */
interface MergeSlope {
  /** Which end of the path, and so which of the two C assignments. */
  readonly end: 'start' | 'end';
  /** The name of the node conc_slope ran on (`''` for a virtual node). */
  readonly node: string;
  /** That node's `ND_node_type`: a name does not tell a virtual node apart. */
  readonly nodeType: number | undefined;
  readonly theta: number;
}

const seen = vi.hoisted(() => ({ slopes: [] as MergeSlope[] }));

// conc_slope's only callers are beginpath (`P->start.theta = conc_slope(tn)`)
// and endpath (`P->end.theta = conc_slope(hn) + M_PI`), each under `merge`.
// The port makes those two assignments in setStartTheta and setEndTheta, which
// splines-path-begin.ts and splines-path-end.ts import; concSlope itself is
// called inside its own module, where a mock cannot reach it.
vi.mock('../../common/splines-path-shared.js', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../common/splines-path-shared.js')>();
  const setStartTheta: typeof actual.setStartTheta = (P, e, merge) => {
    actual.setStartTheta(P, e, merge);
    if (!merge) return;
    const { name: node, info } = e.tail;
    seen.slopes.push({ end: 'start', node, nodeType: info.node_type, theta: P.start.theta });
  };
  const setEndTheta: typeof actual.setEndTheta = (P, e, merge) => {
    actual.setEndTheta(P, e, merge);
    if (!merge) return;
    const { name: node, info } = e.head;
    seen.slopes.push({ end: 'end', node, nodeType: info.node_type, theta: P.end.theta });
  };
  return { ...actual, setStartTheta, setEndTheta };
});

/** Verbatim copy of graphviz tests/2764.dot (one line, 244 bytes). */
const SRC_2764 = [
  'digraph{concentrate=true;node[shape=record]{0[0=0]}[0=0][0=0]{0[0=0]}subgraph cluster{Ho0er[0=0][0=0]Ho0er0tra0e0o0top[0=0]}[0=0]Ho0er0tra0e0o0top:0->Ho0er0est:0Ho0er0tra0e0o0top->Ho0er0est:0Ho0er0tra0e0o0top->t->Ho0er0est:0Ho0er->Ho0er0est:0}',
  '',
].join('\n');

/** Verbatim copy of graphviz tests/2764_1.dot (321 bytes; tabs and trailing blanks kept). */
const SRC_2764_1 = [
  'digraph {',
  '\tgraph [concentrate=true]; // no abort if this is removed',
  '\tnode [shape=record];      // no abort if this is removed',
  '\tsubgraph cluster {',
  '\t\tHo0er ',
  '\t\tHo0er0tra0e0o0top  ',
  '\t}',
  '\tHo0er0tra0e0o0top:0 -> Ho0er0est:0;',
  '\tHo0er0tra0e0o0top -> Ho0er0est:0;',
  '\tHo0er0tra0e0o0top -> t;',
  '\tt -> Ho0er0est:0;',
  '\tHo0er -> Ho0er0est:0;',
  '}',
  '',
].join('\n');

/** The byte counts of upstream's two files, to catch a reformatted copy. */
const SRC_BYTES = { '2764': 244, '2764_1': 321 } as const;

/** Native 16.1.3 `-Tplain` stdout for tests/2764.dot. */
const NATIVE_2764_PLAIN = `graph 1 3.9444 2.7639
node 0 0.375 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er 1.375 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er0tra0e0o0top 2.8611 2.2847 1.7341 0.51389 "\\N" solid record black lightgrey
node Ho0er0est 2.8472 0.25694 1.0214 0.51389 "\\N" solid record black lightgrey
node t 3.2361 1.2708 0.75 0.51389 "\\N" solid record black lightgrey
edge Ho0er Ho0er0est 8 1.7042 2.0316 2.0019 1.8061 2.4038 1.4751 2.4722 1.2847 2.4722 1.2569 2.5431 1.0599 2.6244 0.84214 2.6931 0.66025 solid black
edge Ho0er0tra0e0o0top Ho0er0est 4 2.6564 2.0313 2.5196 1.8299 2.3802 1.5406 2.4722 1.2847 solid black
 solid black
edge Ho0er0tra0e0o0top t 4 2.9519 2.0321 2.9933 1.9231 3.0435 1.7913 3.09 1.6688 solid black
edge t Ho0er0est 4 3.142 1.0149 3.1002 0.90757 3.05 0.77846 3.003 0.65744 solid black
stop
`;

/** Native 16.1.3 `-Tplain` stdout for tests/2764_1.dot. */
const NATIVE_2764_1_PLAIN = `graph 1 3.1667 2.7639
node Ho0er 0.59722 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er0tra0e0o0top 2.0833 2.2847 1.7341 0.51389 "\\N" solid record black lightgrey
node Ho0er0est 2.0694 0.25694 1.0214 0.51389 "\\N" solid record black lightgrey
node t 2.4583 1.2708 0.75 0.51389 "\\N" solid record black lightgrey
edge Ho0er Ho0er0est 8 0.9264 2.0316 1.2241 1.8061 1.626 1.4751 1.6944 1.2847 1.6944 1.2569 1.7653 1.0599 1.8466 0.84214 1.9154 0.66025 solid black
edge Ho0er0tra0e0o0top Ho0er0est 4 1.8787 2.0313 1.7419 1.8299 1.6024 1.5406 1.6944 1.2847 solid black
 solid black
edge Ho0er0tra0e0o0top t 4 2.1741 2.0321 2.2156 1.9231 2.2657 1.7913 2.3123 1.6688 solid black
edge t Ho0er0est 4 2.3642 1.0149 2.3225 0.90757 2.2723 0.77846 2.2252 0.65744 solid black
stop
`;

/**
 * What native 16.1.3 draws: node and edge counts, the edges among them that
 * are `drawn` (the repeated cluster edge is not), the clusters among its
 * `subgraphs` (2764.dot has two anonymous ones besides the cluster), and the
 * graph's `bb`.
 */
interface Shape {
  readonly nodes: number;
  readonly edges: number;
  readonly drawn: number;
  readonly clusters: number;
  readonly subgraphs: number;
  readonly bb: string;
}

const NATIVE_SHAPE = {
  '2764': { nodes: 5, edges: 5, drawn: 4, clusters: 1, subgraphs: 3, bb: '0,0,284,199' },
  '2764_1': { nodes: 4, edges: 5, drawn: 4, clusters: 1, subgraphs: 1, bb: '0,0,228,199' },
} as const satisfies Record<string, Shape>;

/** Native 16.1.3 `-Tcmapx` stdout, the same for both inputs: neither has a URL. */
const NATIVE_CMAPX = `<map id="%1" name="%1">
</map>
`;

/**
 * The edges' `pos` in native 16.1.3's `-Tdot`, in edge order. The second is the
 * repeated cluster edge, which class2 marks IGNORED: it has no `pos`.
 */
const NATIVE_EDGE_POS = {
  '2764': [
    '191.26,146.25 181.41,131.75 171.37,110.93 178,92.5',
    undefined,
    'e,226.52,109.53 212.54,146.31 215.52,138.46 219.13,128.97 222.48,120.16',
    'e,212.11,36.773 226.22,73.071 223.22,65.345 219.6,56.049 216.21,47.336',
    '122.7,146.28 144.13,130.04 173.07,106.21 178,92.5;e,197.98,36.797 178,90.5 183.1,76.314 188.95,60.634 193.91,47.538',
  ],
  '2764_1': [
    '135.26,146.25 125.41,131.75 115.37,110.93 122,92.5',
    undefined,
    'e,170.52,109.53 156.54,146.31 159.52,138.46 163.13,128.97 166.48,120.16',
    'e,156.11,36.773 170.22,73.071 167.22,65.345 163.6,56.049 160.21,47.336',
    '66.701,146.28 88.133,130.04 117.07,106.21 122,92.5;e,141.98,36.797 122,90.5 127.1,76.314 132.95,60.634 137.91,47.538',
  ],
} as const satisfies Record<string, ReadonlyArray<string | undefined>>;

/**
 * conc_slope's three returns on native 16.1.3 carried, in call order, the same
 * on both inputs. All are the merge vnode, which has both lists: the two edges
 * that end at it, then the shared piece that starts there.
 */
// Code review: the slope rows compare native libm atan2 values with V8's
// atan2 bit-exactly (toBe). Revisit if a platform or V8 change moves a last
// bit: loosen to toBeCloseTo then. (The two already differ in the last bit on
// other inputs: see NATIVE_SMODE_CONC_SLOPES below.)
const NATIVE_CONC_SLOPES = [
  -1.2256343628802466,
  -1.2256343628802466,
  -1.2256343628802466,
] as const;

/** The port's name for a virtual node. */
const VNODE_NAME = '';

type CaseId = keyof typeof SRC_BYTES;
type Case = readonly [id: CaseId, src: string, native: string, shape: Shape];

const CASES: readonly Case[] = [
  ['2764', SRC_2764, NATIVE_2764_PLAIN, NATIVE_SHAPE['2764']],
  ['2764_1', SRC_2764_1, NATIVE_2764_1_PLAIN, NATIVE_SHAPE['2764_1']],
];

/**
 * The one diagnostic the port prints on these inputs (the header has
 * native's), and how many times one parse of each input prints it.
 */
const PORT_0H_WARNING =
  "Warning: syntax ambiguity - badly delimited number '0H' in line 1 of input " +
  'splits into two tokens\n';
const PORT_0H_WARNINGS = { '2764': 3, '2764_1': 0 } as const satisfies Record<CaseId, number>;

/** shapes.c:unrecognized on both inputs, as native prints them (header). */
const PORT_0_LINES = [
  'Warning: node Ho0er0est, port 0 unrecognized\n',
  'Warning: node Ho0er0tra0e0o0top, port 0 unrecognized\n',
  'Warning: node Ho0er0est, port 0 unrecognized\n',
  'Warning: node Ho0er0est, port 0 unrecognized\n',
  'Warning: node Ho0er0est, port 0 unrecognized\n',
].join('');
const PORT_0_LINE = /^Warning: node \S+, port 0 unrecognized$/;

/** What the port printed during the current test, a message per element. */
const diagnostics: string[] = [];
let previousErrf: ReturnType<typeof agseterrf> = null;

/**
 * Collect the port's diagnostics instead of printing them, restore the
 * function that was installed, and fail a test that printed anything but the
 * known warning (an error-level message that did not throw included).
 */
function collectDiagnostics(): void {
  beforeEach(() => {
    diagnostics.length = 0;
    seen.slopes.length = 0;
    previousErrf = agseterrf((message) => {
      diagnostics.push(message);
    });
  });

  afterEach(() => {
    agseterrf(previousErrf);
    const rest = diagnostics.join('').replaceAll(PORT_0H_WARNING, '').split('\n');
    expect(rest.filter((line) => line !== '' && !PORT_0_LINE.test(line))).toEqual([]);
  });
}

/** Where and on what conc_slope ran, without its value. */
type MergeCall = Pick<MergeSlope, 'end' | 'node'> & { readonly virtual: boolean };

function callsOf(slopes: readonly MergeSlope[]): MergeCall[] {
  return slopes.map(({ end, node, nodeType }) => ({ end, node, virtual: nodeType === VIRTUAL }));
}

const count = (text: string, re: RegExp): number => (text.match(re) ?? []).length;

/** The `<g class=…>` groups of an svg, by kind. */
function svgShape(svg: string): Pick<Shape, 'nodes' | 'edges' | 'clusters'> {
  return {
    nodes: count(svg, /class="node"/g),
    edges: count(svg, /class="edge"/g),
    clusters: count(svg, /class="cluster"/g),
  };
}

/** A `-Tdot` or xdot document read back by the port's own parser. */
type DotShape = Pick<Shape, 'nodes' | 'edges' | 'bb'> & { pos: Array<string | undefined> };

function dotShape(text: string): DotShape {
  const g = parse(text);
  return {
    nodes: g.nodes.size,
    edges: g.edges.length,
    bb: g.attrs.get('bb') ?? '',
    pos: g.edges.map((e) => e.attrs.get('pos')),
  };
}

/** A json document: its `objects` are the subgraphs and then the nodes. */
function jsonShape(text: string): { objects: number; edges: number; bb: string } {
  const j = JSON.parse(text) as { objects: unknown[]; edges: unknown[]; bb: string };
  return { objects: j.objects.length, edges: j.edges.length, bb: j.bb };
}

describe('test_2764 (a repeated edge out of a cluster under concentrate)', () => {
  collectDiagnostics();

  test.each(CASES)("%s: the input is upstream's file, byte for byte", (id, src) => {
    expect(new TextEncoder().encode(src).length).toBe(SRC_BYTES[id]);
  });

  test.each(CASES)('%s: -Tplain equals native 16.1.3', (_id, src, native) => {
    expect(render(parse(src), 'plain', { engine: 'dot' })).toBe(native);
  });

  test.each(CASES)('%s: the port prints its known warnings and nothing else', (id, src) => {
    render(parse(src), 'plain', { engine: 'dot' });
    const expected = PORT_0H_WARNING.repeat(PORT_0H_WARNINGS[id]) + PORT_0_LINES;
    expect(diagnostics.join('')).toBe(expected);
  });

  // The other formats the corpus walks. A failure names the format whose
  // drawing departs from native's.
  test.each(CASES)(
    '%s: svg, xdot, dot, json and cmapx draw what native 16.1.3 draws',
    (id, src, _native, shape) => {
      const { nodes, edges, drawn: drawnEdges, clusters, subgraphs, bb } = shape;
      const pos = [...NATIVE_EDGE_POS[id]];
      const drawn = {
        svg: svgShape(render(parse(src), 'svg', { engine: 'dot' })),
        xdot: dotShape(render(parse(src), 'xdot', { engine: 'dot' })),
        dot: dotShape(render(parse(src), 'dot', { engine: 'dot' })),
        json: jsonShape(render(parse(src), 'json', { engine: 'dot' })),
        cmapx: render(parse(src), 'cmapx', { engine: 'dot' }),
      };
      expect(drawn).toEqual({
        svg: { nodes, edges: drawnEdges, clusters },
        xdot: { nodes, edges, bb, pos },
        dot: { nodes, edges, bb, pos },
        json: { objects: subgraphs + nodes, edges, bb },
        cmapx: NATIVE_CMAPX,
      });
    },
  );

  // One layout makes native's three conc_slope calls in native's order. At a
  // path's end C stores `conc_slope(hn) + M_PI` (splines.c:endpath).
  test.each(CASES)(
    "%s: the merge slopes are native's three conc_slope returns, in order",
    (_id, src) => {
      createDefaultContext().layout(parse(src), 'dot');
      expect(callsOf(seen.slopes)).toEqual([
        { end: 'end', node: VNODE_NAME, virtual: true },
        { end: 'end', node: VNODE_NAME, virtual: true },
        { end: 'start', node: VNODE_NAME, virtual: true },
      ]);
      expect(seen.slopes).toHaveLength(NATIVE_CONC_SLOPES.length);
      seen.slopes.forEach((s, i) => {
        const native = NATIVE_CONC_SLOPES[i];
        expect(s.theta).toBe(s.end === 'end' ? native + Math.PI : native);
      });
    },
  );
});

/**
 * A chain long enough for make_regular_edge's straight middle (smode), under
 * `concentrate=true`. The reach probe
 * (plans/issue-301-conc-slope-fallback/harness/probe/reach.mts) counts 4
 * endSeg calls from finishChain on it, one with a true merge test, and 2 from
 * closeSmodeSeg, none of whose merge tests is true. The port's `-Tplain`
 * equals native 16.1.2's on it.
 */
const SRC_SMODE = 'digraph{concentrate=true; a->b->c->d->e->f->g->h->i; a->i; a->h; b->i}\n';

/**
 * conc_slope's three returns on SRC_SMODE, native 16.1.2 carried, in call
 * order (the same lldb probe). The port's inputs to the second and third are
 * native's, and its value is one unit in the last place away: V8's
 * `Math.atan2(-72, -3.956822370393837)` is -1.625696968152417 and its
 * `Math.atan2(-72, -27.5)` is -1.9356413338963296, where the oracle's libm
 * (macOS arm64) returns -1.6256969681524167 and -1.9356413338963294.
 */
const NATIVE_SMODE_CONC_SLOPES = [
  -1.7532188303456131,
  -1.7806691510243731,
  -1.7806691510243731,
] as const;

/** One unit in the last place of a double whose magnitude is in [1, 2). */
const ULP_1_TO_2 = Number.EPSILON;

// endSeg's three callers. Only finishChain under a hackflag view tests its merge
// on a node other than the one conc_slope runs on; these pin the other calls, so
// a change to the merge test that reached them would show.
describe('endSeg callers whose merge test did not move (issue #301)', () => {
  collectDiagnostics();

  test("finishChain and closeSmodeSeg: the merge slopes are native's, within one ulp", () => {
    createDefaultContext().layout(parse(SRC_SMODE), 'dot');
    expect(callsOf(seen.slopes)).toEqual([
      { end: 'end', node: VNODE_NAME, virtual: true },
      { end: 'start', node: VNODE_NAME, virtual: true },
      { end: 'start', node: VNODE_NAME, virtual: true },
    ]);
    seen.slopes.forEach((s, i) => {
      const native = NATIVE_SMODE_CONC_SLOPES[i];
      const stored = s.end === 'end' ? native + Math.PI : native;
      expect(Math.abs(s.theta - stored)).toBeLessThanOrEqual(ULP_1_TO_2);
    });
  });

  // No known input leaves a dead end since graphviz!5212, so cut a chain here.
  test('closeDeadEnd: no merge slope is asked for', () => {
    const g = layoutToPosition(SRC_LONG_EDGE);
    cutChainAfter(g.edges[0]!.info.to_virt!.head);
    expect(routeMultiRankEdgeFaithful(g, g.edges[0]!)).toBe('lost');
    expect(seen.slopes).toEqual([]);
  });
});

// SPDX-License-Identifier: EPL-2.0
//
// Issue #301: graphviz 16.1.2 (upstream 154365525 and fe5ff99a6, gitlab
// #2764) gives conc_slope (lib/common/splines.c) a fallback for a node with
// no out edges or no in edges. These are upstream's two `test_2764` inputs
// (tests/test_regression.py:test_2764), which asserts only that `dot` does
// not crash on them.
//
// How the inputs reach it: make_regular_edge's last endpath
// (lib/dotgen/dotsplines.c:1851-1852) tests the merge on the chain walk's
// edge head, here a concentrator merge vnode, and hands endpath the hackflag
// copy `fwdedgeb.out`, whose head is the real head `Ho0er0est` (2 in edges,
// 0 out edges). conc_slope read `ND_out(n).list[0]` of that empty list and
// native 16.1.1 died on a segmentation fault; 16.1.2 takes the `cnt_out == 0`
// fallback. The port tested the merge on the real head instead, so it never
// asked for that slope and left the end unconstrained.
//
// NATIVE_*_PLAIN are native 16.1.2 carried's `-Tplain` stdout
// (`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
// `GVBINDIR=/tmp/ghl1612-carried`), captured by issue #301. NATIVE_SHAPE and
// NATIVE_CMAPX are read from the same build's svg, xdot, `-Tdot`, json and
// cmapx: `nodes`, `edges` and `clusters` are the counts of `class="node"`,
// `class="edge"` and `class="cluster"` in the svg, `subgraphs` is the json's
// `objects` less its nodes, and `bb` is the graph's `bb` in `-Tdot`, xdot and
// json. NATIVE_EDGE_POS are the edges' `pos` in native's `-Tdot`, which its
// xdot repeats. Native exits 0 on both inputs.
//
// NATIVE_CONC_SLOPES are conc_slope's returns in call order, read with lldb
// on that build (a breakpoint on the function's `ret`, register d0); they are
// the same four on both inputs. The probe and its command line are
// plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb.
//
// Only the `cnt_out == 0` fallback is reached here. No corpus input reaches
// `cnt_in == 0` (plans/issue-301-conc-slope-fallback/harness/reach-head.jsonl
// lists every zero count: `Ho0er0est`, 2 in and 0 out, on these two inputs),
// so that branch is pinned by the unit tests alone
// (src/common/splines-path-shared.test.ts).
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
//
// Which rows fail without the two changes: with endSeg's merge tested on the
// real head, the slope rows record three merges and miss `Ho0er0est`; with
// the merge tested as C does and conc_slope unguarded, every row that lays
// an input out throws (`Cannot read properties of undefined (reading
// 'head')`). The `-Tplain` and shape rows pass on the port as it was. The
// drawing does not move, on native or the port: the route is two beziers that
// meet at (127, 37), where the path enters the head's own box, and the end
// slope shapes only the second one, which lies inside the record head, so
// clip_and_install's head loop drops it. Those rows guard parity with native,
// not the fallback.
// @see https://gitlab.com/graphviz/graphviz/-/issues/2764
// @see lib/common/splines.c:conc_slope
// @see lib/dotgen/dotsplines.c:make_regular_edge
// @see plans/issue-301-conc-slope-fallback/harness/probe/conc-slope-trace.lldb
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import { agseterrf } from '../../common/agerr.js';
import { createDefaultContext } from '../../gvc/default-context.js';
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

/** Native 16.1.2 `-Tplain` stdout for tests/2764.dot. */
const NATIVE_2764_PLAIN = `graph 1 4 2.7639
node 0 0.375 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er 1.375 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er0tra0e0o0top 2.8611 2.2847 1.7341 0.51389 "\\N" solid record black lightgrey
node Ho0er0est 3.2361 0.25694 1.0214 0.51389 "\\N" solid record black lightgrey
node t 3.625 1.2708 0.75 0.51389 "\\N" solid record black lightgrey
edge Ho0er Ho0er0est 11 1.7124 2.0286 1.7665 1.9907 1.8221 1.9523 1.875 1.9167 2.3066 1.6257 2.6146 1.7432 2.8611 1.2847 2.8611 1.2569 2.9626 1.0681 3.049 0.84587 3.1131 0.65891 solid black
edge Ho0er0tra0e0o0top Ho0er0est 4 2.7977 2.0303 2.759 1.818 2.7378 1.5141 2.8611 1.2847 solid black
edge Ho0er0tra0e0o0top Ho0er0est 4 2.8776 2.0279 2.9027 1.7183 2.961 1.1641 3.0832 0.67085 solid black
edge Ho0er0tra0e0o0top t 4 3.046 2.0321 3.1361 1.9158 3.2463 1.7736 3.3463 1.6445 solid black
edge t Ho0er0est 4 3.5309 1.0149 3.4891 0.90757 3.4389 0.77846 3.3919 0.65744 solid black
stop
`;

/** Native 16.1.2 `-Tplain` stdout for tests/2764_1.dot. */
const NATIVE_2764_1_PLAIN = `graph 1 3.2222 2.7639
node Ho0er 0.59722 2.2847 0.75 0.51389 "\\N" solid record black lightgrey
node Ho0er0tra0e0o0top 2.0833 2.2847 1.7341 0.51389 "\\N" solid record black lightgrey
node Ho0er0est 2.4583 0.25694 1.0214 0.51389 "\\N" solid record black lightgrey
node t 2.8472 1.2708 0.75 0.51389 "\\N" solid record black lightgrey
edge Ho0er Ho0er0est 11 0.93463 2.0286 0.98872 1.9907 1.0443 1.9523 1.0972 1.9167 1.5289 1.6257 1.8368 1.7432 2.0833 1.2847 2.0833 1.2569 2.1849 1.0681 2.2712 0.84587 2.3353 0.65891 solid black
edge Ho0er0tra0e0o0top Ho0er0est 4 2.0199 2.0303 1.9812 1.818 1.96 1.5141 2.0833 1.2847 solid black
edge Ho0er0tra0e0o0top Ho0er0est 4 2.0998 2.0279 2.1249 1.7183 2.1833 1.1641 2.3055 0.67085 solid black
edge Ho0er0tra0e0o0top t 4 2.2682 2.0321 2.3583 1.9158 2.4685 1.7736 2.5685 1.6445 solid black
edge t Ho0er0est 4 2.7531 1.0149 2.7114 0.90757 2.6611 0.77846 2.6141 0.65744 solid black
stop
`;

/**
 * What native 16.1.2 draws: node and edge counts, the clusters among its
 * `subgraphs` (2764.dot has two anonymous ones besides the cluster), and the
 * graph's `bb`.
 */
interface Shape {
  readonly nodes: number;
  readonly edges: number;
  readonly clusters: number;
  readonly subgraphs: number;
  readonly bb: string;
}

const NATIVE_SHAPE = {
  '2764': { nodes: 5, edges: 5, clusters: 1, subgraphs: 3, bb: '0,0,288,199' },
  '2764_1': { nodes: 4, edges: 5, clusters: 1, subgraphs: 1, bb: '0,0,232,199' },
} as const satisfies Record<string, Shape>;

/** Native 16.1.2 `-Tcmapx` stdout, the same for both inputs: neither has a URL. */
const NATIVE_CMAPX = `<map id="%1" name="%1">
</map>
`;

/**
 * The edges' `pos` in native 16.1.2's `-Tdot`, in edge order. The second is
 * the hackflag edge whose end slope the fallback constrains: it still ends
 * where it did (`e,…`), which the svg, xdot and json rows would not show.
 */
const NATIVE_EDGE_POS = {
  '2764': [
    '201.43,146.18 198.65,130.89 197.12,109.01 206,92.5',
    'e,224.87,37.446 207.19,146.01 208.99,123.72 213.19,83.813 221.99,48.301',
    'e,247.81,109.53 219.31,146.31 225.8,137.94 233.73,127.7 240.93,118.4',
    'e,240.11,36.773 254.22,73.071 251.22,65.345 247.6,56.049 244.21,47.336',
    '123.29,146.06 127.19,143.33 131.19,140.57 135,138 166.08,117.05 188.25,125.51 206,92.5;e,227.63,36.84 206,90.5 213.31,76.905 219.52,60.903 224.14,47.441',
  ],
  '2764_1': [
    '145.43,146.18 142.65,130.89 141.12,109.01 150,92.5',
    'e,168.87,37.446 151.19,146.01 152.99,123.72 157.19,83.813 165.99,48.301',
    'e,191.81,109.53 163.31,146.31 169.8,137.94 177.73,127.7 184.93,118.4',
    'e,184.11,36.773 198.22,73.071 195.22,65.345 191.6,56.049 188.21,47.336',
    '67.293,146.06 71.187,143.33 75.189,140.57 79,138 110.08,117.05 132.25,125.51 150,92.5;e,171.63,36.84 150,90.5 157.31,76.905 163.52,60.903 168.14,47.441',
  ],
} as const satisfies Record<string, readonly string[]>;

/**
 * conc_slope's four returns on native 16.1.2 carried, in call order, the same
 * on both inputs. The first is the `cnt_out == 0` fallback on `Ho0er0est`
 * (splines.c:317); the other three are the merge vnode, which has both lists.
 */
// Code review: the slope rows compare native libm atan2 values with V8's
// atan2 bit-exactly (toBe). Revisit if a platform or V8 change moves a last
// bit: loosen to toBeCloseTo then. (The two already differ in the last bit on
// other inputs: see NATIVE_SMODE_CONC_SLOPES below.)
const NATIVE_CONC_SLOPES = [
  -2.2915247133493564,
  -1.0774406980986058,
  -1.0774406980986058,
  -1.0774406980986058,
] as const;

/** The real head of the hackflag edge: 2 in edges, 0 out edges. */
const HACKFLAG_HEAD = 'Ho0er0est';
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

describe('test_2764 (conc_slope falls back on an empty edge list, issue #301)', () => {
  collectDiagnostics();

  test.each(CASES)("%s: the input is upstream's file, byte for byte", (id, src) => {
    expect(new TextEncoder().encode(src).length).toBe(SRC_BYTES[id]);
  });

  test.each(CASES)('%s: -Tplain equals native 16.1.2', (_id, src, native) => {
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
    '%s: svg, xdot, dot, json and cmapx draw what native 16.1.2 draws',
    (id, src, _native, shape) => {
      const { nodes, edges, clusters, subgraphs, bb } = shape;
      const pos = [...NATIVE_EDGE_POS[id]];
      const drawn = {
        svg: svgShape(render(parse(src), 'svg', { engine: 'dot' })),
        xdot: dotShape(render(parse(src), 'xdot', { engine: 'dot' })),
        dot: dotShape(render(parse(src), 'dot', { engine: 'dot' })),
        json: jsonShape(render(parse(src), 'json', { engine: 'dot' })),
        cmapx: render(parse(src), 'cmapx', { engine: 'dot' }),
      };
      expect(drawn).toEqual({
        svg: { nodes, edges, clusters },
        xdot: { nodes, edges, bb, pos },
        dot: { nodes, edges, bb, pos },
        json: { objects: subgraphs + nodes, edges, bb },
        cmapx: NATIVE_CMAPX,
      });
    },
  );

  // One layout makes native's four conc_slope calls in native's order. The
  // first is endpath on the hackflag view, whose head is the real head; C
  // stores `conc_slope(hn) + M_PI` there (splines.c:endpath).
  test.each(CASES)(
    "%s: the merge slopes are native's four conc_slope returns, in order",
    (_id, src) => {
      createDefaultContext().layout(parse(src), 'dot');
      expect(callsOf(seen.slopes)).toEqual([
        { end: 'end', node: HACKFLAG_HEAD, virtual: false },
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

/**
 * Verbatim copy of graphviz tests/2765.dot (the same bytes as SRC_2765 in
 * no-out-edge-2765.test.ts, which pins its drawing): a chain that stops at a
 * vnode with no out edge, so its last endSeg call comes from closeDeadEnd.
 */
const SRC_2765 = [
  'digraph{concentrate=true;node[shape=record]{0[0=""]}[0=""][0=""]{0[0=""]}subgraph cluster{0[]Ho0er0tra0eTo0top[label="|<Target>"]}Ho0erTo0light[]Ho0er0tra0eTo0top:0->Ho0er0est:0Ho0er0tra0eTo0top:Target->Ho0er0est:0Ho0er0tra0eTo0top:0->Ho0erTo0light:0Ho0er0tra0eTo0top:Target->Ho0er0est:0Ho0erTo0light->Ho0er0est}',
  '',
].join('\n');
const SRC_2765_BYTES = 313;

// endSeg's three callers. Only finishChain under a hackflag view (above) tests
// its merge on a node other than the one conc_slope runs on; these pin the
// other calls to native's conc_slope calls, so a change to the merge test
// that reached them would show.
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

  test('closeDeadEnd (2765): no merge slope, as native makes no conc_slope call', () => {
    expect(new TextEncoder().encode(SRC_2765).length).toBe(SRC_2765_BYTES);
    createDefaultContext().layout(parse(SRC_2765), 'dot');
    expect(seen.slopes).toEqual([]);
  });
});

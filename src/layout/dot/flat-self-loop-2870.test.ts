// SPDX-License-Identifier: EPL-2.0
//
// Issue #300: graphviz 16.1.2 (upstream 33bead027, gitlab #2870 and #2759)
// adds `aghead(e) != agtail(e)` to flat_edges' ND_other scan
// (lib/dotgen/flat.c:286-292), so a labeled rank-0 self-loop no longer adds
// the empty rank -1 "abomination". These are upstream's four `test_2870`
// inputs (tests/test_regression.py:test_2870), which asserts only that `dot`
// does not crash on them.
//
// Before the port of the filter, 2870_3 threw on every format
// (`Cannot read properties of undefined (reading 'info')` in
// src/layout/dot/position-ycoords.ts:recomputeMaxht): flat_edges' re-run of
// set_ycoords read the empty rank's leader under `ranksep="1.0 equally"`,
// where native 16.1.1 died on a segmentation fault (position.c:set_ycoords).
//
// NATIVE_*_PLAIN are native 16.1.2 carried's `-Tplain` stdout
// (`~/git/sseely/graphviz-carried-1612/build/cmd/dot/dot`,
// `GVBINDIR=/tmp/ghl1612-carried`), captured by issue #300. Native exits 0
// with an empty stderr on all four. NATIVE_SHAPE and NATIVE_CMAPX are read
// from the same build's svg, xdot, `-Tdot`, json and cmapx.
//
// Which rows fail without the filter (checked once by disabling it): every
// test of 2870_3 (it throws), and the abomination-rank test of 2870_0 and
// 2870_1, whose loop then adds a rank (`g.info.abomShift` 1) that moves
// nothing in their drawing. Their `-Tplain` and shape rows, and every row of
// 2870_2 (it has no loop), pass either way: they guard parity with native,
// not the filter.
// @see https://gitlab.com/graphviz/graphviz/-/issues/2870
// @see lib/dotgen/flat.c:flat_edges
import { afterEach, describe, expect, test } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import { agseterrf } from '../../common/agerr.js';
import { createDefaultContext } from '../../gvc/default-context.js';

/** Verbatim copy of graphviz tests/2870_0.dot. */
const SRC_2870_0 = `digraph {
  subgraph cluster_0 {
    a -> a [label="loop"];
  }
}
`;

/** Verbatim copy of graphviz tests/2870_1.dot. */
const SRC_2870_1 = `digraph {
  { rank=same; a; b; }
  a -> b;
  a -> a [label="loop"];
}
`;

/** Verbatim copy of graphviz tests/2870_2.dot. */
const SRC_2870_2 = `digraph {
  subgraph cluster_0 { a; }
  subgraph cluster_1 { b; }
  a -> b;
  a -> b [label="parallel"];
}
`;

/**
 * Verbatim copy of graphviz tests/2870_3.dot. The cluster opens flat_edges'
 * gate; under `rankdir=LR` the lowest rank holds `a`, whose labeled loop is
 * its only labeled edge.
 */
const SRC_2870_3 = `digraph {
  rankdir=LR;
  ranksep="1.0 equally";
  subgraph cluster_0 {
    label="cluster";
    a -> a [label="loop"];
  }
  { rank=same; b; c; d; }
  a -> b;
  a -> c;
  a -> d;
  b -> d [label="flat"];
}
`;

/** Native 16.1.2 `-Tplain` stdout for tests/2870_0.dot. */
const NATIVE_2870_0_PLAIN = `graph 1 1.7917 0.94444
node a 0.59722 0.47222 0.75 0.5 a solid ellipse black lightgrey
edge a a 7 0.9506 0.56515 1.0976 0.57156 1.2222 0.54058 1.2222 0.47222 1.2222 0.43057 1.1759 0.40279 1.1065 0.3889 loop 1.3951 0.47222 solid black
stop
`;

/** Native 16.1.2 `-Tplain` stdout for tests/2870_1.dot. */
const NATIVE_2870_1_PLAIN = `graph 1 2.5833 0.5
node a 0.375 0.25 0.75 0.5 a solid ellipse black lightgrey
node b 2.2083 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a a 7 0.72838 0.34293 0.87539 0.34933 1 0.31836 1 0.25 1 0.20834 0.95373 0.18057 0.88431 0.16668 loop 1.1728 0.25 solid black
edge a b 4 0.75456 0.25 1.0592 0.25 1.3639 0.25 1.6685 0.25 solid black
stop
`;

/** Native 16.1.2 `-Tplain` stdout for tests/2870_2.dot. */
const NATIVE_2870_2_PLAIN = `graph 1 1.3056 2.1778
node a 0.70833 1.7056 0.75 0.5 a solid ellipse black lightgrey
node b 0.59722 0.47222 0.75 0.5 b solid ellipse black lightgrey
edge a b 7 0.61899 1.4577 0.59314 1.3788 0.56844 1.2895 0.55556 1.2056 0.53962 1.1017 0.53862 0.98851 0.54448 0.88333 solid black
edge a b 4 0.68638 1.4535 0.67141 1.2911 0.65123 1.0721 0.63386 0.88358 parallel 0.95421 1.0889 solid black
stop
`;

/** Native 16.1.2 `-Tplain` stdout for tests/2870_3.dot. */
const NATIVE_2870_3_PLAIN = `graph 1 2.9813 2.4861
node a 0.59722 1.1806 0.75 0.5 a solid ellipse black lightgrey
node b 2.6063 1.75 0.75 0.5 b solid ellipse black lightgrey
node c 2.6063 1 0.75 0.5 c solid ellipse black lightgrey
node d 2.6063 0.25 0.75 0.5 d solid ellipse black lightgrey
edge a a 7 0.42216 1.4068 0.37994 1.5471 0.4383 1.6806 0.59722 1.6806 0.69158 1.6806 0.75049 1.6335 0.77394 1.5659 loop 0.59722 1.7972 solid black
edge a b 4 0.94722 1.2772 1.2646 1.3684 1.7442 1.5062 2.1038 1.6096 solid black
edge a c 4 0.97452 1.1474 1.2831 1.1193 1.7297 1.0786 2.0756 1.0471 solid black
edge a d 7 0.88524 1.0131 1.0519 0.91453 1.2709 0.79068 1.4722 0.69444 1.6813 0.59451 1.9192 0.49786 2.1218 0.42034 solid black
edge b d 7 2.2922 1.611 1.9334 1.4315 1.4223 1.0998 1.6396 0.74444 1.7426 0.5761 1.923 0.46276 2.1003 0.38758 flat 1.6018 0.86111 solid black
stop
`;

/**
 * What native 16.1.2 draws: node and edge counts, the clusters among its
 * `subgraphs` (json lists a `rank=same` subgraph too), and the graph's `bb`.
 */
interface Shape {
  readonly nodes: number;
  readonly edges: number;
  readonly clusters: number;
  readonly subgraphs: number;
  readonly bb: string;
}

const NATIVE_SHAPE = {
  '2870_0': { nodes: 1, edges: 1, clusters: 1, subgraphs: 1, bb: '0,0,129,68' },
  '2870_1': { nodes: 2, edges: 2, clusters: 0, subgraphs: 1, bb: '0,0,186,36' },
  '2870_2': { nodes: 2, edges: 2, clusters: 2, subgraphs: 2, bb: '0,0,94,156.8' },
  '2870_3': { nodes: 4, edges: 5, clusters: 1, subgraphs: 2, bb: '0,0,214.66,179' },
} as const satisfies Record<string, Shape>;

/** Native 16.1.2 `-Tcmapx` stdout, the same for all four inputs: none has a URL. */
const NATIVE_CMAPX = `<map id="%1" name="%1">
</map>
`;

const CASES: ReadonlyArray<readonly [id: string, src: string, native: string, shape: Shape]> = [
  ['2870_0', SRC_2870_0, NATIVE_2870_0_PLAIN, NATIVE_SHAPE['2870_0']],
  ['2870_1', SRC_2870_1, NATIVE_2870_1_PLAIN, NATIVE_SHAPE['2870_1']],
  ['2870_2', SRC_2870_2, NATIVE_2870_2_PLAIN, NATIVE_SHAPE['2870_2']],
  ['2870_3', SRC_2870_3, NATIVE_2870_3_PLAIN, NATIVE_SHAPE['2870_3']],
];

/** `g.info.abomShift` when flat_edges did not call abomination in the layout. */
const NO_ABOMINATION = 0;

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
function dotShape(text: string): Pick<Shape, 'nodes' | 'edges' | 'bb'> {
  const g = parse(text);
  return { nodes: g.nodes.size, edges: g.edges.length, bb: g.attrs.get('bb') ?? '' };
}

/** A json document: its `objects` are the subgraphs and then the nodes. */
function jsonShape(text: string): { objects: number; edges: number; bb: string } {
  const j = JSON.parse(text) as { objects: unknown[]; edges: unknown[]; bb: string };
  return { objects: j.objects.length, edges: j.edges.length, bb: j.bb };
}

describe('test_2870 (flat_edges skips self loops in the other scan, issue #300)', () => {
  afterEach(() => {
    agseterrf(null);
  });

  test.each(CASES)('%s: -Tplain equals native 16.1.2 and stderr is empty', (_id, src, native) => {
    const pieces: string[] = [];
    agseterrf((m) => { pieces.push(m); });
    expect(render(parse(src), 'plain', { engine: 'dot' })).toBe(native);
    expect(pieces.join('')).toBe('');
  });

  // The other formats the corpus walks. A failure names the format whose
  // drawing departs from native's.
  test.each(CASES)('%s: svg, xdot, dot, json and cmapx draw what native 16.1.2 draws, with an empty stderr', (_id, src, _native, shape) => {
    const pieces: string[] = [];
    agseterrf((m) => { pieces.push(m); });
    const { nodes, edges, clusters, subgraphs, bb } = shape;
    const drawn = {
      svg: svgShape(render(parse(src), 'svg', { engine: 'dot' })),
      xdot: dotShape(render(parse(src), 'xdot', { engine: 'dot' })),
      dot: dotShape(render(parse(src), 'dot', { engine: 'dot' })),
      json: jsonShape(render(parse(src), 'json', { engine: 'dot' })),
      cmapx: render(parse(src), 'cmapx', { engine: 'dot' }),
    };
    expect(drawn).toEqual({
      svg: { nodes, edges, clusters },
      xdot: { nodes, edges, bb },
      dot: { nodes, edges, bb },
      json: { objects: subgraphs + nodes, edges, bb },
      cmapx: NATIVE_CMAPX,
    });
    expect(pieces.join('')).toBe('');
  });

  // No input's rank 0 has a labeled non-adjacent edge the scan counts (the
  // loop of 2870_0, 2870_1 and 2870_3 is skipped; 2870_2 has no loop), so
  // flat_edges does not call abomination and the port's rank renumbering is
  // not entered.
  test.each(CASES)('%s lays out without the abomination rank', (_id, src) => {
    const g = parse(src);
    createDefaultContext().layout(g, 'dot');
    expect(g.info.abomShift).toBe(NO_ABOMINATION);
  });
});

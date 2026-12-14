// SPDX-License-Identifier: EPL-2.0
//
// Regression tests for dot_concentrate cluster vlist rebuilding
// (mission fix-2183-ortho-concentrate).
//
// The repro shape: concentrate=true and a cluster whose internal edge spans
// several ranks, so intermediate ranks are populated ONLY by that edge's
// chain vnodes. rebuild_vlists must infuse those vnodes as rankleaders
// (C walks the cluster's ORIGINAL out-edges through ED_to_virt,
// conc.c:146-155); feeding it fast-graph segments instead left the ranks
// leaderless, dot_concentrate returned -1, and dotPosition aborted before
// the x-solve — collapsing the layout and leaving cluster bbs degenerate
// (corpus 2183).

import { describe, it, expect } from 'vitest';
import { renderSvg } from '../../index.js';
import { renderStderr } from '../../../test/helpers/stderr.js';

// Verbatim corpus 2183 (BPMN swimlanes): edge labels double the ranks, so
// cluster rank spans contain vnode-only ranks — the failing condition.
// (splines=ortho removed: this test targets the concentrate/vlist layer.)
const REPRO = `strict digraph Production {
  concentrate=true
  stylesheet="bpmn.css"
  node [shape=rectangle, style=rounded, class="task"]
  edge [class="sequenceFlow"]

  subgraph cluster_A {
    label="A"
    class="swimlane"

    a [xlabel="a", shape=circle, label="", class="event start"]
    a -> "b" -> "c" -> d
    d [shape=circle, label="", class="event end escalation"]

    e [xlabel="e", shape=doublecircle, label="",
       class="event intermediate message catching"]
    e -> "f" -> g
    g [label="g"]

    h [class="event message catching", shape=doublecircle]
  }
  subgraph cluster_B {
    label="B"
    class="swimlane"

    i [xlabel="i", shape=circle, label="", class="event start timer"]
    i -> "j" -> "k" -> l
    l [shape=doublecircle, label="",
       class="event intermediate message throwing"]
  }
  "c" -> m -> e [style=dotted, class="association"]
  m [label="m", shape="note", class="dataObject"]
  l -> e [style=dashed, class="messageFlow"]

  subgraph cluster_C {
    label="C"
    class="swimlane"

    n [class="event intermediate message catching", shape=doublecircle]
    n -> o
    o [class="gate exclusive", label="X", shape=diamond]
    o -> q [label="Z"]
    q [class="event intermediate message throwing"]
    o -> "p" [label="Y"]
    "p" -> q
  }
  //Budgeting
  r [class="dataObject", shape=note]
  g -> n [class="messageFlow", style=dashed]
  g -> r -> n [class="association", style=dotted]
  o -> h [class="messageFlow", style=dashed]
  o -> r -> h [class="association", style=dotted]

  subgraph cluster_D {
    class="swimlane"
    label="D"
  }

}
`;

function clusterPolyPoints(svg: string): string {
  const m = /class="cluster[^"]*">\s*<title>cluster_A<\/title>\s*<polygon[^>]*points="([^"]*)"/.exec(svg);
  expect(m, 'cluster_A polygon present').toBeTruthy();
  return m![1];
}

describe('concentrate + multi-rank intra-cluster edge (corpus 2183 class)', () => {
  const svg = renderSvg(REPRO, 'dot');

  it('renders a non-degenerate cluster box', () => {
    const pts = clusterPolyPoints(svg).split(' ').map((p) => p.split(',').map(Number));
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(10);
    expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(10);
  });

  it('places the cluster label', () => {
    expect(svg).toMatch(/>A</);
  });

  it('keeps the concentrated intra-cluster edge', () => {
    expect(svg).toContain('<title>a&#45;&gt;b</title>');
  });
});

// Corpus 2825: `{rank=same; H; B}`, in cluster_outer, takes H and B out of the
// nested cluster_inner. graphviz!5195 (issue #376) collapses the rank set
// first, so cluster_inner is ranked without them and the graph lays out. Before
// it, cluster_inner had a rank with no leader, rebuild_vlists failed, and
// dot_position stopped; the failure and its messages are in
// conc.branch.test.ts, a stopped layout is in node-in-box-pad.test.ts and
// aux-edge-too-long-2781.test.ts.
const REPRO_2825 = `digraph CrashPOC {
  concentrate=true

  subgraph cluster_outer {
    subgraph cluster_inner {
      A -> B -> C -> D
      B -> E
      I -> H -> C -> F
      D -> G

      P [shape=point style=invis]
      {B C D E F} -> P [constraint="false" style=invis]
    }

    H -> A
    {rank=same; H; B}
  }
}
`;

/** Carried 16.1.3 `dot -Tplain` (`GVBINDIR=/tmp/ghl1613-carried`); its stderr is empty. */
const NATIVE_2825_PLAIN = `graph 1 4.7222 4.0556
node A 2.7083 2.5833 0.75 0.5 A solid ellipse black lightgrey
node B 1.7083 3.5833 0.75 0.5 B solid ellipse black lightgrey
node C 1.7083 2.5833 0.75 0.5 C solid ellipse black lightgrey
node D 1.2083 1.5833 0.75 0.5 D solid ellipse black lightgrey
node E 0.70833 2.5833 0.75 0.5 E solid ellipse black lightgrey
node I 3.7083 2.5833 0.75 0.5 I solid ellipse black lightgrey
node H 2.7083 3.5833 0.75 0.5 H solid ellipse black lightgrey
node F 2.2083 1.5833 0.75 0.5 F solid ellipse black lightgrey
node G 1.2083 0.58333 0.75 0.5 G solid ellipse black lightgrey
node P 4.3611 2.5833 0.05 0.05 P invis point black lightgrey
edge A B 4 2.5014 2.7984 2.3647 2.9313 2.1828 3.1081 2.0277 3.2589 solid black
edge B C 4 1.7083 3.3291 1.7083 3.2279 1.7083 3.1073 1.7083 2.9936 solid black
edge B E 4 1.5011 3.368 1.3644 3.235 1.1825 3.0582 1.0274 2.9074 solid black
edge B P 10 1.9995 3.4171 2.0668 3.3861 2.139 3.356 2.2083 3.3333 3.0689 3.0514 3.5009 3.5097 4.2083 2.9444 4.2639 2.9 4.2998 2.8313 4.3227 2.7667 invis black
edge C D 4 1.5924 2.344 1.5337 2.2298 1.461 2.0885 1.3947 1.9596 solid black
edge C F 4 1.8243 2.344 1.883 2.2298 1.9557 2.0885 2.022 1.9596 solid black
edge C P 10 1.8853 2.8059 1.9985 2.9296 2.1569 3.0718 2.3333 3.1389 2.6968 3.2771 3.742 3.3252 4.0833 3.1389 4.2191 3.0648 4.2899 2.8993 4.326 2.7681 invis black
edge D G 4 1.2083 1.3291 1.2083 1.2279 1.2083 1.1073 1.2083 0.99355 solid black
edge D P 10 1.4996 1.7493 1.5669 1.7803 1.6391 1.8104 1.7083 1.8333 2.7842 2.189 3.2712 1.6964 4.2083 2.3333 4.2385 2.3538 4.2641 2.3825 4.2852 2.4128 invis black
edge E P 10 0.8853 2.8059 0.99851 2.9296 1.1569 3.0718 1.3333 3.1389 1.9046 3.3561 3.547 3.4317 4.0833 3.1389 4.2191 3.0648 4.2899 2.8993 4.326 2.7681 invis black
edge I H 4 3.5014 2.7984 3.3647 2.9313 3.1828 3.1081 3.0277 3.2589 solid black
edge H A 4 2.7083 3.3291 2.7083 3.2279 2.7083 3.1073 2.7083 2.9936 solid black
edge H C 4 2.5011 3.368 2.3644 3.235 2.1825 3.0582 2.0274 2.9074 solid black
edge F P 7 2.5713 1.6584 3.0006 1.7459 3.7186 1.9416 4.2083 2.3333 4.2368 2.3561 4.2617 2.3857 4.2827 2.4162 invis black
stop
`;

/** The cluster boxes of the same build's `dot -Tsvg`. */
const NATIVE_2825_BOXES = [
  ['cluster_outer', '8,-8 8,-284 332,-284 332,-8 8,-8'],
  ['cluster_inner', '16,-16 16,-212 324,-212 324,-16 16,-16'],
];

describe('a rank set that takes nodes out of concentrated clusters (corpus 2825)', () => {
  it('-Tplain equals native and nothing is printed', () => {
    expect(renderStderr(REPRO_2825, 'dot', 'plain'))
      .toEqual({ stdout: NATIVE_2825_PLAIN, stderr: '', error: null });
  });

  it('draws native\'s cluster boxes', () => {
    const boxes = [...renderSvg(REPRO_2825, 'dot')
      .matchAll(/<title>(cluster_\w+)<\/title>\s*<polygon[^>]*points="([^"]*)"/g)].map((m) => [m[1], m[2]]);
    expect(boxes).toEqual(NATIVE_2825_BOXES);
  });
});

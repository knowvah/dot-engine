// SPDX-License-Identifier: EPL-2.0
//
// Upstream issue 2869, `test_2869` (tests/test_regression.py:7312, graphviz
// 16.1.3): labels whose first line is empty (`\n`, `\l`, `\r` first) left the
// first text span's `layout` and `free_layout` fields uninitialised, and
// `gvFreeLayout` freed them when `dot` read the next graph. Upstream's test
// feeds three graphs to one `dot -Tsvg` run and checks only that it does not
// crash. Its source is inline, not a corpus file, so it is pinned here.
//
// This is a pin, not a red test. Native's hazard (an uninitialised C field
// freed between graphs) has no TypeScript analogue: span records are built
// whole and collected by the GC. What is pinned is the output. The port's
// `parse` reads one graph, so the three graphs are rendered in turn, in
// upstream's order. Native's three-graph run writes three documents that are
// byte-identical to each graph rendered alone, so each is compared with its
// own document. No single guard decides these outputs (#357 T3).
//
// Native carried 16.1.3's stdout; stderr is empty for each:
//   GVBINDIR=/tmp/ghl1613-carried \
//     ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot -T<svg|plain> <three-graph source>
// @see https://gitlab.com/graphviz/graphviz/-/issues/2869
// @see lib/common/labels.c:make_label
// @see lib/common/labels.c:make_simple_label
import { describe, it } from 'vitest';
import { expectNative, expectQuietConsole, type NativeCase } from '../../test/helpers/native-pin.js';

/** Upstream's three graphs, in order, each verbatim from its one-line source. */
const CASES: NativeCase[] = [
  {
    name: 'graph 1: one- and two-line labels',
    src: `digraph { A [label="line 1"]; B [label="line 1\\nline 2"] }`,
    canvas: { width: '158pt', height: '67pt', viewBox: '0.00 0.00 158.00 67.00' },
    svgBody: `<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 62.83)">
<polygon fill="white" stroke="none" points="-4,4 -4,-62.83 154.34,-62.83 154.34,4 -4,4"/>
<!-- A -->
<g id="node1" class="node">
<title>A</title>
<ellipse fill="none" stroke="black" cx="32.76" cy="-29.42" rx="32.76" ry="18"/>
<text xml:space="preserve" text-anchor="middle" x="32.76" y="-25.22" font-family="Times,serif" font-size="14.00">line 1</text>
</g>
<!-- B -->
<g id="node2" class="node">
<title>B</title>
<ellipse fill="none" stroke="black" cx="116.76" cy="-29.42" rx="33.58" ry="29.42"/>
<text xml:space="preserve" text-anchor="middle" x="116.76" y="-33.62" font-family="Times,serif" font-size="14.00">line 1</text>
<text xml:space="preserve" text-anchor="middle" x="116.76" y="-16.82" font-family="Times,serif" font-size="14.00">line 2</text>
</g>
</g>
</svg>
`,
    plain: `graph 1 2.0881 0.8171
node A 0.455 0.40855 0.91 0.5 "line 1" solid ellipse black lightgrey
node B 1.6217 0.40855 0.93285 0.8171 "line 1\\nline 2" solid ellipse black lightgrey
stop
`,
  },
  {
    name: 'graph 2: labels that start with an empty line',
    src: `digraph { A [label="\\nline 2"]; B [label="\\n"]; C [label="\\lleft"]; D [label="\\rright"] }`,
    canvas: { width: '298pt', height: '66pt', viewBox: '0.00 0.00 298.00 66.00' },
    svgBody: `<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 61.7)">
<polygon fill="white" stroke="none" points="-4,4 -4,-61.7 293.59,-61.7 293.59,4 -4,4"/>
<!-- A -->
<g id="node1" class="node">
<title>A</title>
<ellipse fill="none" stroke="black" cx="33.58" cy="-28.85" rx="33.58" ry="28.85"/>
<text xml:space="preserve" text-anchor="middle" x="33.58" y="-16.65" font-family="Times,serif" font-size="14.00">line 2</text>
</g>
<!-- B -->
<g id="node2" class="node">
<title>B</title>
<ellipse fill="none" stroke="black" cx="112.58" cy="-28.85" rx="27" ry="18"/>
</g>
<!-- C -->
<g id="node3" class="node">
<title>C</title>
<ellipse fill="none" stroke="black" cx="184.58" cy="-28.85" rx="27" ry="28.85"/>
<text xml:space="preserve" text-anchor="middle" x="184.58" y="-16.65" font-family="Times,serif" font-size="14.00">left</text>
</g>
<!-- D -->
<g id="node4" class="node">
<title>D</title>
<ellipse fill="none" stroke="black" cx="259.58" cy="-28.85" rx="30.01" ry="28.85"/>
<text xml:space="preserve" text-anchor="middle" x="259.58" y="-16.65" font-family="Times,serif" font-size="14.00">right</text>
</g>
</g>
</svg>
`,
    plain: `graph 1 4.0221 0.80139
node A 0.46643 0.40069 0.93285 0.80139 "\\nline 2" solid ellipse black lightgrey
node B 1.5636 0.40069 0.75 0.5 "\\n" solid ellipse black lightgrey
node C 2.5636 0.40069 0.75 0.80139 "\\lleft" solid ellipse black lightgrey
node D 3.6053 0.40069 0.83363 0.80139 "\\rright" solid ellipse black lightgrey
stop
`,
  },
  {
    name: 'graph 3: the empty graph',
    src: `digraph {}`,
    canvas: { width: '8pt', height: '8pt', viewBox: '0.00 0.00 8.00 8.00' },
    svgBody: `<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 4)">
<polygon fill="white" stroke="none" points="-4,4 -4,-4 4,-4 4,4 -4,4"/>
</g>
</svg>
`,
    plain: `graph 1 0 0
stop
`,
  },
];

expectQuietConsole();

describe('upstream test_2869: labels that start with an empty line', () => {
  it('renders the three graphs in upstream order, each equal to native', () => {
    for (const c of CASES) expectNative(c);
  });

  it.each(CASES)('$name equals native on its own', (c) => {
    expectNative(c);
  });
});

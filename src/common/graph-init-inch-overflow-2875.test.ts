// SPDX-License-Identifier: EPL-2.0
//
// Upstream issue 2875, `test_2875` (tests/test_regression.py:7445, graphviz
// 16.1.3): inch attributes out of the `int` range overflowed when converted to
// points. Upstream renders `digraph { <attribute>; a -> b }` for five
// attributes and checks only that dot does not crash. The sources are inline,
// not corpus files, so they are pinned here.
//
// This is a pin, not a red test. The port already equalled native on all
// five before #357. One guard decides one case (#357 T3, journalled):
//   - `ranksep=36448364`: `croundInt` in `parseSepAttrs` clamps
//     `GD_ranksep` at INT_MAX (#358), so `a` sits 2147483647 pt above `b`
//     (2.9826e+07 in). Without the clamp the plain case below fails.
//   - `page=…`: a no-op on svg and plain on both sides (no pagination,
//     docs/known-divergences.md); `size=…`: larger than the drawing, so no
//     scaling; `nodesep=…`: `a` and `b` share no rank. Their outputs equal
//     the attribute-free drawing's.
//
// Native carried 16.1.3's stdout; stderr is empty for each:
//   GVBINDIR=/tmp/ghl1613-carried \
//     ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot -T<svg|plain> <source>
// @see https://gitlab.com/graphviz/graphviz/-/issues/2875
// @see lib/common/input.c:graph_init
// @see lib/common/emit.c:init_job_pagination
import { describe, it } from 'vitest';
import { expectNative, expectQuietConsole, type NativeCase } from '../../test/helpers/native-pin.js';
import type { SvgCanvas } from '../../test/helpers/svg-body.js';

/**
 * Native's output for `digraph { a -> b }`, which the `page`, `size` and
 * `nodesep` cases equal (the header says why).
 */
const ATTR_FREE_CANVAS: SvgCanvas = { width: '62pt', height: '116pt', viewBox: '0.00 0.00 62.00 116.00' };

/** {@link ATTR_FREE_CANVAS}'s drawing: its svg from `<g id="graph0"` on. */
const ATTR_FREE_SVG_BODY = `<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 112)">
<polygon fill="white" stroke="none" points="-4,4 -4,-112 58,-112 58,4 -4,4"/>
<!-- a -->
<g id="node1" class="node">
<title>a</title>
<ellipse fill="none" stroke="black" cx="27" cy="-90" rx="27" ry="18"/>
<text xml:space="preserve" text-anchor="middle" x="27" y="-85.8" font-family="Times,serif" font-size="14.00">a</text>
</g>
<!-- b -->
<g id="node2" class="node">
<title>b</title>
<ellipse fill="none" stroke="black" cx="27" cy="-18" rx="27" ry="18"/>
<text xml:space="preserve" text-anchor="middle" x="27" y="-13.8" font-family="Times,serif" font-size="14.00">b</text>
</g>
<!-- a&#45;&gt;b -->
<g id="edge1" class="edge">
<title>a&#45;&gt;b</title>
<path fill="none" stroke="black" d="M27,-71.7C27,-64.41 27,-55.73 27,-47.54"/>
<polygon fill="black" stroke="black" points="30.5,-47.62 27,-37.62 23.5,-47.62 30.5,-47.62"/>
</g>
</g>
</svg>
`;

/** {@link ATTR_FREE_CANVAS}'s drawing as plain. */
const ATTR_FREE_PLAIN = `graph 1 0.75 1.5
node a 0.375 1.25 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 0.99579 0.375 0.89454 0.375 0.77398 0.375 0.66022 solid black
stop
`;

/** One case per upstream parameter, in upstream's order. */
const CASES: NativeCase[] = [
  {
    name: 'page=900000000000009',
    src: `digraph { page=900000000000009; a -> b }`,
    canvas: ATTR_FREE_CANVAS,
    svgBody: ATTR_FREE_SVG_BODY,
    plain: ATTR_FREE_PLAIN,
  },
  {
    name: 'page="900000000000009,1"',
    src: `digraph { page="900000000000009,1"; a -> b }`,
    canvas: ATTR_FREE_CANVAS,
    svgBody: ATTR_FREE_SVG_BODY,
    plain: ATTR_FREE_PLAIN,
  },
  {
    name: 'size=900000000000009',
    src: `digraph { size=900000000000009; a -> b }`,
    canvas: ATTR_FREE_CANVAS,
    svgBody: ATTR_FREE_SVG_BODY,
    plain: ATTR_FREE_PLAIN,
  },
  {
    name: 'ranksep=36448364',
    src: `digraph { ranksep=36448364; a -> b }`,
    // Code review: height -2147483569pt is native's signed int overflow of the
    // clamped ranksep, pinned from the carried 16.1.3 build, not a designed
    // value. Revisit if the oracle is rebuilt on another compiler or libc, or
    // if upstream clamps the height.
    canvas: { width: '62pt', height: '-2147483569pt', viewBox: '0.00 0.00 62.00 2147483647.00' },
    svgBody: `<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 2147483723)">
<polygon fill="white" stroke="none" points="-4,4 -4,-2147483723 58,-2147483723 58,4 -4,4"/>
<!-- a -->
<g id="node1" class="node">
<title>a</title>
<ellipse fill="none" stroke="black" cx="27" cy="-2147483701" rx="27" ry="18"/>
<text xml:space="preserve" text-anchor="middle" x="27" y="-2147483696.8" font-family="Times,serif" font-size="14.00">a</text>
</g>
<!-- b -->
<g id="node2" class="node">
<title>b</title>
<ellipse fill="none" stroke="black" cx="27" cy="-18" rx="27" ry="18"/>
<text xml:space="preserve" text-anchor="middle" x="27" y="-13.8" font-family="Times,serif" font-size="14.00">b</text>
</g>
<!-- a&#45;&gt;b -->
<g id="edge1" class="edge">
<title>a&#45;&gt;b</title>
<path fill="none" stroke="black" d="M27,-2147483682.6C27,-2147260488.7 27,-286696.33 27,-47.71"/>
<polygon fill="black" stroke="black" points="30.5,-47.91 27,-37.91 23.5,-47.91 30.5,-47.91"/>
</g>
</g>
</svg>
`,
    plain: `graph 1 0.75 2.9826e+07
node a 0.375 2.9826e+07 0.75 0.5 a solid ellipse black lightgrey
node b 0.375 0.25 0.75 0.5 b solid ellipse black lightgrey
edge a b 4 0.375 2.9826e+07 0.375 2.9823e+07 0.375 3981.9 0.375 0.66258 solid black
stop
`,
  },
  {
    name: 'nodesep=36448364',
    src: `digraph { nodesep=36448364; a -> b }`,
    canvas: ATTR_FREE_CANVAS,
    svgBody: ATTR_FREE_SVG_BODY,
    plain: ATTR_FREE_PLAIN,
  },
];

expectQuietConsole();

describe('upstream test_2875: out-of-range inch attributes', () => {
  it.each(CASES)('$name equals native', (c) => {
    expectNative(c);
  });
});

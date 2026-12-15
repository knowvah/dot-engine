// SPDX-License-Identifier: EPL-2.0
//
// Upstream issue 2884, `test_2884` (tests/test_regression.py:7361, graphviz
// 16.1.3): `-Tsvg` read a fill colour after it was freed when it replayed a
// `_background` drawing over a gradient `bgcolor`. The `_background` polygon
// sets no colour of its own, so it takes the fill colour `bgcolor` left: the
// gradient's first stop, `red`. Upstream checks that the polygon's fill is
// `red`. Its source is inline, not a corpus file, so it is pinned here.
//
// This is a pin, not a red test. The port keeps colours as strings, so no
// freed buffer exists to read, and the replay's fill is the gradient's first
// stop. Graphviz 16.1.3 (a55c38804) keeps the stop colours until the replay
// ends, so pristine and carried 16.1.3 print `red` too.
// docs/known-divergences.md A13 still describes 16.1.2's freed `fill=""`
// (#402). No single guard decides
// the output (#357 T3).
//
// Native carried 16.1.3's stdout; stderr is empty:
//   GVBINDIR=/tmp/ghl1613-carried \
//     ~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot -T<svg|plain> <source>
// @see https://gitlab.com/graphviz/graphviz/-/issues/2884
// @see lib/common/emit.c:emit_background
// @see plugin/core/gvrender_core_svg.c:svg_polygon
import { describe, expect, it } from 'vitest';
import { expectQuietConsole } from '../../test/helpers/native-pin.js';
import { renderStderr } from '../../test/helpers/stderr.js';
import { svgCanvas, svgFromGraph0 } from '../../test/helpers/svg-body.js';

/** `test_2884`'s source, verbatim. */
const SRC = `graph { bgcolor="red:blue"; _background="P 3 0 0 0 40 40 40 "; }`;

const NATIVE_CANVAS = { width: '8pt', height: '8pt', viewBox: '0.00 0.00 8.00 8.00' };

/** Native's svg from `<g id="graph0"` on. */
const NATIVE_SVG_BODY = `<g id="graph0" class="graph" transform="scale(1 1) rotate(0) translate(4 4)">
<defs>
<linearGradient id="graph0_l_0" gradientUnits="userSpaceOnUse" x1="-4" y1="0" x2="4" y2="0" >
<stop offset="0" style="stop-color:red;stop-opacity:1.;"/>
<stop offset="1" style="stop-color:blue;stop-opacity:1.;"/>
</linearGradient>
</defs>
<polygon fill="url(#graph0_l_0)" stroke="none" points="-4,4 -4,-4 4,-4 4,4 -4,4"/>
<polygon fill="red" stroke="none" points="0,0 0,-40 40,-40 0,0"/>
</g>
</svg>
`;

const NATIVE_PLAIN = `graph 1 0 0
stop
`;

/** Upstream's assertion, verbatim. */
const UPSTREAM_RE = /<polygon fill="red" stroke="none" points="0,0 /;

expectQuietConsole();

describe('upstream test_2884: _background replayed over a gradient bgcolor', () => {
  it('draws the svg native draws, the _background polygon filled as upstream checks', () => {
    const r = renderStderr(SRC, 'dot', 'svg');
    expect(r.error).toBeNull();
    expect(r.stderr).toBe('');
    expect(svgCanvas(r.stdout)).toEqual(NATIVE_CANVAS);
    expect(svgFromGraph0(r.stdout)).toBe(NATIVE_SVG_BODY);
    // the gradient's first stop, by upstream's own check
    expect(r.stdout).toMatch(UPSTREAM_RE);
  });

  it('writes the plain native writes', () => {
    const r = renderStderr(SRC, 'dot', 'plain');
    expect(r.error).toBeNull();
    expect(r.stderr).toBe('');
    expect(r.stdout).toBe(NATIVE_PLAIN);
  });
});

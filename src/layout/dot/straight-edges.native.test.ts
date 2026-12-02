// SPDX-License-Identifier: EPL-2.0

/**
 * Last-bit arithmetic of `bend` and the `makeStraightEdges` fan against the
 * native oracle (carried graphviz 16.1.2, `-Kneato -Tdot`).
 *
 * Each input pins every node (`pos="x,y!"`, eighths of an inch, bounding box
 * at the origin, so no translation rounds anything) and turns clipping and
 * arrowheads off, so `pos` prints the control points as `bend` / the fan left
 * them. The geometry puts one control coordinate at exactly 0 in real
 * arithmetic; what is printed is the rounding residue, which differs between
 * the expressions the oracle's compiler emits and a plain transcription:
 *
 *  - `a = midpt - v / magV * r` is one fused multiply-subtract (arm64 `fmla`
 *    on the negated quotient);
 *  - `DIST` is `sqrt(fma(dx, dx, dy * dy))`, not `hypot`;
 *  - `hypot` is the host libm's, which is exact on Pythagorean pairs where
 *    V8's `Math.hypot` is one ulp off (`hypot(63, 216)`).
 *
 * Probes: `plans/issue-323-routespl-audit/harness/probes/t5-neato-*.gv`.
 *
 * @see lib/common/routespl.c:bend
 * @see lib/common/routespl.c:makeStraightEdges
 */

import { describe, it, expect } from 'vitest';
import { parse, render } from '../../index.js';

const PINNED_ATTRS = `node [shape=box, fixedsize=true, height=0.5, width=0.75, label=""];
	edge [headclip=false, tailclip=false, arrowhead=none];`;

/** `pos` of every edge in `-Tdot` output, in output order. */
function edgePositions(dotOutput: string): string[] {
  return [...dotOutput.matchAll(/->[^[]*\[pos="([^"]*)"/g)].map((m) => m[1] as string);
}

function neatoEdgePositions(body: string): string[] {
  const src = `digraph {\n\t${body}\n}\n`;
  return edgePositions(render(parse(src), 'dot', { engine: 'neato' }));
}

/** A pinned 3-cycle a -> b -> c -> a; `a` is as wide as its x so the bbox starts at 0. */
function pinnedCycle(a: string, aWidth: number, b: string, c: string): string {
  return `splines=curved;
	${PINNED_ATTRS}
	a [pos="${a}!", width=${aWidth}];
	b [pos="${b}!"];
	c [pos="${c}!"];
	a -> b;
	b -> c;
	c -> a;`;
}

describe('bend: control point as the oracle computes it', () => {
  it('fuses midpt - v / magV * r (t5-neato-bend-fms)', () => {
    // unfused: the first control x is 0
    expect(neatoEdgePositions(pinnedCycle('0.875,0.25', 1.75, '3.125,10.25', '17,8.625'))).toEqual([
      '63,18 8.7431e-15,345.6 8.7431e-15,345.6 225,738',
      '225,738 866.75,821.75 866.75,821.75 1224,621',
      '1224,621 828.52,134.48 828.52,134.48 63,18',
    ]);
  });

  it('takes DIST as sqrt(fma(dx, dx, dy * dy)) (t5-neato-bend-dist)', () => {
    // with Math.hypot for DIST: 1.0693e-14
    expect(neatoEdgePositions(pinnedCycle('0.25,1.375', 0.5, '1.25,5.125', '12,0.25'))).toEqual([
      '18,153.12 3.827e-15,302.52 3.827e-15,302.52 90,423.12',
      '90,423.12 643.48,281.9 643.48,281.9 864,72.12',
      '864,72.12 568.31,0 568.31,0 18,153.12',
    ]);
  });

  it('takes magV from libm hypot (t5-neato-bend-hypot)', () => {
    // with Math.hypot for magV: 8.0189e-15
    expect(neatoEdgePositions(pinnedCycle('1.875,0.25', 3.75, '4.125,15.25', '10.5,6.625'))).toEqual([
      '135,18 5.6517e-14,590.4 5.6517e-14,590.4 297,1098',
      '297,1098 596.53,925.15 596.53,925.15 756,477',
      '756,477 472.06,95.358 472.06,95.358 135,18',
    ]);
  });
});

describe('makeStraightEdges: multi-edge spread as the oracle computes it', () => {
  it('takes l_perp from libm hypot (t5-neato-fan-hypot)', () => {
    // perp = (-216, 63): libm hypot is exactly 225, Math.hypot one ulp above,
    // which leaves 2.8422e-14 where 216 - 225 * 216 / l_perp cancels
    const pos = neatoEdgePositions(`splines=line;
	nodesep=6.25;
	${PINNED_ATTRS}
	a [pos="3,0.25!", width=6];
	b [pos="3.875,3.25!"];
	a -> b;
	a -> b;`);
    expect(pos).toEqual([
      '216,63 0,126 63,342 279,279',
      '216,63 432,0 495,216 279,279',
    ]);
  });
});

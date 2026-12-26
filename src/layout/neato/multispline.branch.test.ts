// SPDX-License-Identifier: EPL-2.0

/**
 * Branch coverage for makeMultiSpline (the HAVE_GTS multiplicity/
 * boundary-port router). Only `makeMultiSpline` and `mkRouter` are
 * exported from multispline.ts — every internal helper (mkCtrlPts,
 * mkPoly, genroute, tweakEnd, routeMember, chainOf, ...) is reached only
 * by driving the full neato render pipeline through splines.ts, so these
 * scenarios are crafted dot sources (pinned positions, deterministic
 * headless text measurement, so output is stable) rather than unit
 * calls. Assertions pin the exact `d` path strings, per the project's
 * no-vacuous-test policy (D1) — output is deterministic given pinned
 * `pos=...!` coordinates and the headless Estimate text measurer.
 *
 * IMPORTANT routing-entry subtlety (verified by direct function-hit
 * instrumentation, not assumed): splines.ts's withVconfig only calls
 * makeMultiSpline when `(count > 1 || boundaryPort)` AND the coarse
 * edgePath is not itself a 2-point clear line (`route.length===2 &&
 * !boundaryPort` shortcuts to makeStraightEdges in splines.ts,
 * *without* ever entering this module). A plain multi-edge with no
 * intervening obstacle (e.g. two isolated nodes 4 units apart) never
 * touches makeMultiSpline at all — only a `boundaryPort` (compass
 * port) or a real coarse-level obstruction routes into it. Every
 * scenario below was confirmed via `f` (function-hit) coverage data to
 * actually enter genroute, not merely to produce a plausible-looking
 * multi-edge render.
 *
 * @see lib/neatogen/multispline.c
 */

import { describe, test, expect } from 'vitest';
import { renderSvg } from '../../index.js';

function paths(svg: string): string[] {
  return (svg.match(/\sd="([^"]+)"/g) ?? []).map((m) => m.trim());
}

// ---------------------------------------------------------------------------
// A single boundary-port edge with a real intervening obstacle: the ONLY way
// to force entry into makeMultiSpline for a non-multiplicity edge, and the
// corridor is non-trivial (pl.length > 2), so this exercises genroute's
// `mult === 1 || concentrate` fast path (routeMember on the whole corridor)
// for real — confirmed via function-hit data (routeMember, finishEdge,
// tweakPath, polyEdges all fire exactly once).
// ---------------------------------------------------------------------------

describe('makeMultiSpline — single boundary-port edge through a real corridor', () => {
  test('a compass-port edge with an intervening obstacle routes via routeMember', () => {
    const dot = `
      graph G {
        layout=neato
        splines=true
        node [shape=box width=0.5 height=0.35]
        a [pos="-2,0!"]
        b [pos="4,0!"]
        o [pos="1,0!"]
        a -- b [tailport=e, headport=w]
      }
    `;
    const svg = renderSvg(dot, 'neato');
    const ds = paths(svg);
    // from the native oracle with patches 0035 and 0036 (graphviz!5269): the
    // triangles differ from those of GTS, and the route goes through others
    expect(ds).toEqual([
      'd="M36,-12.6C36,-12.6 157.89,-33.41 255.7,-28.9 334.31,-25.27 432,-12.6 432,-12.6"',
    ]);
  });
});

// ---------------------------------------------------------------------------
// Multiplicity edges through a corridor engineered to match the accepted
// golden fixture's shape (test/golden/inputs/neato-multispline.dot):
// near-collinear "in the way" nodes (m1/m2, offset a few hundredths of a
// unit off the direct line) force the OUTER edgePath visibility graph to
// see a real obstruction, so the coarse `route.length !== 2` and
// makeMultiSpline is genuinely entered with mult > 1.
// ---------------------------------------------------------------------------

const corridorGraph = (extra: string, edgeCount: number): string => `
  graph G {
    layout=neato
    splines=true
    ${extra}
    node [shape=ellipse width=0.5 height=0.35]
    o1 [pos="-1,0!"]
    o2 [pos="5,0!"]
    o3 [pos="2,-1.2!"]
    a  [pos="0,0!"]
    b  [pos="4,0!"]
    m1 [pos="1.3,0.05!"]
    m2 [pos="2.7,-0.05!"]
    ${'a -- b\n    '.repeat(edgeCount)}
  }
`;

describe('makeMultiSpline — concentrate collapses a real multi-edge corridor', () => {
  test('concentrate=true routes the 3x edge as one full spline through the corridor', () => {
    const svg = renderSvg(corridorGraph('concentrate=true', 3), 'neato');
    const ds = paths(svg);
    // `mult === 1 || concentrate` takes the single routeMember call on the
    // whole corridor polygon; tweakPath nudges BOTH endpoints (confirmed via
    // function-hit data: tweakEnd fires twice for this one genroute call).
    expect(ds).toEqual([
      'd="M111.08,-99.78C145.21,-92.26 222.14,-77.33 287.61,-79.08 322.64,-80.02 334.26,-73.72 365.83,-88.91 366.9,-89.42 367.95,-90.04 368.95,-90.73"',
    ]);
  });

  test('concentrate=true + splines=polyline dispatches routeMember to makePolyline', () => {
    const svg = renderSvg(corridorGraph('concentrate=true\n    splines=polyline', 3), 'neato');
    const ds = paths(svg);
    // Same corridor, but routeMember's `doPolyline` branch calls
    // makePolyline instead of routeSpline — the coordinates differ from the
    // splines=true case above even though the corridor geometry is identical.
    expect(ds).toEqual([
      'd="M111.26,-100.53C138.46,-95.4 186.81,-86.28 186.81,-86.28 186.81,-86.28 287.61,-79.08 287.61,-79.08 287.61,-79.08 365.83,-88.91 365.83,-88.91 365.83,-88.91 366.79,-89.85 368.23,-91.26"',
    ]);
  });
});

describe('makeMultiSpline — multiplicity fan through the corridor (no concentrate)', () => {
  test('a 4x parallel edge enters the mkCtrlPts bisector-fan path', () => {
    const svg = renderSvg(corridorGraph('', 4), 'neato');
    const ds = paths(svg);
    // Carried 16.1.3 oracle: `$DOT -Kneato -Tsvg`, GVBINDIR=/tmp/ghl1613-carried-all,
    // DOT=~/git/sseely/graphviz-carried-1613/build/cmd/dot/dot.
    // Until graphviz!5265 a member's Pshortestpath failed and all four got
    // makeSpline's one path. Real coverage of mkCtrlPts/raySeg/raySegIntersect/
    // triPoint (confirmed via function-hit data: bisect, raySeg, raySegIntersect,
    // triPoint, ctrlPtIdx, and mkCtrlPts each fire on this call).
    expect(ds).toEqual([
      'd="M111.14,-99.92C129.88,-95.87 160.27,-89.72 186.81,-86.28 231.36,-80.51 242.72,-77.88 287.61,-79.08 305.12,-79.55 350.05,-81.3 365.83,-88.91 366.57,-89.26 367.5,-89.94 368.55,-90.81"',
      'd="M110.35,-97.59C132.64,-89.43 170.59,-75.92 185.09,-72.99 207.56,-68.45 265.1,-63.93 287.98,-65.39 297.17,-65.98 361.77,-76.48 369.18,-81.95 369.92,-82.49 371.46,-85.03 373.2,-88.21"',
      'd="M110.5,-98.52C132.98,-91.55 171.21,-79.99 185.66,-77.42 230.5,-69.44 242.38,-67.59 287.86,-69.95 296.9,-70.42 360.49,-79.32 368.07,-84.27 368.68,-84.67 369.99,-86.4 371.55,-88.67"',
      'd="M111.03,-99.35C133.74,-93.56 171.9,-84.06 186.24,-81.85 230.94,-74.98 242.54,-72.73 287.74,-74.52 296.63,-74.87 359.21,-82.19 366.95,-86.59 367.89,-87.13 369.1,-88.25 370.42,-89.69"',
    ]);
  });
});

// ---------------------------------------------------------------------------
// Boundary-port multiplicity with a clear direct line: boundaryPort forces
// entry into makeMultiSpline even though the coarse edgePath is a 2-point
// straight line (the `!boundaryPort` guard in splines.ts is what normally
// shortcuts a clear line around makeMultiSpline entirely). This is a
// distinct entry combination from both cases above.
// ---------------------------------------------------------------------------

describe('makeMultiSpline — boundary port forces entry despite a clear direct line', () => {
  test('3x boundary-port edges on isolated nodes still enter genroute', () => {
    const dot = `
      graph G {
        layout=neato
        splines=true
        node [shape=ellipse width=0.5 height=0.35]
        a [pos="0,0!"]
        b [pos="4,0!"]
        a -- b [tailport=e, headport=w]
        a -- b [tailport=e, headport=w]
        a -- b [tailport=e, headport=w]
      }
    `;
    const svg = renderSvg(dot, 'neato');
    const ds = paths(svg);
    // Native graphviz 16.1.0 (`dot -Kneato -Tsvg`): the three members fan
    // above, below and through the line. The control points come from
    // mkCtrlPts / line_intersect, whose fused multiply-adds the port now
    // mirrors; unfused, every member collapsed onto y = -17.54.
    expect(ds).toEqual([
      'd="M36.17,-18C36.17,-36 287.83,-36 287.83,-18"',
      'd="M36.17,-18C36.17,0 287.83,0 287.83,-18"',
      'd="M36.17,-18C36.17,-18 287.83,-18 287.83,-18"',
    ]);
  });

  test('splines=polyline with 3x boundary-port edges on isolated nodes', () => {
    const dot = `
      graph G {
        layout=neato
        splines=polyline
        node [shape=ellipse width=0.5 height=0.35]
        a [pos="0,0!"]
        b [pos="4,0!"]
        a -- b [tailport=e, headport=w]
        a -- b [tailport=e, headport=w]
        a -- b [tailport=e, headport=w]
      }
    `;
    const svg = renderSvg(dot, 'neato');
    const ds = paths(svg);
    // Native graphviz 16.1.0 (`dot -Kneato -Tsvg`): the three members fan
    // above, below and through the line. The control points come from
    // mkCtrlPts / line_intersect, whose fused multiply-adds the port now
    // mirrors; unfused, every member collapsed onto y = -17.54.
    expect(ds).toEqual([
      'd="M36.17,-18C36.17,-36 287.83,-36 287.83,-18"',
      'd="M36.17,-18C36.17,0 287.83,0 287.83,-18"',
      'd="M36.17,-18C36.17,-18 287.83,-18 287.83,-18"',
    ]);
  });
});

// ---------------------------------------------------------------------------
// Control-point corridor (mkCtrlPts + line_intersect) arithmetic. The native
// binary fuses v + 100·cos/sin, DIST's sum of squares (sqrt, not hypot),
// v + (i·sep)·cos/sin and the first product of each dot() in libgvc's
// line_intersect. With those contractions the n3--n4 member polygons match
// native bit-for-bit; unfused, the port routed a member through a polygon
// native never builds. A rounding error puts an end point outside of the second
// one. Native could not route it, and gave both members one path, until
// graphviz!5265. Expected paths: the same carried 16.1.3 binary, `-Kneato -Tsvg`.
// ---------------------------------------------------------------------------

describe('mkCtrlPts — control points match the native contractions', () => {
  test('a member corridor with an end point outside by rounding is routed', () => {
    const dot = `
      graph G {
        layout=neato
        splines=true
        node [shape=ellipse width=0.5 height=0.35]
        n0 [pos="4.0,4.5!"]
        n1 [pos="1.5,3.0!"]
        n2 [pos="2.0,1.5!"]
        n3 [pos="6.0,4.5!"]
        n4 [pos="0.0,0.0!"]
        n5 [pos="4.0,2.0!"]
        n2 -- n5
        n2 -- n5
        n3 -- n4
        n3 -- n4
        n4 -- n1
        n4 -- n1
      }
    `;
    const ds = paths(renderSvg(dot, 'neato')).filter((d) => d.startsWith('d="M'));
    expect(ds).toEqual([
      'd="M183.47,-135.04C210.02,-144.34 259.17,-156.66 287.52,-161.15"',
      'd="M186.72,-125.89C215.09,-130.37 264.49,-142.75 291.07,-152.08"',
      'd="M458.88,-324.52C459.5,-321.91 459.84,-319.61 459.61,-318.2 455.66,-294 355.55,-150.45 336.57,-134.91'
        + ' 323.1,-123.88 64.23,-17.51 47.01,-14.97 45.94,-14.81 44.38,-14.8 42.53,-14.89"',
      'd="M454.05,-323.76C453.85,-322.57 453.58,-321.4 453.21,-320.28 445.84,-297.59 345.51,-161.64 327.06,-146.51'
        + ' 300.52,-124.75 79.97,-24.87 46.45,-17.54 45.51,-17.33 44.15,-17.2 42.55,-17.11"',
      'd="M25.81,-35.09C42.07,-76.53 93.58,-179.6 117.39,-218.45"',
      'd="M32.91,-32.42C56.7,-71.16 108.43,-174.68 124.66,-216.1"',
    ]);
  });
});

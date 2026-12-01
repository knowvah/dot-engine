// SPDX-License-Identifier: EPL-2.0

/**
 * Tests for the structured xdot draw-op exposure ({@link getDrawOps}).
 *
 * These assert the draw ops the xdot renderer emits and that survive the
 * typed round-trip: node shape ops (ellipse), text/label ops, font ops,
 * color ops (custom `color=` included) and edge ops (spline and arrowhead),
 * the last two pinned to native's xdot strings. Cluster ops are in
 * `xdot-public.clusters.test.ts`.
 */

import { describe, it, expect } from 'vitest';
import { parse } from '../parser/index.js';
import { getDrawOps } from './xdot-public.js';
import type { XdotOp } from '../xdot/index.js';
import { nativeOps } from '../../test/helpers/xdot-ops.js';

/** Edge and custom-colour probe. Native strings below: `dot -Txdot` of this
 *  source, carried graphviz 16.1.2, captured 2026-11-30. */
const SRC_RED_EDGE = 'digraph { a [color=red]; a -> b }';
const RED_EDGE_ROOT = 'c 9 -#fffffe00 C 7 -#ffffff P 4 0 0 0 108 54 108 54 0 ';
const RED_EDGE_NODE_A = 'c 7 -#ff0000 e 27 90 27 18 ';
const RED_EDGE_NODE_A_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 27 85.8 0 6.21 1 -a ';
const RED_EDGE_NODE_B = 'c 7 -#000000 e 27 18 27 18 ';
const RED_EDGE_NODE_B_LABEL = 'F 14 11 -Times-Roman c 7 -#000000 T 27 13.8 0 7 1 -b ';
const RED_EDGE_DRAW = 'c 7 -#000000 B 4 27 71.7 27 64.41 27 55.73 27 47.54 ';
const RED_EDGE_HDRAW = 'S 5 -solid c 7 -#000000 C 7 -#000000 P 3 30.5 47.62 27 37.62 23.5 47.62 ';

/** Lay out and collect draw ops for a DOT source. */
function opsFor(src: string): XdotOp[] {
  return getDrawOps(parse(src));
}

/** All `kind` discriminators present in an op list. */
function kindsOf(ops: XdotOp[]): string[] {
  return ops.map((o) => o.kind);
}

/** Label strings from every text op. */
function textsOf(ops: XdotOp[]): string[] {
  const out: string[] = [];
  for (const o of ops) if (o.kind === 'text') out.push(o.text.text);
  return out;
}

describe('getDrawOps — node shape ops', () => {
  it('emits an ellipse op for each default (ellipse-shaped) node', () => {
    const kinds = kindsOf(opsFor('digraph { a -> b }'));
    const ellipses = kinds.filter(
      (k) => k === 'filled_ellipse' || k === 'unfilled_ellipse',
    );
    expect(ellipses.length).toBe(2);
  });
});

describe('getDrawOps — text/label ops', () => {
  it('emits a text op carrying each node label string', () => {
    const texts = textsOf(opsFor('digraph { a -> b }'));
    expect(texts).toContain('a');
    expect(texts).toContain('b');
  });
});

describe('getDrawOps — font and color ops', () => {
  it('emits font ops for the labels', () => {
    const kinds = kindsOf(opsFor('digraph { a -> b }'));
    expect(kinds).toContain('font');
  });

  it('emits a pen-color op (color string present)', () => {
    const ops = opsFor('digraph { a -> b }');
    const colorOp = ops.find(
      (o) => o.kind === 'pen_color' || o.kind === 'fill_color',
    );
    expect(colorOp).toBeDefined();
    if (colorOp && (colorOp.kind === 'pen_color' || colorOp.kind === 'fill_color')) {
      expect(typeof colorOp.color).toBe('string');
      expect(colorOp.color.length).toBeGreaterThan(0);
    }
  });
});

describe('getDrawOps — edge ops and custom colours, as native writes them', () => {
  it('gives the edge its spline and arrowhead ops after the nodes', () => {
    const ops = opsFor(SRC_RED_EDGE);
    expect(ops).toEqual(nativeOps(
      RED_EDGE_ROOT,
      RED_EDGE_NODE_A, RED_EDGE_NODE_A_LABEL,
      RED_EDGE_NODE_B, RED_EDGE_NODE_B_LABEL,
      RED_EDGE_DRAW, RED_EDGE_HDRAW,
    ));
    const edgeOps = nativeOps(RED_EDGE_DRAW, RED_EDGE_HDRAW);
    expect(ops.slice(-edgeOps.length).map((o) => o.kind)).toEqual([
      'pen_color', 'unfilled_bezier', 'style', 'pen_color', 'fill_color', 'filled_polygon',
    ]);
  });

  it('applies color=red to node a as the pen colour #ff0000', () => {
    const ops = opsFor(SRC_RED_EDGE);
    const rootOps = nativeOps(RED_EDGE_ROOT).length;
    expect(ops[rootOps]).toEqual({ kind: 'pen_color', color: '#ff0000' });
    expect(ops[rootOps + 1].kind).toBe('unfilled_ellipse');
  });
});

describe('getDrawOps — typed discrimination', () => {
  it('returns a typed XdotOp[] consumers can switch on by kind', () => {
    const ops = opsFor('digraph { a }');
    expect(ops.length).toBeGreaterThan(0);
    // Every op carries a string `kind` discriminator.
    expect(ops.every((o) => typeof o.kind === 'string')).toBe(true);
  });
});

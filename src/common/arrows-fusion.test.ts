// SPDX-License-Identifier: EPL-2.0

/**
 * The multiply-adds clang fuses in lib/common/arrows.c and geom.h's DIST2.
 * Expected values: the C statements compiled with `cc -O2` on arm64
 * (contraction on, as the oracle) and printed with %.17g; with contraction off
 * every one of these inputs gives another result.
 */

import { describe, expect, it } from 'vitest';
import {
  ARR_LENFACT_BOX, ARR_LENFACT_CURVE, ARR_LENFACT_DOT,
  ARR_TYPE_BOX, ARR_TYPE_CURVE, ARR_TYPE_DOT, ARR_TYPE_TEE,
} from './arrows-constants.js';
import { genTee } from './arrows-shapes-poly.js';
import { miterShape } from './arrows-shapes-util.js';
import { arrowLengthOne, dispatchSimple } from './arrows-shapes.js';
import type { ResolvedArrow } from './arrows-types.js';
import { approxEqPt } from './splines-geom.js';

const MILLIPOINT = 0.001;

function arrow(type: number, lenfact: number): ResolvedArrow {
  return { type, open: false, left: false, right: false, lenfact };
}

describe('arrows.c: fused multiply-adds', () => {
  it('miter_shape: P1.x', () => {
    const shape = miterShape(
      { x: -9.5379824192489959, y: -3.7972292299293784 },
      { x: 1.5704725916119378, y: -1.2639989446997522 },
      { x: -2.4705172929641916, y: -6.9601063248012514 },
      1.9601216654903622,
    );
    expect(shape[1]).toEqual({ x: 1.3525685836266599, y: -0.30846920723203236 });
  });

  it('miter_shape: P3.x and P2.x', () => {
    const shape = miterShape(
      { x: 6.1448458526532104, y: 8.8927315464161261 },
      { x: -4.9747683611186488, y: 8.491922382131829 },
      { x: 3.8249291170066142, y: 4.3187016073058517 },
      3.8859729061791861,
    );
    expect(shape[0]).toEqual({ x: 3.0493964392061996, y: 6.8369070640443734 });
    expect(shape[2]).toEqual({ x: -4.1421970504863035, y: 10.247491056266115 });
  });

  it('miter_shape: P1.y and P2.y', () => {
    const p1 = miterShape(
      { x: 7.3605733753302731, y: -4.6084232475381857 },
      { x: -6.5515066833339857, y: 0.88723648986829051 },
      { x: 9.3831655897495878, y: -1.2932976927528381 },
      1.9955111265912651,
    )[1];
    expect(p1).toEqual({ x: -6.9180828052618377, y: -0.040738785082352326 });
    const p2 = miterShape(
      { x: 11.465598852208187, y: 4.7404201155605721 },
      { x: -2.21883490836681, y: -0.95189167097587735 },
      { x: -7.3590352105258034, y: -0.29342997649988067 },
      2.4840828820016618,
    )[2];
    expect(p2).toEqual({ x: -2.3766513169335641, y: -2.1838660710144953 });
  });

  it('arrow_type_tee: p + u * 0.2 and p + u * 0.6', () => {
    const tee = (p: number[], u: number[], penwidth: number) => {
      const op = genTee({ x: p[0]!, y: p[1]! }, { x: u[0]!, y: u[1]! }, 1, penwidth, 0).ops[0]!;
      return op.kind === 'polygon' ? [op.points[0], op.points[2]] : [];
    };
    expect(tee([-145.36262771182845, -34.081952792461614], [-8.4628795038977422, -2.8207005316799041], 8.9362046724734068))
      .toEqual([
        { x: -146.78078020249086, y: -43.957653425187559 },
        { x: -155.80733306740976, y: -28.160174630064045 },
      ]);
    expect(tee([-83.706285176741375, -169.90901432878348], [-0.59409903088046723, -3.6158717897677342], 5.0818573906040267))
      .toEqual([
        { x: -80.502372415133564, y: -173.01042434829836 },
        { x: -87.971755607021223, y: -173.26857500244446 },
      ]);
  });

  it.each([
    [[118.67781399899312, -212.68052378429678], [4.4752687457325635, -5.6475201048829033], 3.8530381828020883,
      [124.84293282418952, -220.46049701206084]],
    [[62.979230817607011, 19.315463597735636], [9.0345376743452661, 6.7132837383585686], 4.9291993235330791,
      [71.378783737632659, 25.556933816613991]],
  ])('arrow_type_box: p + u * 0.8, tip %j', (p, u, penwidth, m) => {
    const { ops } = dispatchSimple(
      arrow(ARR_TYPE_BOX, ARR_LENFACT_BOX), { x: p[0]!, y: p[1]! }, { x: u[0]!, y: u[1]! }, 1, penwidth,
    );
    const shaft = ops[1]!;
    expect(shaft.kind === 'polyline' ? shaft.points[0] : null).toEqual({ x: m[0], y: m[1] });
  });

  it.each([
    ['tee', ARR_TYPE_TEE, 0.25, 1.5415825961259548, 11.789202476914701, 13.330785073040655],
    ['box', ARR_TYPE_BOX, 0.75, 2.2299833497306154, 2.1689291260749282, 17.809339686017079],
    ['dot', ARR_TYPE_DOT, ARR_LENFACT_DOT, 2.9641330491854809, 2.0446639285698058, 25.757728322053655],
    ['curve', ARR_TYPE_CURVE, ARR_LENFACT_CURVE, 2.3287305948050276, 4.2505628260412536, 25.412587361070905],
  ])('arrow_length_%s', (_name, type, lenfact, arrowsize, penwidth, length) => {
    expect(arrowLengthOne(arrow(type, lenfact), arrowsize, penwidth)).toBe(length);
  });
});

describe('geom.h: APPROXEQPT', () => {
  it('fuses DIST2, so a point on the tolerance circle is not equal', () => {
    const q = { x: 0.00076143432010513322, y: -0.00064824206602629038 };
    // two roundings would put it inside
    expect(q.x * q.x + q.y * q.y < MILLIPOINT * MILLIPOINT).toBe(true);
    expect(approxEqPt({ x: 0, y: 0 }, q, MILLIPOINT)).toBe(false);
  });
});

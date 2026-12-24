// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import type { Box } from '../model/geom.js';
import { parse } from '../parser/index.js';
import { createDefaultContext } from './default-context.js';
import { xdotBB } from './xdot-bb.js';

const box = (llx: number, lly: number, urx: number, ury: number): Box => ({ ll: { x: llx, y: lly }, ur: { x: urx, y: ury } });

function boxWith(ops: string, bb: Box): Box {
  const g = parse(`graph { _background="${ops}"; a }`);
  createDefaultContext().layout(g, 'neato'); // reads the ops and sets the text measurer
  g.info.bb = bb;
  return xdotBB(g);
}

describe('xdotBB', () => {
  it.each([
    ['filled ellipse', 'E 50 20 60 5', [-10, 0, 110, 40]],
    ['ellipse', 'e 50 20 5 60', [0, -40, 100, 80]],
    ['filled polygon', 'P 3 10 10 -20 30 5 90', [-20, 0, 100, 90]],
    ['polygon', 'p 3 10 10 130 -5 5 9', [0, -5, 130, 40]],
    ['filled bezier', 'b 4 0 0 1 50 2 -6 3 0', [0, -6, 100, 50]],
    ['bezier', 'B 4 0 0 -1 5 101 6 3 0', [-1, 0, 101, 40]],
    ['line', 'L 2 0 0 140 70', [0, 0, 140, 70]],
    ['an op inside', 'L 2 1 1 2 2', [0, 0, 100, 40]],
    ['polygon without points', 'P 0 ', [0, 0, 100, 40]],
    ['no drawing', 'c 7 -#ff0000 S 5 -solid', [0, 0, 100, 40]],
  ] as const)('grows the box around a %s', (_name, ops, [llx, lly, urx, ury]) => {
    expect(boxWith(ops, box(0, 0, 100, 40))).toEqual(box(llx, lly, urx, ury));
  });

  it('starts from the ops when the graph has no size', () => {
    expect(boxWith('L 2 3 4 5 9', box(7, 7, 7, 7))).toEqual(box(3, 4, 5, 9));
  });

  it('is the graph box itself without ops, and leaves that box alone with them', () => {
    const g = parse('graph { a }');
    g.info.bb = box(0, 0, 1, 1);
    expect(xdotBB(g)).toBe(g.info.bb);
    const own = box(0, 0, 100, 40);
    boxWith('E 50 20 60 5', own);
    expect(own).toEqual(box(0, 0, 100, 40));
  });

  it('puts a text left of, around or right of its point', () => {
    const [left, center, right] = [-1, 0, 1].map((just) => boxWith(`F 14 5 -Arial T 0 0 ${just} 30 3 -abc`, box(0, 0, 0, 0)));
    const width = left!.ur.x;
    expect(width).toBeGreaterThan(0);
    expect(left!.ll.x).toBe(0);
    expect([center!.ll.x, center!.ur.x]).toEqual([-width / 2, width / 2]);
    expect([right!.ll.x, right!.ur.x]).toEqual([-width, 0]);
  });
});

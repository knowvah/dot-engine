// SPDX-License-Identifier: EPL-2.0
// Whole drawings are compared with native in test/nop-compound/.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse } from '../../parser/index.js';
import { render } from '../../render/index.js';
import type { TextlabelT } from '../../common/types.js';
import type { Bezier } from '../../model/geom.js';
import { setLabel } from './user-spline.js';

function drawn(edges: string): Bezier[][] {
  const g = parse(`digraph { a [pos="0,0"]; b [pos="100,0"]; ${edges} }`);
  render(g, 'plain', { engine: 'nop2' });
  return [...g.edges.values()].map((e) => e.info.spl!.list as Bezier[]);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('userSpline', () => {
  it('takes the points and the arrow tips of every bezier', () => {
    const [[one, two]] = drawn('a -> b [dir=both, pos="s,1,2 e,99,2 10,2 20,30 40,30 50,2;50,2 60,-9 80,-9 90,2"]') as [Bezier[]];
    expect(one!.list).toEqual([{ x: 37, y: 20 }, { x: 47, y: 48 }, { x: 67, y: 48 }, { x: 77, y: 20 }]);
    expect(two!.list[3]).toEqual({ x: 117, y: 20 });
    expect([one!.sp, one!.ep]).toEqual([{ x: 28, y: 20 }, { x: 126, y: 20 }]);
  });

  it.each([
    ['0,0 30,30', "pos attribute for edge (a,b) doesn't have 3n+1 points"],
    ['0,0 1,1 2,2 x', 'syntax error in pos attribute for edge (a,b)'],
  ])('routes the edge itself when pos is "%s", and says why', (pos, message) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const [bad] = drawn(`a -> b [pos="${pos}"]`);
    expect(bad).toEqual(drawn('a -> b')[0]);
    expect(warn.mock.calls).toEqual([[`Warning: ${message}`]]);
  });

  it('warns once for all edges, and again in the next drawing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    drawn('a -> b [pos="1,1"]; b -> a [pos="2,2"]');
    expect(warn).toHaveBeenCalledTimes(1);
    drawn('a -> b [pos="1,1"]');
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

describe('setLabel', () => {
  it('places the label, and leaves it alone without a point', () => {
    const label = { pos: { x: 7, y: 7 }, set: false } as TextlabelT;
    setLabel(label, undefined);
    setLabel(label, '5');
    expect(label).toEqual({ pos: { x: 7, y: 7 }, set: false });
    setLabel(label, '5,6.5');
    expect(label).toEqual({ pos: { x: 5, y: 6.5 }, set: true });
  });
});

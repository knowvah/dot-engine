// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it } from 'vitest';
import { withYInvert, yDir } from './y-invert.js';

const box = (low: number, high: number) => ({ ll: { x: 0, y: low }, ur: { x: 5, y: high } });

describe('yDir', () => {
  it('turns y over within the box, only while the callback runs', () => {
    expect(yDir(3)).toBe(3);
    expect(withYInvert(box(-2, 10), () => [yDir(-2), yDir(10), yDir(3)])).toEqual([10, -2, 5]);
    expect(yDir(3)).toBe(3);
  });

  it('goes back to the outer box, and to none after a throw', () => {
    expect(withYInvert(box(0, 10), () => [withYInvert(box(0, 4), () => yDir(1)), yDir(1)])).toEqual([3, 9]);
    expect(() => withYInvert(box(0, 10), () => { throw new Error('stop'); })).toThrow('stop');
    expect(yDir(1)).toBe(1);
  });
});

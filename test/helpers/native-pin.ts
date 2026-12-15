// SPDX-License-Identifier: EPL-2.0
/**
 * Shared pieces of the pins of upstream's inline-source tests (#357 T3): a
 * guard that the port printed nothing on the console, and the svg and plain
 * comparison with native's output for one source.
 */
import { afterEach, beforeEach, expect, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import type { EngineName } from '../../src/gvc/context.js';
import { renderStderr } from './stderr.js';
import { svgCanvas, svgFromGraph0, type SvgCanvas } from './svg-body.js';

/** One upstream source and native carried 16.1.3's output for it. */
export interface NativeCase {
  name: string;
  src: string;
  /** The root `<svg>`'s width, height and viewBox. */
  canvas: SvgCanvas;
  /** The svg from `<g id="graph0"` on. */
  svgBody: string;
  plain: string;
}

/**
 * Register hooks that silence `console.error` and `console.warn` for each test
 * of the calling file and fail the test if either was called: native's stderr
 * is empty for every source the pins hold. The spies are restored before the
 * check, so a failed check leaves none installed for the next test.
 */
export function expectQuietConsole(): void {
  let spies: MockInstance[] = [];
  beforeEach(() => {
    spies = [
      vi.spyOn(console, 'error').mockImplementation(() => undefined),
      vi.spyOn(console, 'warn').mockImplementation(() => undefined),
    ];
  });
  afterEach(() => {
    const printed = spies.map((s) => s.mock.calls.map((args) => args.map(String).join(' ')));
    for (const s of spies) s.mockRestore();
    expect(printed, 'console.error and console.warn calls').toEqual([[], []]);
  });
}

/** Render `c` to svg and plain, and check both against native, stderr included. */
export function expectNative(c: NativeCase, engine: EngineName = 'dot'): void {
  const svg = renderStderr(c.src, engine, 'svg');
  expect(svg.error).toBeNull();
  expect(svg.stderr).toBe('');
  expect(svgCanvas(svg.stdout)).toEqual(c.canvas);
  expect(svgFromGraph0(svg.stdout)).toBe(c.svgBody);
  const plain = renderStderr(c.src, engine, 'plain');
  expect(plain.error).toBeNull();
  expect(plain.stderr).toBe('');
  expect(plain.stdout).toBe(c.plain);
}

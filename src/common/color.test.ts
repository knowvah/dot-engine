// SPDX-License-Identifier: EPL-2.0
import { describe, it, expect, beforeEach } from 'vitest';
import {
  hsv2rgb, rgb2hsv, colorxlate,
  setColorScheme, getColorScheme,
  ColorxlateResult, type GVColor, type ColorType,
} from './color.js';

function makeColor(): GVColor { return { type: 'rgba', r: 0, g: 0, b: 0, a: 0 }; }
const T_RGBA: ColorType = 'rgba';

describe('hsv2rgb — primary hues', () => {
  it('AC1: pure red (0,1,1) → r=1,g=0,b=0', () => {
    const r = hsv2rgb(0, 1, 1);
    expect(r).toEqual({ r: 1, g: 0, b: 0 });
  });
  it('pure green (1/3,1,1) → g=1', () => {
    const r = hsv2rgb(1 / 3, 1, 1);
    expect(r.g).toBe(1); expect(r.r).toBeCloseTo(0, 10); expect(r.b).toBeCloseTo(0, 10);
  });
  it('pure blue (2/3,1,1) → b=1', () => {
    const r = hsv2rgb(2 / 3, 1, 1);
    expect(r.b).toBe(1); expect(r.r).toBeCloseTo(0, 10); expect(r.g).toBeCloseTo(0, 10);
  });
  it('achromatic s=0 returns v,v,v', () => {
    const r = hsv2rgb(0.5, 0, 0.8);
    expect(r.r).toBeCloseTo(0.8, 10); expect(r.g).toBeCloseTo(0.8, 10); expect(r.b).toBeCloseTo(0.8, 10);
  });
  it('h>=1.0 wraps to h=0', () => {
    const a = hsv2rgb(1.0, 1, 1); const b = hsv2rgb(0, 1, 1);
    expect(a.r).toBeCloseTo(b.r, 10); expect(a.g).toBeCloseTo(b.g, 10); expect(a.b).toBeCloseTo(b.b, 10);
  });
});

describe('hsv2rgb — each hue sector, as native prints it', () => {
  // colxlate.c:hsv2rgb compiled on arm64; 1 - s * f is one fused operation.
  it.each([
    [0.047, 0.392, 0.31, { r: 0.31, g: 0.22274864, b: 0.18847999999999998 }],
    [0.277, 0.649, 0.739, { r: 0.42149751799999996, g: 0.739, b: 0.25938899999999998 }],
    [0.346, 0.36, 0.958, { r: 0.61312, g: 0.958, b: 0.63933087999999982 }],
    [0.634, 0.988, 0.576, { r: 0.0069120000000000058, g: 0.11845324799999984, b: 0.576 }],
    [0.747, 0.492, 0.507, { r: 0.37778800800000006, g: 0.257556, b: 0.507 }],
    [0.939, 0.652, 0.345, { r: 0.345, g: 0.12005999999999999, b: 0.2023880400000001 }],
  ])('%d %d %d', (h, s, v, rgb) => {
    expect(hsv2rgb(h, s, v)).toEqual(rgb);
  });
});

describe('rgb2hsv', () => {
  // fmin / fmax pass over the NaN, so s and v come from the other two.
  it.each([
    ['r', NaN, 0.5, 0.4, 0.19999999999999996, 0.5],
    ['g', 0.2, NaN, 0.4, 0.5, 0.4],
    ['b', 0.2, 0.5, NaN, 0.59999999999999998, 0.5],
  ])('a NaN %s leaves s and v finite', (_name, r, g, b, s, v) => {
    expect(rgb2hsv(r, g, b)).toEqual({ h: NaN, s, v });
  });
  it('red round-trip', () => {
    const r = rgb2hsv(1, 0, 0);
    expect(r.h).toBeCloseTo(0, 10); expect(r.s).toBeCloseTo(1, 10); expect(r.v).toBeCloseTo(1, 10);
  });
  it('green round-trip', () => {
    const r = rgb2hsv(0, 1, 0);
    expect(r.h).toBeCloseTo(1 / 3, 10); expect(r.s).toBeCloseTo(1, 10);
  });
  it('black → h=0,s=0,v=0', () => {
    expect(rgb2hsv(0, 0, 0)).toEqual({ h: 0, s: 0, v: 0 });
  });
  it('round-trip via hsv2rgb', () => {
    const { h, s, v } = rgb2hsv(0.2, 0.6, 0.9);
    const back = hsv2rgb(h, s, v);
    expect(back.r).toBeCloseTo(0.2, 8); expect(back.g).toBeCloseTo(0.6, 8); expect(back.b).toBeCloseTo(0.9, 8);
  });
});

describe('colorxlate — named and hex', () => {
  let color: GVColor;
  beforeEach(() => { color = makeColor(); });
  it('AC2: X11 "red" → rgba r=1,g=0,b=0,a=1', () => {
    expect(colorxlate('red', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.r).toBeCloseTo(1, 8); expect(color.g).toBeCloseTo(0, 8);
    expect(color.b).toBeCloseTo(0, 8); expect(color.a).toBeCloseTo(1, 8);
  });
  it('AC3: unknown name → ColorUnknown, sets black/opaque (C colxlate.c:369)', () => {
    expect(colorxlate('notacolor', color, T_RGBA)).toBe(ColorxlateResult.ColorUnknown);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.r).toBeCloseTo(0, 8); expect(color.b).toBeCloseTo(0, 8); expect(color.a).toBeCloseTo(1, 8);
  });
  it('#rrggbb parses', () => {
    expect(colorxlate('#ff8000', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.r).toBeCloseTo(1.0, 5); expect(color.g).toBeCloseTo(128 / 255, 5); expect(color.b).toBeCloseTo(0, 8);
  });
  it('#rrggbbaa includes alpha', () => {
    expect(colorxlate('#ffffff80', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.a).toBeCloseTo(0x80 / 255, 5);
  });
  it('odd-length hex runs convert as sscanf %2x does (#12345 = 12 34 05)', () => {
    expect(colorxlate('#12345', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.r).toBeCloseTo(0x12 / 255, 8); expect(color.g).toBeCloseTo(0x34 / 255, 8);
    expect(color.b).toBeCloseTo(0x05 / 255, 8); expect(color.a).toBeCloseTo(1, 8);
  });
  it('#1234567 takes the 4th group as alpha; #1234 (length 5) is unknown', () => {
    expect(colorxlate('#1234567', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.a).toBeCloseTo(7 / 255, 8);
    expect(colorxlate('#1234', color, T_RGBA)).toBe(ColorxlateResult.ColorUnknown);
  });
  it('leading whitespace is stripped', () => {
    expect(colorxlate('  red', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.r).toBeCloseTo(1, 8);
  });
});

describe('colorxlate — HSV and scheme', () => {
  let color: GVColor;
  beforeEach(() => { color = makeColor(); setColorScheme(''); });

  it('HSV string "0,1,1" → pure red rgba', () => {
    expect(colorxlate('0,1,1', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'rgba') throw new Error('expected rgba');
    expect(color.r).toBeCloseTo(1, 8); expect(color.g).toBeCloseTo(0, 8); expect(color.b).toBeCloseTo(0, 8);
  });
  it('target type hsva: blue', () => {
    expect(colorxlate('blue', color, 'hsva')).toBe(ColorxlateResult.ColorOk);
    if (color.type !== 'hsva') throw new Error('expected hsva');
    expect(color.s).toBeCloseTo(1, 8); expect(color.v).toBeCloseTo(1, 8); expect(color.a).toBeCloseTo(1, 8);
  });
  it('Brewer "/accent3/1" resolves', () => {
    expect(colorxlate('/accent3/1', color, T_RGBA)).toBe(ColorxlateResult.ColorOk);
  });
});

describe('setColorScheme / getColorScheme', () => {
  beforeEach(() => { setColorScheme(''); });

  it('AC4: roundtrip "paired9"', () => {
    setColorScheme('paired9'); expect(getColorScheme()).toBe('paired9');
  });
  it('empty scheme returns empty string', () => {
    setColorScheme(''); expect(getColorScheme()).toBe('');
  });
  it('scheme prefix resolves bare color index', () => {
    setColorScheme('accent3');
    expect(colorxlate('1', makeColor(), T_RGBA)).toBe(ColorxlateResult.ColorOk);
    setColorScheme('');
  });
});

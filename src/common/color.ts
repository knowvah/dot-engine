// SPDX-License-Identifier: EPL-2.0
/**
 * Color translation utilities ported from lib/common/colxlate.c.
 *
 * @see lib/common/colxlate.c
 */

import { isExactlyEqual } from '../util/math.js';
import { COLOR_LIB } from './colorData.js';
import { fms } from './fma.js';
import { fmax, fmin } from './libm-fminmax.js';
import { registerRenderState } from './render-state.js';
import { scanDoubles } from './scan-doubles.js';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/**
 * A color, narrowed on `type`.
 * @see lib/common/color.h:gvcolor_t
 */
export type GVColor =
  | {
      /** Red, green, blue and alpha. */
      type: 'rgba';
      /** Red, 0 to 1. */
      r: number;
      /** Green, 0 to 1. */
      g: number;
      /** Blue, 0 to 1. */
      b: number;
      /** Alpha, 0 (transparent) to 1 (opaque). */
      a: number;
    }
  | {
      /** Hue, saturation, value and alpha. */
      type: 'hsva';
      /** Hue, 0 to 1. */
      h: number;
      /** Saturation, 0 to 1. */
      s: number;
      /** Value, 0 to 1. */
      v: number;
      /** Alpha, 0 (transparent) to 1 (opaque). */
      a: number;
    }
  | {
      /** A color kept as text. */
      type: 'string';
      /** Usually a name, e.g. `black` or `transparent`. For a renderer whose type
       * is `svg` it can be the whole color list of the DOT source, of which only the
       * part before the first `:` was checked: escape it for the output format. */
      s: string;
    }
  | {
      /** No color is set. */
      type: 'none';
    };

export type ColorType = 'rgba' | 'hsva' | 'string';

/** @see lib/common/colxlate.c colorxlate return values */
export const enum ColorxlateResult {
  ColorOk = 0,
  ColorUnknown = 1,
  ColorError = 2,
}

// Internal helper interfaces declared at top so type aliases between functions
// do not confuse lizard's TypeScript parser.
interface RgbaTuple { r: number; g: number; b: number; a: number }
interface HsvaTuple { H: number; S: number; V: number; A: number }

// ---------------------------------------------------------------------------
// Module-level color scheme state  (@see lib/common/colxlate.c:colorscheme)
// ---------------------------------------------------------------------------

let colorScheme: string = '';
registerRenderState(() => { colorScheme = ''; });

/** @see lib/common/colxlate.c:setColorScheme */
export function setColorScheme(scheme: string): void {
  colorScheme = scheme;
}

/** Returns the active color scheme (empty string means X11 default). */
export function getColorScheme(): string {
  return colorScheme;
}

// ---------------------------------------------------------------------------
// hsv2rgb  (@see lib/common/colxlate.c:hsv2rgb)
// ---------------------------------------------------------------------------

/** Switch on hue sector i; extracted to keep hsv2rgb under 30 lines. */
function hsv2rgbSwitch(
  i: number,
  v: number,
  p: number,
  q: number,
  t: number,
): { r: number; g: number; b: number } {
  switch (i) {
    case 0: return { r: v, g: t, b: p };
    case 1: return { r: q, g: v, b: p };
    case 2: return { r: p, g: v, b: t };
    case 3: return { r: p, g: q, b: v };
    case 4: return { r: t, g: p, b: v };
    default: return { r: v, g: p, b: q }; // case 5
  }
}

/**
 * Convert HSV (all in [0,1]) to RGB (all in [0,1]).
 * Exact algorithm from colxlate.c:hsv2rgb.
 *
 * @see lib/common/colxlate.c:hsv2rgb
 */
export function hsv2rgb(
  h: number,
  s: number,
  v: number,
): { r: number; g: number; b: number } {
  if (s <= 0.0) return { r: v, g: v, b: v };
  if (h >= 1.0) h = 0.0;
  h = 6.0 * h;
  const i = Math.trunc(h);
  const f = h - i;
  const p = v * (1 - s);
  const q = v * fms(s, f, 1);
  const t = v * fms(s, 1 - f, 1);
  return hsv2rgbSwitch(i, v, p, q, t);
}

// ---------------------------------------------------------------------------
// rgb2hsv  (@see lib/common/colxlate.c:rgb2hsv)
// ---------------------------------------------------------------------------

/** Compute raw hue value [0..6); extracted to keep rgb2hsv under 30 lines. */
function computeHue(
  r: number,
  g: number,
  b: number,
  rgbmax: number,
  rgbmin: number,
): number {
  const denom = rgbmax - rgbmin;
  const rc = (rgbmax - r) / denom;
  const gc = (rgbmax - g) / denom;
  const bc = (rgbmax - b) / denom;
  if (isExactlyEqual(r, rgbmax)) return bc - gc;
  if (isExactlyEqual(g, rgbmax)) return 2 + rc - bc;
  return 4 + gc - rc; // b == rgbmax
}

/**
 * Convert RGB (all in [0,1]) to HSV (all in [0,1]).
 * Exact algorithm from colxlate.c:rgb2hsv.
 *
 * @see lib/common/colxlate.c:rgb2hsv
 */
export function rgb2hsv(
  r: number,
  g: number,
  b: number,
): { h: number; s: number; v: number } {
  const rgbmin = fmin(r, fmin(g, b));
  const rgbmax = fmax(r, fmax(g, b));
  let st = 0.0;
  let ht = 0.0;
  if (rgbmax > 0.0) st = (rgbmax - rgbmin) / rgbmax;
  if (st > 0.0) {
    ht = computeHue(r, g, b, rgbmax, rgbmin) * 60.0;
    if (ht < 0.0) ht += 360.0;
  }
  return { h: ht / 360.0, v: rgbmax, s: st };
}

// ---------------------------------------------------------------------------
// Color scheme resolution  (@see lib/common/colxlate.c:resolveColor)
// ---------------------------------------------------------------------------

/**
 * Returns true if scheme is set, non-empty, and NOT "X11" (case-insensitive).
 * Mirrors ISNONDFLT macro from colxlate.c.
 */
function isNonDefaultScheme(scheme: string): boolean {
  if (!scheme || scheme.length === 0) return false;
  return scheme.toLowerCase() !== 'x11';
}

/**
 * Handle '/' prefixed color strings.
 * Extracted to keep resolveColor under 30 lines.
 *
 * @see lib/common/colxlate.c:resolveColor
 */
function resolveSlashColor(str: string): string {
  const c2 = str.slice(1); // drop leading '/'
  const ssIdx = c2.indexOf('/');
  if (ssIdx < 0) return c2; // one slash: /xxx => xxx
  if (c2.startsWith('/')) {
    const inner = c2.slice(1); // //yyy => yyy or /scheme/yyy
    return isNonDefaultScheme(colorScheme) ? `/${colorScheme}/${inner}` : inner;
  }
  if (c2.slice(0, 4).toLowerCase() !== 'x11/') return str; // /other/yyy => unchanged
  return c2.slice(ssIdx + 1); // /X11/yyy => yyy
}

/**
 * Resolve input color string allowing color scheme namespaces.
 * Faithful port of colxlate.c:resolveColor.
 *
 * @see lib/common/colxlate.c:resolveColor
 */
function resolveColor(str: string): string {
  if (str === 'black' || str === 'white' || str === 'lightgrey') return str;
  if (str.startsWith('/')) return resolveSlashColor(str);
  if (isNonDefaultScheme(colorScheme)) return `/${colorScheme}/${str}`;
  return str;
}

// ---------------------------------------------------------------------------
// Binary search  (@see lib/common/colxlate.c:bsearch + colorcmpf)
// ---------------------------------------------------------------------------

/**
 * Binary search COLOR_LIB by name (case-insensitive).
 * Returns RgbaTuple with 0-255 values, or null if not found.
 *
 * @see lib/common/colxlate.c:colorcmpf / bsearch
 */
function lookupColor(name: string): RgbaTuple | null {
  const target = name.toLowerCase();
  let lo = 0;
  let hi = COLOR_LIB.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cmp = COLOR_LIB[mid][0].toLowerCase().localeCompare(target);
    if (cmp < 0) lo = mid + 1;
    else if (cmp > 0) hi = mid - 1;
    else return { r: COLOR_LIB[mid][4], g: COLOR_LIB[mid][5], b: COLOR_LIB[mid][6], a: COLOR_LIB[mid][7] };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Color field mutation helpers
// ---------------------------------------------------------------------------

/** Mutate color in-place to rgba values (0-255 inputs). */
function setRgba(color: GVColor, r: number, g: number, b: number, a: number): void {
  const c = color as Record<string, unknown>;
  c['type'] = 'rgba';
  c['r'] = r / 255.0; c['g'] = g / 255.0; c['b'] = b / 255.0; c['a'] = a / 255.0;
}

/** Mutate color in-place to hsva, converting from 0-255 RGB inputs. */
function setHsvaFromRgb255(color: GVColor, r: number, g: number, b: number, a: number): void {
  const c = color as Record<string, unknown>;
  const { h, s, v } = rgb2hsv(r / 255.0, g / 255.0, b / 255.0);
  c['type'] = 'hsva'; c['h'] = h; c['s'] = s; c['v'] = v; c['a'] = a / 255.0;
}

/** Mutate color in-place to hsva (all [0,1] inputs). */
function setHsvaDirect(color: GVColor, h: number, s: number, v: number, a: number): void {
  const c = color as Record<string, unknown>;
  c['type'] = 'hsva'; c['h'] = h; c['s'] = s; c['v'] = v; c['a'] = a;
}

/** Mutate color in-place to rgba, converting from HSV [0,1] inputs. */
function setRgbaFromHsv(color: GVColor, h: number, s: number, v: number, a: number): void {
  const c = color as Record<string, unknown>;
  const rgb = hsv2rgb(h, s, v);
  // C's RGBA_BYTE path stores `(unsigned char)(chan * 255)` — a TRUNCATING cast,
  // not rounding (lib/common/colxlate.c:292-295). Quantize to that byte (kept as
  // byte/255 so the round-at-emit in rgbaStr recovers it exactly); otherwise an
  // HSV value like 0.16 → round(40.8)=41 would diverge from C's 40.
  c['type'] = 'rgba';
  c['r'] = byteTrunc(rgb.r); c['g'] = byteTrunc(rgb.g);
  c['b'] = byteTrunc(rgb.b); c['a'] = byteTrunc(a);
}

/** Quantize a [0,1] channel to C's RGBA_BYTE value, kept normalized. */
function byteTrunc(x: number): number {
  return Math.trunc(x * 255) / 255;
}

/** Set color to opaque black for the given target type (unknown color fallback). */
function setBlackOpaque(color: GVColor, targetType: ColorType): void {
  if (targetType === 'rgba') setRgba(color, 0, 0, 0, 255);
  else if (targetType === 'hsva') setHsvaDirect(color, 0.0, 0.0, 0.0, 1.0);
}

// ---------------------------------------------------------------------------
// Hex and HSV string parsers
// ---------------------------------------------------------------------------

/** C isspace in the "C" locale. */
const SSCANF_SPACE = new Set([' ', '\t', '\n', '\v', '\f', '\r']);

/**
 * `sscanf(p, "#" + "%<width>x" * max)`: the values converted before the first
 * failure. Each `%x` skips leading white space then takes up to `width` hex
 * digits, so a short or odd-length run still converts ("#12345" gives 0x12,
 * 0x34, 0x5). Sign and `0x` prefixes are not modelled.
 * @see lib/common/colxlate.c:colorxlate
 */
function scanHexGroups(p: string, width: number, max: number): number[] {
  const out: number[] = [];
  if (p.charAt(0) !== '#') return out;
  let i = 1;
  while (out.length < max) {
    while (SSCANF_SPACE.has(p.charAt(i))) i++;
    let j = i;
    while (j < p.length && j - i < width && /[0-9a-fA-F]/.test(p.charAt(j))) j++;
    if (j === i) break;
    out.push(parseInt(p.slice(i, j), 16));
    i = j;
  }
  return out;
}

/**
 * Parse "#rrggbb", "#rrggbbaa" (any run of at least three two-digit groups),
 * or the 4-character "#rgb" form, as colorxlate's sscanf calls do. Returns
 * null on failure.
 */
function parseHexColor(p: string): RgbaTuple | null {
  const g = scanHexGroups(p, 2, 4);
  if (g.length >= 3) return { r: g[0]!, g: g[1]!, b: g[2]!, a: g[3] ?? 255 };
  const short = p.length === 4 ? scanHexGroups(p, 1, 3) : [];
  if (short.length !== 3) return null;
  const [r, gg, b] = short as [number, number, number];
  return { r: r | (r << 4), g: gg | (gg << 4), b: b | (b << 4), a: 255 };
}

/** Clamp a number to [0, 1]; a NaN becomes 1. @see lib/common/colxlate.c:colorxlate */
function clamp01(x: number): number {
  return fmax(fmin(x, 1.0), 0.0);
}

/**
 * Parse an hsv value such as ".6,.5,.3" as colorxlate does: every `,` becomes
 * a space and `sscanf("%lf%lf%lf%lf")` reads the rest, so a number may be
 * anything strtod accepts and trailing text is ignored. Null when fewer than
 * three convert; the alpha is 1 when it does not.
 * @see lib/common/colxlate.c:colorxlate
 */
function parseHsvString(p: string): HsvaTuple | null {
  const first = p.charAt(0);
  if (first !== '.' && !(first >= '0' && first <= '9')) return null;
  const vals = scanDoubles(p.replace(/,/g, ' '), 4);
  if (vals.length < 3) return null;
  // three or four values, so the first three exist
  return { H: clamp01(vals[0]!), S: clamp01(vals[1]!), V: clamp01(vals[2]!), A: clamp01(vals[3] ?? 1.0) };
}

// ---------------------------------------------------------------------------
// colorxlate apply helpers (bundled args keep param count <= 5)
// ---------------------------------------------------------------------------

/** Apply parsed hex/named RGBA (0-255) to color based on targetType. */
function applyRgba255(color: GVColor, t: ColorType, rgba: RgbaTuple): void {
  if (t === 'rgba') setRgba(color, rgba.r, rgba.g, rgba.b, rgba.a);
  else if (t === 'hsva') setHsvaFromRgb255(color, rgba.r, rgba.g, rgba.b, rgba.a);
}

/** Apply HSV float [0,1] values to color based on targetType. */
function applyHsva(color: GVColor, t: ColorType, hsva: HsvaTuple): void {
  if (t === 'hsva') setHsvaDirect(color, hsva.H, hsva.S, hsva.V, hsva.A);
  else if (t === 'rgba') setRgbaFromHsv(color, hsva.H, hsva.S, hsva.V, hsva.A);
}

// ---------------------------------------------------------------------------
// colorxlate  (@see lib/common/colxlate.c:colorxlate)
// ---------------------------------------------------------------------------

/**
 * Translate a color string into a GVColor of the requested target type.
 * Mutates `color` in place (matching C's output-pointer convention).
 * Returns ColorxlateResult.ColorOk on success, ColorxlateResult.ColorUnknown
 * when the name is not found.
 *
 * @see lib/common/colxlate.c:colorxlate
 */
export function colorxlate(
  str: string,
  color: GVColor,
  targetType: ColorType,
): ColorxlateResult {
  const p = str.replace(/^ +/, '');
  const hex = parseHexColor(p);
  if (hex !== null) {
    applyRgba255(color, targetType, hex);
    return ColorxlateResult.ColorOk;
  }
  const hsv = parseHsvString(p);
  if (hsv !== null) {
    applyHsva(color, targetType, hsv);
    return ColorxlateResult.ColorOk;
  }
  const named = lookupColor(resolveColor(p));
  if (named !== null) {
    applyRgba255(color, targetType, named);
    return ColorxlateResult.ColorOk;
  }
  setBlackOpaque(color, targetType);
  return ColorxlateResult.ColorUnknown;
}

// SPDX-License-Identifier: EPL-2.0

/**
 * Pure style-resolution functions: parse style strings and resolve
 * pen/fill properties from node attributes.  Data-in / data-out only —
 * no rendering, no ObjState mutation (AD2).
 *
 * Exports: parseStyleFlags, resolvePenWidth,
 * resolveNodeFill, resolveNodeFillEx, resolvePenColor,
 * resolveClusterFill, resolveClusterFillEx, findStopColor.
 * Types: PolyStyleFlags, NodeAttrs, ClusterAttrs, ClusterFill, ResolvedFill.
 *
 * @see lib/common/types.h:graphviz_polygon_style_t
 * @see lib/common/shapes.c:checkStyle
 * @see lib/common/shapes.c:stylenode
 * @see lib/common/shapes.c:penColor
 * @see lib/common/shapes.c:findFill
 * @see lib/common/emit.c:isFilled
 * @see lib/common/emit.c:4010 parse_style
 * @see lib/gvc/gvrender.c:481 gvrender_set_style
 * @see lib/common/const.h (DEFAULT_COLOR="black", DEFAULT_FILL="lightgrey")
 */

import { PenType } from '../gvc/context.js';
import { applyPenToken, styleName, type StylePen } from './pen-style.js';
import { agerrorf, agwarningf } from './agerr.js';
import { parseGradientSpec } from './htmltable-emit-fill.js';
import { MSG_MANY_COLORS, parseSegs } from './multicolor.js';
import { lateInt } from './late-int.js';
import { lateDouble } from './scan-doubles.js';

export { styleName };

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** @see lib/common/types.h:graphviz_polygon_style_t */
export interface PolyStyleFlags extends StylePen {
  filled: boolean;
  /** The exact token `invis`, which drops the whole object; `invisible` sets only `pen`. */
  invis: boolean;
  diagonals: boolean;
  rounded: boolean;
  radial: boolean;
  striped: boolean;
  wedged: boolean;
  underline: boolean;
}

/**
 * Minimal node attribute bag consumed by resolveNodeFill / resolveNodeFillEx.
 * Mirrors the subset of node attrs read by findFill / isFilled in C.
 */
export interface NodeAttrs {
  style?: string | undefined;
  fillcolor?: string | undefined;
  color?: string | undefined;
  /** @see lib/common/emit.c gradientangle attr */
  gradientangle?: string | undefined;
}

/**
 * Minimal cluster attribute bag consumed by resolveClusterFill /
 * resolveClusterFillEx.
 * Mirrors the attrs read in emit_clusters (lib/common/emit.c:3805-3853).
 */
export interface ClusterAttrs {
  style?: string | undefined;
  color?: string | undefined;
  pencolor?: string | undefined;
  fillcolor?: string | undefined;
  bgcolor?: string | undefined;
  penwidth?: string | undefined;
  /** @see lib/common/emit.c gradientangle attr */
  gradientangle?: string | undefined;
}

/**
 * Resolved fill and pen colors for a cluster boundary polygon.
 * @see lib/common/emit.c:emit_clusters:3805-3853
 */
export interface ClusterFill {
  /** Whether the cluster interior should be painted. */
  filled: boolean;
  /** Fill color to use when filled=true. */
  fillColor: string;
  /** Pen (stroke) color. */
  penColor: string;
}

/**
 * Discriminated fill result (AD4, AD6).
 * 'none' = not filled; 'solid' = single color;
 * 'linear'/'radial' = gradient from findStopColor.
 * @see lib/common/emit.c:4335 findStopColor
 */
export type ResolvedFill =
  | { kind: 'none' }
  | { kind: 'solid'; color: string }
  | { kind: 'linear' | 'radial'; fillColor: string; stopColor: string; frac: number; angle: number };

// ---------------------------------------------------------------------------
// Constants — lib/common/const.h
// ---------------------------------------------------------------------------

/** @see lib/common/const.h:48 — #define DEFAULT_COLOR "black" */
const DEFAULT_COLOR = 'black';

/** @see lib/common/const.h:69 — #define DEFAULT_FILL "lightgrey" */
const DEFAULT_FILL = 'lightgrey';

/** late_double's default and bound for every `penwidth`. @see lib/common/shapes.c:stylenode */
const DEFAULT_PENWIDTH = 1.0;
const MIN_PENWIDTH = 0.0;

// ---------------------------------------------------------------------------
// Token → flag lookup (replaces switch to keep CCN ≤ 10)
// ---------------------------------------------------------------------------

/** Keys of PolyStyleFlags whose value is boolean (excludes the pen fields). */
type BoolFlagKey = {
  [K in keyof PolyStyleFlags]: PolyStyleFlags[K] extends boolean ? K : never;
}[keyof PolyStyleFlags];

/**
 * Direct-mapped tokens: token string → PolyStyleFlags boolean key.
 * "radial" is absent here because it also sets filled=true (handled inline).
 * @see lib/gvc/gvrender.c:481 gvrender_set_style
 * @see lib/common/shapes.c:checkStyle
 */
const TOKEN_FLAG: Readonly<Record<string, BoolFlagKey>> = {
  filled: 'filled',
  invis: 'invis',
  diagonals: 'diagonals',
  rounded: 'rounded',
  striped: 'striped',
  wedged: 'wedged',
  underline: 'underline',
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** All-false sentinel returned for empty/undefined style strings. */
function zeroFlags(): PolyStyleFlags {
  return {
    filled: false, invis: false, diagonals: false, rounded: false,
    radial: false, striped: false, wedged: false, underline: false,
    pen: PenType.Solid, styleWidth: null,
  };
}

/** C parse_style truncates the style list at FUNLIMIT tokens. @see lib/common/emit.c:3998 FUNLIMIT */
const FUNLIMIT = 64;

/** Characters `gv_isspace` accepts. @see lib/cgraph/gv_ctype.h:gv_isspace */
const STYLE_SPACE: ReadonlySet<string> = new Set([' ', '\t', '\n', '\v', '\f', '\r']);

/** @see lib/common/emit.c:3949 is_style_delim ('\0' is the end of the C string) */
function isStyleDelim(c: string | undefined): boolean {
  return c === undefined || c === '(' || c === ')' || c === ',';
}

/** One `style_token` result: `(`, `)`, an identifier, or the end (`null`). */
interface StyleToken {
  readonly type: '(' | ')' | 'id';
  readonly text: string;
  /** Index in the style string just past the token. */
  readonly next: number;
}

/**
 * Skips spaces and commas, then reads one token: a parenthesis, or everything
 * up to the next delimiter (trailing spaces included). Null at the end.
 * @see lib/common/emit.c:3974 style_token
 */
function styleToken(s: string, from: number): StyleToken | null {
  let p = from;
  while (p < s.length && (STYLE_SPACE.has(s[p]) || s[p] === ',')) p++;
  if (p >= s.length) return null;
  if (s[p] === '(' || s[p] === ')') return { type: s[p] as '(' | ')', text: s[p], next: p + 1 };
  const start = p;
  while (!isStyleDelim(s[p])) p++;
  return { type: 'id', text: s.slice(start, p), next: p };
}

/** Why `parseStyle` produced an empty list, or null when it did not. */
type StyleFault = 'nesting' | 'unmatched-close' | 'unmatched-open' | 'truncate';

/** Result of the tokenizer: the list (empty on a fault) and the fault, if any. */
interface StyleParse {
  readonly tokens: string[];
  readonly fault: StyleFault | null;
}

const NO_TOKENS: StyleParse['tokens'] = [];

/**
 * parse_style without the diagnostics. A token's `(args)` are appended to it,
 * as C stores them after the token's NUL: `setlinewidth( 2 )` → `setlinewidth(2 )`.
 * @see lib/common/emit.c:4010 parse_style
 */
function parseStyleQuiet(s: string): StyleParse {
  const end = s.indexOf('\0');
  const str = end < 0 ? s : s.slice(0, end);
  const names: string[] = [];
  const args: string[][] = [];
  let inParens = false;
  for (let c = styleToken(str, 0); c !== null; c = styleToken(str, c.next)) {
    if (c.type === '(') {
      if (inParens) return { tokens: NO_TOKENS, fault: 'nesting' };
      inParens = true;
    } else if (c.type === ')') {
      if (!inParens) return { tokens: NO_TOKENS, fault: 'unmatched-close' };
      inParens = false;
    } else if (inParens) {
      args[names.length - 1]?.push(c.text);
    } else {
      if (names.length === FUNLIMIT - 1) return { tokens: NO_TOKENS, fault: 'truncate' };
      names.push(c.text);
      args.push([]);
    }
  }
  if (inParens) return { tokens: NO_TOKENS, fault: 'unmatched-open' };
  const tokens = names.map((n, i) => (args[i].length === 0 ? n : `${n}(${args[i].join(',')})`));
  return { tokens, fault: null };
}

/** The agerr line for a fault, byte for byte. @see lib/common/emit.c:4027-4062 */
function reportStyleFault(fault: StyleFault, s: string): void {
  if (fault === 'nesting') agerrorf(`nesting not allowed in style: ${s}`);
  else if (fault === 'unmatched-close') agerrorf(`unmatched ')' in style: ${s}`);
  else if (fault === 'unmatched-open') agerrorf(`unmatched '(' in style: ${s}`);
  else agwarningf(`truncating style '${s}'`);
}

/**
 * The raw style tokens C's `parse_style` produces, untrimmed, `(args)`
 * attached; empty on a fault, which it reports (agerr) on every call. These
 * are what xdot's `xdot_style` re-emits as `S` ops. Call it where C calls
 * `parse_style`; use `styleTokensQuiet` to read a list C has already parsed.
 * @see lib/common/emit.c:4010 parse_style · gvrender_core_dot.c:161 xdot_style
 */
export function styleTokens(style: string | undefined): string[] {
  if (!style) return [];
  const { tokens, fault } = parseStyleQuiet(style);
  if (fault !== null) reportStyleFault(fault, style);
  return tokens;
}

/** `styleTokens` without the diagnostics, for re-reads of a style C parsed once. */
export function styleTokensQuiet(style: string | undefined): string[] {
  return style ? parseStyleQuiet(style).tokens : [];
}

/**
 * Apply a single trimmed style token to the flags in place.
 * "radial" implies filled=true (lib/common/shapes.c:checkStyle:499-500).
 * Unknown tokens are silently ignored.
 */
function applyToken(flags: PolyStyleFlags, token: string): void {
  if (token === 'radial') { flags.radial = true; flags.filled = true; return; }
  const key = TOKEN_FLAG[token];
  if (key !== undefined) flags[key] = true;
}

/** True when s is a non-empty string. */
function nonEmpty(s: string | undefined): s is string {
  return s !== undefined && s.length > 0;
}

/** Return s if non-empty, else fallback. */
function orElse(s: string | undefined, fallback: string): string {
  return nonEmpty(s) ? s : fallback;
}

/** Return the first solid color from a raw color string (AD3). */
function firstSolidColor(raw: string): string {
  const grad = parseGradientSpec(raw);
  return grad !== null ? grad[0] : raw;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Parse a graphviz style attribute string into a flag set.
 *
 * Tokenizes like C's parse_style (untrimmed tokens, empty list on a fault) and
 * reports nothing: C's callers parse once and reuse the list. The pen fields are
 * what gvrender_set_style leaves after walking the same list.
 *
 * @see lib/common/emit.c:4010 parse_style (FUNLIMIT truncation)
 * @see lib/gvc/gvrender.c:481 gvrender_set_style (pen, penwidth)
 */
export function parseStyleFlags(style: string | undefined): PolyStyleFlags {
  const flags = zeroFlags();
  for (const token of styleTokensQuiet(style)) {
    applyPenToken(flags, token);
    applyToken(flags, styleName(token));
  }
  return flags;
}

/**
 * Resolve pen width from flags and the raw penwidth attribute string.
 * Precedence: a non-empty `penwidth` attr, read by late_double → the style's own
 * width (`setlinewidth(N)` or `bold`, whichever comes last) → default (1.0). The
 * explicit attr wins because stylenode applies N_penwidth after gvrender_set_style.
 * @see lib/common/shapes.c:539 stylenode
 * @see lib/gvc/gvrender.c:500 gvrender_set_style (bold/setlinewidth)
 */
export function resolvePenWidth(
  flags: PolyStyleFlags,
  penwidthAttr: string | undefined,
): number {
  if (nonEmpty(penwidthAttr)) return lateDouble(penwidthAttr, DEFAULT_PENWIDTH, MIN_PENWIDTH);
  return flags.styleWidth ?? DEFAULT_PENWIDTH;
}

/**
 * Resolve fill state and fill color for a node.
 * Precedence: fillcolor → color → DEFAULT_FILL ("lightgrey").
 * Gradient specs return the first solid color (AD3).
 * @see lib/common/shapes.c:401 findFillDflt
 * @see lib/common/emit.c:705 isFilled
 * @see lib/common/const.h:69 DEFAULT_FILL = "lightgrey"
 */
export function resolveNodeFill(attrs: NodeAttrs): {
  filled: boolean;
  color: string;
} {
  const flags = parseStyleFlags(attrs.style);
  if (!flags.filled) return { filled: false, color: '' };
  const color = pickFillColor(attrs.fillcolor, attrs.color);
  return { filled: true, color };
}

/** Choose raw fill color then extract first solid (AD3). */
function pickFillColor(
  fillcolor: string | undefined,
  color: string | undefined,
): string {
  const raw = nonEmpty(fillcolor) ? fillcolor
    : nonEmpty(color) ? color
    : DEFAULT_FILL;
  return firstSolidColor(raw);
}

/**
 * Resolve pen (stroke) color. Returns first solid color from colorList,
 * or DEFAULT_COLOR ("black") when attr is absent.
 * @see lib/common/shapes.c:389 penColor
 * @see lib/common/const.h:48 DEFAULT_COLOR = "black"
 */
export function resolvePenColor(colorAttr: string | undefined): string {
  if (!colorAttr || colorAttr.length === 0) return DEFAULT_COLOR;
  return firstSolidColor(colorAttr);
}

// ---------------------------------------------------------------------------
// Cluster fill helpers (CCN ≤ 3 each)
// ---------------------------------------------------------------------------

/**
 * Derive raw fillcolor and pencolor from cluster attrs.
 * color sets both; pencolor/fillcolor override their respective side.
 * @see lib/common/emit.c:emit_clusters:3835-3840
 */
function clusterColorAttrs(
  attrs: ClusterAttrs,
): { fillcolor: string | undefined; pencolor: string | undefined } {
  const base = nonEmpty(attrs.color) ? attrs.color : undefined;
  const pencolor = orElse(attrs.pencolor, base ?? '');
  const fillcolor = orElse(attrs.fillcolor, base ?? '');
  return {
    fillcolor: nonEmpty(fillcolor) ? fillcolor : undefined,
    pencolor: nonEmpty(pencolor) ? pencolor : undefined,
  };
}

/**
 * Apply bgcolor backward-compat: bgcolor activates fill when none set.
 * @see lib/common/emit.c:emit_clusters:3846-3849
 */
function applyBgcolor(
  attrs: ClusterAttrs,
  filled: boolean,
  fillcolor: string | undefined,
): { filled: boolean; fillcolor: string | undefined } {
  if ((!filled || !fillcolor) && nonEmpty(attrs.bgcolor)) {
    return { filled: true, fillcolor: attrs.bgcolor };
  }
  return { filled, fillcolor };
}

/**
 * Resolve cluster fill: filled flag, fill color, and pen color.
 * Ports emit_clusters (lib/common/emit.c:3805-3853). GUI state branches
 * are not ported (browser-only; states managed externally).
 * @see lib/common/emit.c:emit_clusters:3805-3853
 */
export function resolveClusterFill(attrs: ClusterAttrs): ClusterFill {
  const flags = parseStyleFlags(attrs.style);
  const colors = clusterColorAttrs(attrs);
  const bg = applyBgcolor(attrs, flags.filled, colors.fillcolor);
  const rawPen = colors.pencolor ?? DEFAULT_COLOR;
  const rawFill = bg.fillcolor ?? DEFAULT_FILL;
  return {
    filled: bg.filled,
    fillColor: firstSolidColor(rawFill),
    penColor: firstSolidColor(rawPen),
  };
}
/** @see lib/common/emit.c:4335 findStopColor */
export function findStopColor(
  colorlist: string,
): { fillColor: string; stopColor: string; frac: number } | null {
  const { segs, error } = parseSegs(colorlist);
  const seg0 = segs[0];
  const seg1 = segs[1];
  if (error !== 0 || seg0 === undefined || seg1 === undefined || seg0.color === null) return null;
  if (segs.length > 2) agwarningf(MSG_MANY_COLORS);
  const fillColor = seg0.color;
  const stopColor = seg1.color ?? DEFAULT_COLOR;
  const frac = seg0.hasFraction ? seg0.t
    : seg1.hasFraction ? 1 - seg1.t
    : 0;
  return { fillColor, stopColor, frac };
}

/** The `gradientangle` attribute: `late_int(obj, attr, 0, 0)`. @see lib/common/utils.c:late_int */
export function parseAngle(gradientangle: string | undefined): number {
  return lateInt(gradientangle, 0, 0);
}

/** Build ResolvedFill from raw color + flags. AD6: two-color → gradient. */
function buildResolvedFill(
  rawColor: string,
  flags: PolyStyleFlags,
  angle: number,
): ResolvedFill {
  const stop = findStopColor(rawColor);
  // gvrender_set_fillcolor cuts a colour list at the first ':' (and so does the
  // unknown-colour warning it can raise).
  if (stop === null) return { kind: 'solid', color: rawColor.split(':', 1)[0]! };
  const kind = flags.radial ? 'radial' : 'linear';
  return { kind, fillColor: stop.fillColor, stopColor: stop.stopColor, frac: stop.frac, angle };
}

/**
 * Discriminated fill for a node (AD4, AD6). New Ex variant — original
 * resolveNodeFill shape unchanged for G3 compatibility.
 * @see lib/common/emit.c:4335 findStopColor
 * @see lib/common/shapes.c:findFill
 */
export function resolveNodeFillEx(attrs: NodeAttrs): ResolvedFill {
  const flags = parseStyleFlags(attrs.style);
  if (!flags.filled) return { kind: 'none' };
  const raw = nonEmpty(attrs.fillcolor) ? attrs.fillcolor
    : nonEmpty(attrs.color) ? attrs.color
    : DEFAULT_FILL;
  return buildResolvedFill(raw, flags, parseAngle(attrs.gradientangle));
}

/**
 * Discriminated fill for a cluster (AD4, AD6). New Ex variant — original
 * resolveClusterFill shape unchanged for G4 compatibility.
 * @see lib/common/emit.c:emit_clusters:3805-3853
 * @see lib/common/emit.c:4335 findStopColor
 */
export function resolveClusterFillEx(attrs: ClusterAttrs): ResolvedFill {
  const flags = parseStyleFlags(attrs.style);
  const colors = clusterColorAttrs(attrs);
  const bg = applyBgcolor(attrs, flags.filled, colors.fillcolor);
  if (!bg.filled) return { kind: 'none' };
  const raw = bg.fillcolor ?? DEFAULT_FILL;
  return buildResolvedFill(raw, flags, parseAngle(attrs.gradientangle));
}

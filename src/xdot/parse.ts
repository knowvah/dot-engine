// SPDX-License-Identifier: EPL-2.0
/**
 * xdot attribute string parser.
 * Faithful port of parseXDot / parseXDotF / parseXDotFOn / parseXDotColor
 * from ~/git/graphviz/lib/xdot/xdot.c.
 * @see lib/xdot/xdot.c
 */

import type {
  Xdot, XdotOp, XdotRect, XdotPolyline, XdotPoint,
  XdotText, XdotAlign, XdotColor, XdotLinearGrad,
  XdotRadialGrad, XdotColorStop, OpFunctions,
} from "./types.js";
import { XDOT_PARSE_ERROR } from "./types.js";
import { isSpace, scanStrtod } from "./strtod.js";
import { isEscapeCode } from "../common/byte-string.js";

/** ULONG_MAX on an LP64 target: strtoul saturation value. */
const ULONG_MAX = BigInt("0xffffffffffffffff");
/** `(unsigned int)ULONG_MAX`: what parseUInt keeps of a saturated strtoul. */
const UINT_OF_ULONG_MAX = Number(BigInt.asUintN(32, ULONG_MAX));
/** LONG_MAX on an LP64 target: strtol's saturation value above. */
const LONG_MAX = BigInt("0x7fffffffffffffff");
/** LONG_MIN on an LP64 target: strtol's saturation value below. */
const LONG_MIN = -BigInt("0x8000000000000000");
/** Decimal digits in LONG_MAX: a longer run (leading zeros aside) is past long range. */
const LONG_MAX_DIGITS = 19;
/** Decimal digits in ULONG_MAX: a longer run (leading zeros aside) is past it. */
const ULONG_MAX_DIGITS = 20;

type PR<T> = { val: T; pos: number } | null;
/**
 * `cut`: bytes of a partial character that C kept after `val`; 0 when the count
 * ended cleanly. They follow `pos` in `s`, or, for a string inside another one,
 * can be bytes of its `tail` (then `pos` is the end of `s`).
 */
type StringResult = { val: string; pos: number; cut: number } | null;
type OpResult = { op: XdotOp; pos: number } | "error";
type OpMaybeResult = OpResult | null;

class XdotParser {
  /** @see lib/util/gv_ctype.h:gv_isspace */
  static isWs(c: string): boolean {
    return isSpace(c);
  }

  static skipWs(s: string, pos: number): number {
    while (pos < s.length && XdotParser.isWs(s[pos])) pos++;
    return pos;
  }

  static consumeDigits(s: string, i: number): number {
    while (i < s.length && s[i] >= "0" && s[i] <= "9") i++;
    return i;
  }

  /**
   * C reads every xdot double with strtod, so a number may be a decimal, a
   * hex float, inf/infinity or nan/nan(...); null is C's `p == s`.
   * @see lib/xdot/xdot.c:parseReal
   */
  static parseReal(s: string, pos: number): PR<number> {
    return scanStrtod(s, pos);
  }

  /**
   * The magnitude of the decimal digit run s[start, end), or null when the run
   * has more than `maxDigits` digits after its leading zeros. Such a value is
   * past the C type's range whatever its digits are, so the caller saturates
   * as strtol and strtoul do, and no bigint is built from a run whose length
   * the input chooses (the conversion costs more than linear time).
   */
  static magnitude(s: string, start: number, end: number, maxDigits: number): bigint | null {
    let i = start;
    while (i < end && s[i] === "0") i++;
    return end - i > maxDigits ? null : BigInt(s.slice(start, end));
  }

  /**
   * strtol's result for a sign and a magnitude: saturated to
   * [LONG_MIN, LONG_MAX]. A null magnitude (see `magnitude`) is past both.
   */
  static clampLong(mag: bigint | null, negative: boolean): bigint {
    if (negative) return mag === null || -mag < LONG_MIN ? LONG_MIN : -mag;
    return mag === null || mag > LONG_MAX ? LONG_MAX : mag;
  }

  /**
   * strtol(s, &endp, 10) cast to int: leading white space, an optional sign,
   * decimal digits. A value past long range saturates to LONG_MAX or
   * LONG_MIN, and the cast keeps the low 32 bits as a signed int, so
   * 4294967303 reads 7, LONG_MAX reads -1 and LONG_MIN reads 0. null is C's
   * `s == endp` (no digit).
   * @see lib/xdot/xdot.c:parseInt
   */
  static parseInt_(s: string, pos: number): PR<number> {
    const i = XdotParser.skipWs(s, pos);
    let start = i;
    const negative = i < s.length && s[i] === "-";
    if (i < s.length && (s[i] === "-" || s[i] === "+")) start++;
    const end = XdotParser.consumeDigits(s, start);
    if (end === start) return null;
    const mag = XdotParser.magnitude(s, start, end, LONG_MAX_DIGITS);
    const long = XdotParser.clampLong(mag, negative);
    return { val: Number(BigInt.asIntN(32, long)), pos: end };
  }

  /**
   * strtoul(s, &endp, 10) cast to unsigned int: optional sign, a leading "-"
   * negates modulo 2^64, magnitude overflow saturates to ULONG_MAX, and the
   * result keeps the low 32 bits.
   * @see lib/xdot/xdot.c:parseUInt
   */
  static parseUInt_(s: string, pos: number): PR<number> {
    const i = XdotParser.skipWs(s, pos);
    let start = i;
    const negative = i < s.length && s[i] === "-";
    if (i < s.length && (s[i] === "-" || s[i] === "+")) start++;
    const end = XdotParser.consumeDigits(s, start);
    if (end === start) return null;
    const mag = XdotParser.magnitude(s, start, end, ULONG_MAX_DIGITS);
    if (mag === null || mag > ULONG_MAX) return { val: UINT_OF_ULONG_MAX, pos: end };
    const wrapped = negative ? BigInt.asUintN(64, -mag) : mag;
    return { val: Number(BigInt.asUintN(32, wrapped)), pos: end };
  }

  static parseRect(s: string, pos: number): PR<XdotRect> {
    const rx = XdotParser.parseReal(s, pos); if (!rx) return null;
    const ry = XdotParser.parseReal(s, rx.pos); if (!ry) return null;
    const rw = XdotParser.parseReal(s, ry.pos); if (!rw) return null;
    const rh = XdotParser.parseReal(s, rw.pos); if (!rh) return null;
    return { val: { x: rx.val, y: ry.val, w: rw.val, h: rh.val }, pos: rh.pos };
  }

  static parsePoint(s: string, pos: number): PR<XdotPoint> {
    const rx = XdotParser.parseReal(s, pos); if (!rx) return null;
    const ry = XdotParser.parseReal(s, rx.pos); if (!ry) return null;
    return { val: { x: rx.val, y: ry.val, z: 0 }, pos: ry.pos };
  }

  static parsePolyline(s: string, pos: number): PR<XdotPolyline> {
    const ri = XdotParser.parseUInt_(s, pos); if (!ri) return null;
    let cur = ri.pos;
    const pts: XdotPoint[] = [];
    for (let i = 0; i < ri.val; i++) {
      const rp = XdotParser.parsePoint(s, cur); if (!rp) return null;
      pts.push(rp.val);
      cur = rp.pos;
    }
    return { val: { pts }, pos: cur };
  }

  /**
   * UTF-8 byte length of one code point (mirrors dot.ts utf8Len per char). An
   * escape (one input byte that was not valid UTF-8, ADR-0005) is its one byte.
   */
  static cpByteLen(cp: number): number {
    if (cp < 0x80 || isEscapeCode(cp)) return 1;
    if (cp < 0x800) return 2;
    if (cp < 0x10000) return 3;
    return 4;
  }

  /**
   * parseString's skip loop, `while (*s && *s != '-') s++;` and the step past
   * the '-': the index after the first '-' at or after `pos`, or -1 when the
   * input ends first (C's NULL). A helper only to keep parseString inside the
   * complexity limit; C has it inline.
   *
   * Code review: only the end of the JS string stands for C's '\0' here; an
   * embedded U+0000 is skipped (and, in parseString's copy loop, copied) as
   * data where C's char* would stop (xdot.c:118, :133-138). Revisit if
   * attribute strings containing a NUL can reach parseXDot (any caller that
   * does not truncate at the first NUL).
   * @see lib/xdot/xdot.c:parseString
   */
  static skipPastDash(s: string, pos: number): number {
    let cur = pos;
    while (cur < s.length && s[cur] !== "-") cur++;
    return cur === s.length ? -1 : cur + 1;
  }

  /**
   * parseString's copy loop: `len` bytes from `start`, where an escape prefix
   * (a backslash that is not itself escaped) is copied but not counted. C walks
   * `char*` one byte at a time, so a character costs its UTF-8 width; counting
   * JS chars would read past the string into the next op.
   *
   * C also stops inside a character and keeps its first bytes. A JS string
   * cannot hold them as part of a character, and the port drops them
   * (maintainer ruling on #330, A16 in docs/known-divergences.md): `end` is
   * then the index of the cut character, which starts no op and no number,
   * like the continuation byte C resumes at. `owed` is what is left of the
   * count: the bytes C kept of that character, or, when `end` is the end of
   * `s`, the bytes the input is short.
   * @see lib/xdot/xdot.c:parseString
   */
  static copyCounted(s: string, start: number, len: number): { end: number; owed: number } {
    let owed = len;
    let j = start;
    let escaping = false; // was the previous character an escape prefix?
    while (owed > 0 && j < s.length) {
      const cp = s.codePointAt(j) as number;
      const width = XdotParser.cpByteLen(cp);
      if (width > owed) break;
      if (escaping || s[j] !== "\\") {
        escaping = false;
        owed -= width;
      } else {
        escaping = true;
      }
      j += cp > 0xffff ? 2 : 1;
    }
    return { end: j, owed };
  }

  /**
   * `<count> <anything>-<count bytes>`: C skips every character between the
   * count and the first '-' (`while (*s && *s != '-') s++;`), not only white
   * space, so letters, backslashes, multi-byte characters and text that reads
   * like another op are all passed over. Running out of input before a '-'
   * is NULL. End of string stands for C's '\0'.
   *
   * The count is in bytes (C writes strlen over the UTF-8 bytes,
   * @see plugin/core/gvrender_core_dot.c:85). Input that ends before the count
   * is used up is NULL too (xdot.c:134-137). `tail` is how many bytes C's
   * string has after the end of `s`: the `cut` of the string `s` came from.
   * They can pay what is still owed; being part of a character, they end
   * every other scan as the end of `s` does.
   * @see lib/xdot/xdot.c:parseString
   */
  static parseString(s: string, pos: number, tail = 0): StringResult {
    const ri = XdotParser.parseInt_(s, pos);
    if (!ri || ri.val <= 0) return null;
    const start = XdotParser.skipPastDash(s, ri.pos);
    if (start < 0) return null;
    const { end, owed } = XdotParser.copyCounted(s, start, ri.val);
    if (end === s.length && owed > tail) return null;
    return { val: s.slice(start, end), pos: end, cut: owed };
  }

  /**
   * C's parseInt stores 0 in `i` when no digit is found and returns NULL;
   * parseAlign then sets xd_center and returns that NULL, which parseOp's CHK
   * rejects, discarding the op. The early null gives the same result.
   * @see lib/xdot/xdot.c:parseAlign
   */
  static parseAlign(s: string, pos: number): PR<XdotAlign> {
    const ri = XdotParser.parseInt_(s, pos); if (!ri) return null;
    const align: XdotAlign = ri.val < 0 ? "left" : ri.val > 0 ? "right" : "center";
    return { val: align, pos: ri.pos };
  }

  static parseStops(s: string, pos: number, n: number, tail: number): { stops: XdotColorStop[]; pos: number } | null {
    let cur = pos;
    const stops: XdotColorStop[] = [];
    for (let i = 0; i < n; i++) {
      const rf = XdotParser.parseReal(s, cur); if (!rf) return null;
      const rc = XdotParser.parseString(s, rf.pos, tail); if (!rc) return null;
      stops.push({ frac: rf.val, color: rc.val });
      cur = rc.pos;
    }
    return { stops, pos: cur };
  }

  static linGradient(s: string, pos: number, tail: number): XdotLinearGrad | null {
    const rx0 = XdotParser.parseReal(s, pos); if (!rx0) return null;
    const ry0 = XdotParser.parseReal(s, rx0.pos); if (!ry0) return null;
    const rx1 = XdotParser.parseReal(s, ry0.pos); if (!rx1) return null;
    const ry1 = XdotParser.parseReal(s, rx1.pos); if (!ry1) return null;
    const rn = XdotParser.parseUInt_(s, ry1.pos); if (!rn) return null;
    const rs = XdotParser.parseStops(s, rn.pos, rn.val, tail); if (!rs) return null;
    return { x0: rx0.val, y0: ry0.val, x1: rx1.val, y1: ry1.val, stops: rs.stops };
  }

  static radGradient(s: string, pos: number, tail: number): XdotRadialGrad | null {
    const rx0 = XdotParser.parseReal(s, pos); if (!rx0) return null;
    const ry0 = XdotParser.parseReal(s, rx0.pos); if (!ry0) return null;
    const rr0 = XdotParser.parseReal(s, ry0.pos); if (!rr0) return null;
    const rx1 = XdotParser.parseReal(s, rr0.pos); if (!rx1) return null;
    const ry1 = XdotParser.parseReal(s, rx1.pos); if (!ry1) return null;
    const rr1 = XdotParser.parseReal(s, ry1.pos); if (!rr1) return null;
    const rn = XdotParser.parseUInt_(s, rr1.pos); if (!rn) return null;
    const rs = XdotParser.parseStops(s, rn.pos, rn.val, tail); if (!rs) return null;
    return { x0: rx0.val, y0: ry0.val, r0: rr0.val, x1: rx1.val, y1: ry1.val, r1: rr1.val, stops: rs.stops };
  }

  static isAlnum(c: string): boolean {
    return (c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || (c >= "0" && c <= "9");
  }

  /** `tail` as in parseString; only a gradient's stop colours can use it. */
  static parseXDotColorAt(s: string, pos: number, tail = 0): PR<XdotColor> {
    const c = pos < s.length ? s[pos] : "";
    if (c === "[") {
      const g = XdotParser.linGradient(s, pos + 1, tail); if (!g) return null;
      return { val: { type: "linear", ling: g }, pos };
    }
    if (c === "(") {
      const g = XdotParser.radGradient(s, pos + 1, tail); if (!g) return null;
      return { val: { type: "radial", ring: g }, pos };
    }
    if (c === "#" || c === "/" || XdotParser.isAlnum(c))
      return { val: { type: "none", clr: s.slice(pos) }, pos };
    return null;
  }

  static parseEllipseOp(ch: string, s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const r = XdotParser.parseRect(s, pos); if (!r) return "error";
    const op: XdotOp = { kind: ch === "E" ? "filled_ellipse" : "unfilled_ellipse", ellipse: r.val };
    fns.ellipse?.(op, 0);
    return { op, pos: r.pos };
  }

  static parsePolygonOp(ch: string, s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const r = XdotParser.parsePolyline(s, pos); if (!r) return "error";
    const op: XdotOp = { kind: ch === "P" ? "filled_polygon" : "unfilled_polygon", polygon: r.val };
    fns.polygon?.(op, 0);
    return { op, pos: r.pos };
  }

  static parseBezierOp(ch: string, s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const r = XdotParser.parsePolyline(s, pos); if (!r) return "error";
    const op: XdotOp = { kind: ch === "b" ? "filled_bezier" : "unfilled_bezier", bezier: r.val };
    fns.bezier?.(op, 0);
    return { op, pos: r.pos };
  }

  static parsePolylineOp(s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const r = XdotParser.parsePolyline(s, pos); if (!r) return "error";
    const op: XdotOp = { kind: "polyline", polyline: r.val };
    fns.polyline?.(op, 0);
    return { op, pos: r.pos };
  }

  static parseTextOp(s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const rx = XdotParser.parseReal(s, pos); if (!rx) return "error";
    const ry = XdotParser.parseReal(s, rx.pos); if (!ry) return "error";
    const ra = XdotParser.parseAlign(s, ry.pos); if (!ra) return "error";
    const rw = XdotParser.parseReal(s, ra.pos); if (!rw) return "error";
    const rt = XdotParser.parseString(s, rw.pos); if (!rt) return "error";
    const text: XdotText = { x: rx.val, y: ry.val, align: ra.val, width: rw.val, text: rt.val };
    const op: XdotOp = { kind: "text", text };
    fns.text?.(op, 0);
    return { op, pos: rt.pos };
  }

  static parseColorOp(ch: string, s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const rs = XdotParser.parseString(s, pos); if (!rs) return "error";
    const rc = XdotParser.parseXDotColorAt(rs.val, 0, rs.cut); if (!rc) return "error";
    const clr = rc.val;
    if (clr.type === "none") {
      const op: XdotOp = { kind: ch === "C" ? "fill_color" : "pen_color", color: clr.clr };
      (ch === "C" ? fns.fill_color : fns.pen_color)?.(op, 0);
      return { op, pos: rs.pos };
    }
    const op: XdotOp = { kind: ch === "C" ? "grad_fill_color" : "grad_pen_color", gradColor: clr };
    fns.grad_color?.(op, 0);
    return { op, pos: rs.pos };
  }

  static parseFontOp(s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const rs = XdotParser.parseReal(s, pos); if (!rs) return "error";
    const rn = XdotParser.parseString(s, rs.pos); if (!rn) return "error";
    const op: XdotOp = { kind: "font", font: { size: rs.val, name: rn.val } };
    fns.font?.(op, 0);
    return { op, pos: rn.pos };
  }

  static parseStyleOp(s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const r = XdotParser.parseString(s, pos); if (!r) return "error";
    const op: XdotOp = { kind: "style", style: r.val };
    fns.style?.(op, 0);
    return { op, pos: r.pos };
  }

  static parseImageOp(s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const rr = XdotParser.parseRect(s, pos); if (!rr) return "error";
    const rn = XdotParser.parseString(s, rr.pos); if (!rn) return "error";
    const op: XdotOp = { kind: "image", image: { pos: rr.val, name: rn.val } };
    fns.image?.(op, 0);
    return { op, pos: rn.pos };
  }

  static parseFontcharOp(s: string, pos: number, fns: Partial<OpFunctions>): OpResult {
    const r = XdotParser.parseUInt_(s, pos); if (!r) return "error";
    const op: XdotOp = { kind: "fontchar", fontchar: r.val };
    fns.fontchar?.(op, 0);
    return { op, pos: r.pos };
  }

  static parseShapeOp(ch: string, s: string, pos: number, fns: Partial<OpFunctions>): OpMaybeResult {
    if (ch === "E" || ch === "e") return XdotParser.parseEllipseOp(ch, s, pos, fns);
    if (ch === "P" || ch === "p") return XdotParser.parsePolygonOp(ch, s, pos, fns);
    if (ch === "b" || ch === "B") return XdotParser.parseBezierOp(ch, s, pos, fns);
    if (ch === "L") return XdotParser.parsePolylineOp(s, pos, fns);
    return null;
  }

  static parseMetaOp(ch: string, s: string, pos: number, fns: Partial<OpFunctions>): OpMaybeResult {
    if (ch === "T") return XdotParser.parseTextOp(s, pos, fns);
    if (ch === "C" || ch === "c") return XdotParser.parseColorOp(ch, s, pos, fns);
    if (ch === "F") return XdotParser.parseFontOp(s, pos, fns);
    if (ch === "S") return XdotParser.parseStyleOp(s, pos, fns);
    if (ch === "I") return XdotParser.parseImageOp(s, pos, fns);
    if (ch === "t") return XdotParser.parseFontcharOp(s, pos, fns);
    if (ch === "\0") return null;
    return "error";
  }

  static parseOp(s: string, pos: number, fns: Partial<OpFunctions>): OpMaybeResult {
    pos = XdotParser.skipWs(s, pos);
    if (pos >= s.length) return null;
    const ch = s[pos++];
    const shape = XdotParser.parseShapeOp(ch, s, pos, fns);
    if (shape !== null) return shape;
    return XdotParser.parseMetaOp(ch, s, pos, fns);
  }

  static parseXDotFOn(s: string, opFns: Partial<OpFunctions>, _sz: number, x: Xdot | null): Xdot | null {
    if (!s) return x;
    const result: Xdot = x ?? { ops: [], flags: 0 };
    let pos = 0;
    while (pos < s.length) {
      const r = XdotParser.parseOp(s, pos, opFns);
      if (r === null) break;
      if (r === "error") { result.flags |= XDOT_PARSE_ERROR; break; }
      result.ops.push(r.op);
      pos = r.pos;
    }
    return result.ops.length === 0 ? null : result;
  }

  static parseXDotF(s: string, opFns: Partial<OpFunctions>, sz: number): Xdot | null {
    return XdotParser.parseXDotFOn(s, opFns, sz, null);
  }

  static parseXDot(s: string): Xdot | null { return XdotParser.parseXDotF(s, {}, 0); }

  static parseXDotColor(s: string): XdotColor | null {
    const r = XdotParser.parseXDotColorAt(s, 0);
    return r ? r.val : null;
  }
}

export function parseRect(s: string, pos: number): PR<XdotRect> { return XdotParser.parseRect(s, pos); }
export function parsePolyline(s: string, pos: number): PR<XdotPolyline> { return XdotParser.parsePolyline(s, pos); }
/**
 * parseString and parseXDotColorAt by themselves, for the unit tests: without
 * `cut` and `tail`. A gradient read as a counted string needs both, so read it
 * through parseXDot (parseColorOp), not by joining these two.
 */
export function parseString(s: string, pos: number): PR<string> {
  const r = XdotParser.parseString(s, pos);
  return r && { val: r.val, pos: r.pos };
}
export function parseXDotColorAt(s: string, pos: number): PR<XdotColor> { return XdotParser.parseXDotColorAt(s, pos); }
export function parseXDotFOn(s: string, opFns: Partial<OpFunctions>, sz: number, x: Xdot | null): Xdot | null {
  return XdotParser.parseXDotFOn(s, opFns, sz, x);
}
export function parseXDotF(s: string, opFns: Partial<OpFunctions>, sz: number): Xdot | null {
  return XdotParser.parseXDotF(s, opFns, sz);
}
export function parseXDot(s: string): Xdot | null { return XdotParser.parseXDot(s); }
export function parseXDotColor(s: string): XdotColor | null { return XdotParser.parseXDotColor(s); }

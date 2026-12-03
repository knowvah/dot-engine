// SPDX-License-Identifier: EPL-2.0
//
// The image sizer the corpus workers register (#314, AD-2/AD-3 of
// plans/issue-314-native-cwd-images). The port is a browser library and takes
// image sizes from a caller-injected `ImageSizer` (pixels; it converts with
// `(int)(px * 72 / dpi)`, src/gvc/usershape.ts:usershapeSizePts). Native reads
// the file itself. This module does what native does, in test code: it finds
// the file as `safefile` does (the corpus root is native's working directory,
// plus the root graph's `imagepath`) and reads its size with the readers of
// gvusershape.c. Only the readers the corpus needs are ported (png, gif, jpeg,
// svg); any other type throws, so the row is a loud port error rather than a
// silent wrong verdict.
//
// Node-only dev/test infra, never imported by src/.

import { readFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { agseterrf, parse, setImageSizer, type ImageSizer } from '../../src/index.js';
import { ImageType, imagetype } from '../../src/gvc/image-type.js';
import { ORACLE_CORPUS_ROOT } from './oracle-paths.mjs';

/** Reads a whole file; throws when it is unreadable. */
export type ReadFile = (path: string) => Uint8Array;

/** A size in pixels as the readers leave `us->w`/`us->h` (0 from `calloc`). */
export interface PixelSize {
  readonly w: number;
  readonly h: number;
}

const ZERO: PixelSize = { w: 0, h: 0 };
const EOF = -1;
const INT_MAX = 2147483647;
const BYTE_SHIFT = 256;

// ---------------------------------------------------------------------------
// Lookup: safefile + findPath
// ---------------------------------------------------------------------------

/** @see lib/common/utils.c:PATHSEP (non-Windows) */
const PATHSEP = ':';
/** @see lib/common/utils.c:PATH_SEPARATOR (non-Windows) */
const PATH_SEPARATOR = '/';

/**
 * The tokens `tok(list, ":")` yields: the first token runs to the first
 * separator (it may be empty); each later one starts after a run of
 * separators, and a run that ends the string yields one empty token.
 * @see lib/common/utils.c:mkDirlist, lib/util/tokenize.h:tok, tok_next
 */
export function mkDirlist(list: string): string[] {
  const dirs: string[] = [];
  let end = list.indexOf(PATHSEP);
  dirs.push(end < 0 ? list : list.slice(0, end));
  let start = end < 0 ? list.length : end;
  while (start !== list.length) {
    while (start < list.length && list[start] === PATHSEP) start++;
    end = list.indexOf(PATHSEP, start);
    if (end < 0) end = list.length;
    dirs.push(list.slice(start, end));
    start = end;
  }
  return dirs;
}

/** The bytes of `path` relative to `root` (native's cwd), or null if unreadable. */
// Code review: readAt maps every read error (EMFILE, EIO, EACCES) to "file not
// found", so a transient failure silently changes the verdict. Revisit if
// native/port image rows diverge unexplained under load.
function readAt(root: string, path: string, readFile: ReadFile): { path: string; bytes: Uint8Array } | null {
  const full = isAbsolute(path) ? path : resolve(root, path);
  try {
    return { path: full, bytes: readFile(full) };
  } catch {
    return null; // C: access(R_OK) / fopen fails
  }
}

/**
 * The first `dir/str` that is readable, with its bytes.
 * @see lib/common/utils.c:findPath
 */
function findPath(
  root: string, dirs: readonly string[], str: string, readFile: ReadFile,
): { path: string; bytes: Uint8Array } | null {
  for (const d of dirs) {
    const found = readAt(root, `${d}${PATH_SEPARATOR}${str}`, readFile);
    if (found !== null) return found;
  }
  return null;
}

/**
 * `safefile` then `gv_fopen`: the file native opens for `filename`, read, or
 * null when the name is empty, no `imagepath` directory has it, or it is
 * unreadable. `SERVER_NAME` and `GV_FILE_PATH` are not modelled, as the port's
 * own `safefile` does not model them (src/common/safefile.ts).
 * @see lib/common/utils.c:safefile, lib/gvc/gvusershape.c:gvusershape_file_access
 */
// Code review: image lookup mirrors safefile, so a graph's image attribute can
// read any readable file's header. Revisit if untrusted graphs are ever run
// through the corpus workers.
// Code review: SERVER_NAME and GV_FILE_PATH are not modelled by the sizer but
// still reach native dot, which then refuses or redirects file loading.
// Revisit if the corpus runs in an environment that sets either.
export function findImageFile(
  root: string, imagepath: string | undefined, filename: string, readFile: ReadFile,
): { path: string; bytes: Uint8Array } | null {
  if (filename === '') return null;
  const dirs = imagepath !== undefined && imagepath !== '' ? mkDirlist(imagepath) : [];
  if (filename.startsWith(PATH_SEPARATOR) || dirs.length === 0) return readAt(root, filename, readFile);
  return findPath(root, dirs, filename, readFile);
}

// ---------------------------------------------------------------------------
// A FILE * over bytes: fgetc, feof, fseek
// ---------------------------------------------------------------------------

/** The stdio calls the readers make, over an in-memory file. */
class ByteFile {
  private pos = 0;
  private eof = false;

  constructor(private readonly bytes: Uint8Array) {}

  /** `fgetc`: the next byte, or EOF (and the end-of-file flag) past the end. */
  getc(): number {
    if (this.pos >= this.bytes.length) {
      this.eof = true;
      return EOF;
    }
    return this.bytes[this.pos++]!;
  }

  /** `feof` */
  atEof(): boolean {
    return this.eof;
  }

  /** `fseek(f, offset, SEEK_SET)`: any non-negative offset succeeds (past the
   * end too) and clears the end-of-file flag. */
  seekSet(offset: number): boolean {
    if (offset < 0) return false;
    this.pos = offset;
    this.eof = false;
    return true;
  }

  /** `fseek(f, offset, SEEK_CUR)`: fails, leaving the position, when the
   * result would be negative. */
  seekCur(offset: number): boolean {
    return this.seekSet(this.pos + offset);
  }
}

/** @see lib/gvc/gvusershape.c:get_int_lsb_first */
function getIntLsbFirst(f: ByteFile, sz: number): number | null {
  let value = 0;
  for (let i = 0; i < sz; i++) {
    const ch = f.getc();
    if (f.atEof()) return null;
    value += ch * BYTE_SHIFT ** i;
  }
  return value > INT_MAX ? null : value;
}

/** @see lib/gvc/gvusershape.c:get_int_msb_first */
function getIntMsbFirst(f: ByteFile, sz: number): number | null {
  let value = 0;
  for (let i = 0; i < sz; i++) {
    const ch = f.getc();
    if (f.atEof()) return null;
    value = value * BYTE_SHIFT + ch;
  }
  return value > INT_MAX ? null : value;
}

// ---------------------------------------------------------------------------
// Readers
// ---------------------------------------------------------------------------

/** @see lib/gvc/gvusershape.c:png_size */
export function pngSize(bytes: Uint8Array): PixelSize {
  const f = new ByteFile(bytes);
  f.seekSet(16);
  const w = getIntMsbFirst(f, 4);
  if (w === null) return ZERO;
  const h = getIntMsbFirst(f, 4);
  return h === null ? ZERO : { w, h };
}

/** @see lib/gvc/gvusershape.c:gif_size */
export function gifSize(bytes: Uint8Array): PixelSize {
  const f = new ByteFile(bytes);
  f.seekSet(6);
  const w = getIntLsbFirst(f, 2);
  if (w === null) return ZERO;
  const h = getIntLsbFirst(f, 2);
  return h === null ? ZERO : { w, h };
}

/** Markers that follow 0xff with no length field.
 * @see lib/gvc/gvusershape.c:jpeg_size (standalone_markers) */
const JPEG_STANDALONE_MARKERS: ReadonlySet<number> = new Set([
  0x01, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9,
]);
const JPEG_FILL = 0xff;
const JPEG_SOF0 = 0xc0;
const JPEG_SOF2 = 0xc2;
/** The frame header bytes before the height: length (2) and precision (1). */
const JPEG_SOF_SKIP = 3;
const JPEG_LENGTH_FIELD = 2;

/** The frame's height and width after a 0xc0 / 0xc2 marker. Both branches of
 * C read them the same way; `fseek(3, SEEK_CUR)` cannot fail forward. */
function jpegFrame(f: ByteFile): PixelSize {
  if (!f.seekCur(JPEG_SOF_SKIP)) return ZERO;
  const h = getIntMsbFirst(f, 2);
  if (h === null) return ZERO;
  const w = getIntMsbFirst(f, 2);
  return w === null ? ZERO : { w, h };
}

/**
 * C warns `Parsing of "<name>" failed` and leaves the size 0x0 when the bytes
 * end where a marker is due. The port has no equivalent, so this throws that
 * text and the row is loud.
 * @see lib/gvc/gvusershape.c:jpeg_size
 */
export function jpegSize(bytes: Uint8Array, name: string): PixelSize {
  const f = new ByteFile(bytes);
  for (;;) {
    const marker = getIntMsbFirst(f, 1);
    if (marker === null) throw new Error(`Parsing of "${name}" failed`);
    if (marker === JPEG_FILL) continue;
    if (JPEG_STANDALONE_MARKERS.has(marker)) continue;
    if (marker === JPEG_SOF0 || marker === JPEG_SOF2) return jpegFrame(f);
    const length = getIntMsbFirst(f, JPEG_LENGTH_FIELD);
    if (length === null) return ZERO;
    f.seekCur(length - JPEG_LENGTH_FIELD);
  }
}

/** C `round`: half away from zero. */
function cRound(x: number): number {
  return x < 0 ? -Math.round(-x) : Math.round(x);
}

/** @see lib/common/geom.h:POINTS_PER_INCH, POINTS_PER_CM, POINTS_PER_MM */
const POINTS_PER_INCH = 72;
const POINTS_PER_CM = POINTS_PER_INCH * 0.393700787;
const POINTS_PER_MM = POINTS_PER_INCH * 0.0393700787;
const PX_PER_INCH = 96;
const PICAS_PER_INCH = 6;

/** @see lib/gvc/gvusershape.c:svg_units_convert */
export function svgUnitsConvert(n: number, u: string): number {
  if (u === 'in') return cRound(n * POINTS_PER_INCH);
  if (u === 'px') return cRound((n * POINTS_PER_INCH) / PX_PER_INCH);
  if (u === 'pc') return cRound((n * POINTS_PER_INCH) / PICAS_PER_INCH);
  if (u === 'pt' || u === '"') return cRound(n);
  if (u === 'cm') return cRound(n * POINTS_PER_CM);
  if (u === 'mm') return cRound(n * POINTS_PER_MM);
  return 0;
}

const isSpace = (c: string | undefined): boolean =>
  c === ' ' || c === '\t' || c === '\n' || c === '\v' || c === '\f' || c === '\r';
const isLower = (c: string | undefined): boolean => c !== undefined && c >= 'a' && c <= 'z';
const isAlpha = (c: string | undefined): boolean => isLower(c) || (c !== undefined && c >= 'A' && c <= 'Z');

/** One `key="value"` match: the value's span in the scanned string. */
export interface AttributeMatch {
  readonly key: string;
  readonly value: string;
  /** Index just past the closing quote (C: `value.data + value.size + 1`). */
  readonly next: number;
}

/**
 * The first `([a-z][a-zA-Z]*)\s*=\s*("([^"]*)"|'([^']*)')` in `s` from
 * `from`, or null.
 * @see lib/gvc/gvusershape.c:find_attribute
 */
export function findAttribute(s: string, from = 0): AttributeMatch | null {
  let i = from;
  while (i < s.length) {
    if (!isLower(s[i])) {
      ++i;
      continue;
    }
    const keyStart = i++;
    while (isAlpha(s[i])) ++i;
    const key = s.slice(keyStart, i);
    while (isSpace(s[i])) ++i;
    if (s[i] !== '=') continue;
    ++i;
    while (isSpace(s[i])) ++i;
    const quote = s[i];
    if (quote !== '"' && quote !== "'") continue;
    const valueStart = ++i;
    while (i < s.length && s[i] !== quote) ++i;
    if (i < s.length) return { key, value: s.slice(valueStart, i), next: i + 1 };
  }
  return null;
}

/** strtod's syntax: decimal, hexadecimal, infinity, nan. */
const STRTOD_RE =
  /^[ \t\n\v\f\r]*([+-]?)(?:(0[xX](?:[0-9a-fA-F]+\.?[0-9a-fA-F]*|\.[0-9a-fA-F]+)(?:[pP][+-]?\d+)?)|((?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)|(inf(?:inity)?)|(nan(?:\([0-9A-Za-z_]*\))?))/i;
const HEX_FLOAT_RE = /^0[xX]([0-9a-fA-F]*)\.?([0-9a-fA-F]*)(?:[pP]([+-]?\d+))?$/;
const HEX_RADIX = 16;

function hexFloat(text: string): number {
  const m = HEX_FLOAT_RE.exec(text)!;
  const digits = `${m[1]}${m[2]}`;
  let mantissa = 0;
  for (const d of digits) mantissa = mantissa * HEX_RADIX + parseInt(d, HEX_RADIX);
  const exp = Number(m[3] ?? 0) - 4 * m[2]!.length;
  return mantissa * 2 ** exp;
}

/** `%lf`: the double at the start of `s` (leading white space skipped) and
 * the rest of `s`, or null when no conversion is possible. */
export function scanDouble(s: string): { value: number; rest: string } | null {
  const m = STRTOD_RE.exec(s);
  if (m === null) return null;
  const sign = m[1] === '-' ? -1 : 1;
  let value: number;
  if (m[2] !== undefined) value = hexFloat(m[2]);
  else if (m[3] !== undefined) value = Number(m[3]);
  else if (m[4] !== undefined) value = Infinity;
  else value = NaN;
  return { value: sign * value, rest: s.slice(m[0].length) };
}

/** `%2s`: up to two non-space characters after white space, or null. */
function scanWord2(s: string): string | null {
  let i = 0;
  while (isSpace(s[i])) ++i;
  let j = i;
  while (j < s.length && j - i < 2 && !isSpace(s[j])) ++j;
  return j > i ? s.slice(i, j) : null;
}

/**
 * A `width`/`height` value: `sscanf("%lf%2s")` with a unit, else
 * `sscanf("%lf")` as points; undefined when neither converts.
 * @see lib/gvc/gvusershape.c:svg_size (width, height)
 */
export function svgLength(value: string): number | undefined {
  const n = scanDouble(value);
  if (n === null) return undefined;
  const u = scanWord2(n.rest);
  return svgUnitsConvert(n.value, u ?? 'pt');
}

/**
 * The width and height of `viewBox`: `sscanf("%*f %*f %lf %lf") == 2`, else
 * undefined.
 * @see lib/gvc/gvusershape.c:svg_size (viewBox)
 */
export function svgViewBox(value: string): { w: number; h: number } | undefined {
  const nums: number[] = [];
  let rest = value;
  for (let k = 0; k < 4; k++) {
    const n = scanDouble(rest);
    if (n === null) break;
    nums.push(n.value);
    rest = n.rest;
  }
  return nums.length === 4 ? { w: nums[2]!, h: nums[3]! } : undefined;
}

const NEWLINE = 0x0a;

/** The next line of `f` up to `\n` or EOF, as a C string (cut at a NUL);
 * `eof` when the read hit the end. */
function readLine(f: ByteFile): { line: string; eof: boolean } {
  let line = '';
  let nul = false;
  for (;;) {
    const c = f.getc();
    if (c === EOF) return { line, eof: true };
    if (c === NEWLINE) return { line, eof: false };
    if (c === 0) nul = true;
    if (!nul) line += String.fromCharCode(c);
  }
}

/** Optional constraints learned so far. */
interface SvgDims {
  hardWidth?: number;
  hardHeight?: number;
  softWidth?: number;
  softHeight?: number;
}

/** The attribute loop over one line. */
function scanSvgLine(line: string, d: SvgDims): void {
  let from = 0;
  for (let m = findAttribute(line, from); m !== null; m = findAttribute(line, from)) {
    from = m.next;
    if (m.key === 'width') {
      const v = svgLength(m.value);
      if (v !== undefined) d.hardWidth = v;
      if (d.hardHeight !== undefined) break;
    } else if (m.key === 'height') {
      const v = svgLength(m.value);
      if (v !== undefined) d.hardHeight = v;
      if (d.hardWidth !== undefined) break;
    } else if (m.key === 'viewBox') {
      const vb = svgViewBox(m.value);
      if (vb !== undefined) {
        d.softWidth = vb.w;
        d.softHeight = vb.h;
      }
    }
  }
}

/** C asserts `0 <= v <= INT_MAX` before the `(int)` cast. */
// Code review: svgInt throws on out-of-range svg width/height, but the carried
// oracle (Release, -DNDEBUG) strips the C assert and casts. Revisit if a
// corpus svg has a negative or >INT_MAX dimension.
function svgInt(v: number, what: string, name: string): number {
  if (!(v >= 0 && v <= INT_MAX)) {
    throw new Error(`corpus-image-sizer: ${name}: svg_size asserts 0 <= ${what} <= INT_MAX (got ${v})`);
  }
  return Math.trunc(v);
}

/**
 * Line by line until both `width` and `height` are known; at the end of a line
 * that held a `viewBox`, it fills whichever is missing and stops. Values are
 * points, returned as pixels as C stores them in `us->w`/`us->h` (dpi 0). The
 * `fseek(0) < 0` branch cannot happen on a regular file.
 * @see lib/gvc/gvusershape.c:svg_size
 */
export function svgSize(bytes: Uint8Array, name: string): PixelSize {
  const f = new ByteFile(bytes);
  const d: SvgDims = {};
  let eof = false;
  while (!eof && (d.hardWidth === undefined || d.hardHeight === undefined)) {
    const r = readLine(f);
    eof = r.eof;
    scanSvgLine(r.line, d);
    if (d.softHeight !== undefined && d.softWidth !== undefined) {
      d.hardHeight ??= d.softHeight;
      d.hardWidth ??= d.softWidth;
      break;
    }
  }
  return { w: svgInt(d.hardWidth ?? 0, 'w', name), h: svgInt(d.hardHeight ?? 0, 'h', name) };
}

// ---------------------------------------------------------------------------
// The sizer
// ---------------------------------------------------------------------------

/**
 * The size `gvusershape_open` reads for a file's bytes. Types without a ported
 * reader throw (AD-3): bmp, ico, webp, ps, pdf have no corpus image, eps and
 * xml are 0x0 in C, and FT_NULL fails the open; none occurs in the corpus.
 * @see lib/gvc/gvusershape.c:gvusershape_open (the type switch)
 */
export function imageSize(bytes: Uint8Array, name: string): PixelSize {
  const t = imagetype(bytes);
  switch (t.type) {
    case ImageType.FT_GIF: return gifSize(bytes);
    case ImageType.FT_PNG: return pngSize(bytes);
    case ImageType.FT_JPEG: return jpegSize(bytes, name);
    case ImageType.FT_SVG: return svgSize(bytes, name);
    default:
      throw new Error(`corpus-image-sizer: ${name} is ${t.stringtype}, which this sizer does not read`);
  }
}

const readFileBytes: ReadFile = (path) => readFileSync(path);

/**
 * The `ImageSizer` for one input: `name` is found from `root` (native's cwd)
 * along `imagepath` and sized as native sizes it; null when no file is found,
 * so the port prints its own open warning as native does. A size is read once
 * per name, as `gvusershape_open` keeps an opened shape in `ImageDict`; a name
 * that is not found is looked up again, as C frees it and caches nothing.
 * @see lib/gvc/gvusershape.c:gvusershape_open, gvusershape_find
 */
export function makeCorpusImageSizer(
  root: string, imagepath: string | undefined, readFile: ReadFile = readFileBytes,
): ImageSizer {
  const imageDict = new Map<string, PixelSize>();
  return (name) => {
    const cached = imageDict.get(name);
    if (cached !== undefined) return cached;
    const found = findImageFile(root, imagepath, name, readFile);
    if (found === null) return null;
    const size = imageSize(found.bytes, name);
    imageDict.set(name, size);
    return size;
  };
}

/** The corpus root: input paths join to it, and native runs in it (#314). */
// Code review: a relative or empty CORPUS_ROOT is resolved against cwd here but
// joined unresolved elsewhere, and "" passes ??. Revisit if CORPUS_ROOT is ever
// set to a relative path.
export function corpusRoot(): string {
  return process.env['CORPUS_ROOT'] ?? ORACLE_CORPUS_ROOT;
}

/**
 * The root graph's `imagepath`, from a silent parse (`graph_init` reads
 * `agget(g, "imagepath")`; the port does too, src/common/graph-init.ts). The
 * parse's messages are dropped: the worker's own parse reports them once. An
 * input that does not parse has none; the worker's render reports its error.
 */
// Code review: rootImagepath parses every input a second time and swallows
// parse errors; parse() global-state idempotence is unverified. Revisit if
// render output ever differs with and without the pre-parse.
export function rootImagepath(source: string | Uint8Array): string | undefined {
  const prev = agseterrf(() => {});
  try {
    return parse(source).attrs.get('imagepath');
  } catch {
    return undefined;
  } finally {
    agseterrf(prev);
  }
}

/** Register the corpus sizer for one input, before the worker renders it. */
// Code review: the corpus image sizer is registered process-wide
// (setImageSizer) and each worker handles exactly one input per process.
// Revisit if a render-one* worker is ever reused for more than one input.
export function registerCorpusImageSizer(source: string | Uint8Array): void {
  setImageSizer(makeCorpusImageSizer(corpusRoot(), rootImagepath(source)));
}

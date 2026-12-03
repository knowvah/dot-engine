// SPDX-License-Identifier: EPL-2.0
// Unit tests for corpus-image-sizer.ts. Every case builds its bytes inline:
// `npm test` never reads the graphviz checkout. Node-only dev/test infra.

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import { agseterrf, setImageSizer } from '../../src/index.js';
import { findImageSize } from '../../src/gvc/usershape.js';
import { ORACLE_CORPUS_ROOT } from './oracle-paths.mjs';
import {
  corpusRoot,
  findAttribute,
  findImageFile,
  gifSize,
  imageSize,
  jpegSize,
  makeCorpusImageSizer,
  mkDirlist,
  pngSize,
  registerCorpusImageSizer,
  rootImagepath,
  scanDouble,
  svgSize,
  svgUnitsConvert,
  type ReadFile,
} from './corpus-image-sizer.js';

// Sizes from the planning table (plans/issue-314-native-cwd-images/harness/planning.md).
const EDA_VIEWBOX_PX = { w: 425, h: 413 };
const IMAGE_JPG_PX = { w: 1058, h: 794 };
const JCR_GIF_PX = { w: 100, h: 97 };
const PNG_1879_PX = { w: 10, h: 10 };
const ZERO = { w: 0, h: 0 };
const ROOT = '/corpus';

const enc = (s: string): Uint8Array => new Uint8Array(Array.from(s, (c) => c.charCodeAt(0)));
const cat = (...parts: (Uint8Array | number[])[]): Uint8Array =>
  new Uint8Array(parts.flatMap((p) => Array.from(p)));
const msb32 = (v: number): number[] => [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff];
const msb16 = (v: number): number[] => [(v >> 8) & 0xff, v & 0xff];
const lsb16 = (v: number): number[] => [v & 0xff, (v >> 8) & 0xff];

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const png = (w: number, h: number): Uint8Array => cat(PNG_MAGIC, msb32(13), enc('IHDR'), msb32(w), msb32(h));
const gif = (w: number, h: number): Uint8Array => cat(enc('GIF89a'), lsb16(w), lsb16(h), new Array<number>(12).fill(0));
const SOI = [0xff, 0xd8];
/** A start-of-frame segment: marker, length 17, precision 8, height, width. */
const sof = (marker: number, w: number, h: number): number[] => [0xff, marker, 0, 17, 8, ...msb16(h), ...msb16(w)];
const app0 = (): number[] => [0xff, 0xe0, ...msb16(16), ...new Array<number>(14).fill(0x4a)];
const svg = (text: string): Uint8Array => enc(text);

/** A readFile over an in-memory tree; ENOENT for anything else. */
function memFs(files: Record<string, Uint8Array>): { readFile: ReadFile; asked: string[] } {
  const asked: string[] = [];
  const readFile: ReadFile = (path) => {
    asked.push(path);
    const b = files[path];
    if (b === undefined) throw Object.assign(new Error(`ENOENT: ${path}`), { code: 'ENOENT' });
    return b;
  };
  return { readFile, asked };
}

describe('png_size', () => {
  it('reads width and height msb-first at offset 16', () => {
    expect(pngSize(png(PNG_1879_PX.w, PNG_1879_PX.h))).toEqual(PNG_1879_PX);
  });

  it('leaves 0x0 when the header is truncated', () => {
    expect(pngSize(png(10, 10).subarray(0, 22))).toEqual(ZERO);
    expect(pngSize(png(10, 10).subarray(0, 18))).toEqual(ZERO);
  });

  it('leaves 0x0 when a field exceeds INT_MAX (get_int_msb_first fails)', () => {
    expect(pngSize(png(0x80000000, 10))).toEqual(ZERO);
  });
});

describe('gif_size', () => {
  it('reads width and height lsb-first at offset 6', () => {
    expect(gifSize(gif(JCR_GIF_PX.w, JCR_GIF_PX.h))).toEqual(JCR_GIF_PX);
    expect(gifSize(gif(0x1234, 0x0102))).toEqual({ w: 0x1234, h: 0x0102 });
  });

  it('leaves 0x0 when truncated', () => {
    expect(gifSize(gif(5, 6).subarray(0, 9))).toEqual(ZERO);
    expect(gifSize(gif(5, 6).subarray(0, 7))).toEqual(ZERO);
  });
});

describe('jpeg_size', () => {
  it('reads a baseline (0xc0) frame after skipping standalone markers', () => {
    const b = cat(SOI, [0xff, 0xd0, 0xff, 0x01], sof(0xc0, IMAGE_JPG_PX.w, IMAGE_JPG_PX.h));
    expect(jpegSize(b, 'a.jpg')).toEqual(IMAGE_JPG_PX);
  });

  it('reads a progressive (0xc2) frame', () => {
    expect(jpegSize(cat(SOI, sof(0xc2, 1, 1)), 'a.jpg')).toEqual({ w: 1, h: 1 });
  });

  it('skips 0xff fill bytes', () => {
    expect(jpegSize(cat(SOI, [0xff, 0xff, 0xff], sof(0xc0, 7, 9)), 'a.jpg')).toEqual({ w: 7, h: 9 });
  });

  it('skips a length-prefixed APPn segment before the frame', () => {
    expect(jpegSize(cat(SOI, app0(), sof(0xc2, 300, 200)), 'a.jpg')).toEqual({ w: 300, h: 200 });
  });

  it('leaves 0x0 when the bytes end after a marker or inside the frame', () => {
    expect(jpegSize(cat(SOI, [0xff, 0xe0]), 'a.jpg')).toEqual(ZERO);
    expect(jpegSize(cat(SOI, sof(0xc0, 7, 9).slice(0, 6)), 'a.jpg')).toEqual(ZERO);
    expect(jpegSize(cat(SOI, sof(0xc2, 7, 9).slice(0, 8)), 'a.jpg')).toEqual(ZERO);
  });

  it('throws C\'s warning text where a marker is due and the bytes end', () => {
    expect(() => jpegSize(new Uint8Array(SOI), 'x.jpg')).toThrow('Parsing of "x.jpg" failed');
    expect(() => jpegSize(cat(SOI, app0()), 'x.jpg')).toThrow('Parsing of "x.jpg" failed');
  });
});

describe('svg_units_convert', () => {
  it('converts each unit to points with C round', () => {
    expect(svgUnitsConvert(2, 'in')).toBe(144);
    expect(svgUnitsConvert(96, 'px')).toBe(72);
    expect(svgUnitsConvert(6, 'pc')).toBe(72);
    expect(svgUnitsConvert(10.4, 'pt')).toBe(10);
    expect(svgUnitsConvert(10, '"')).toBe(10);
    expect(svgUnitsConvert(2.54, 'cm')).toBe(72);
    expect(svgUnitsConvert(25.4, 'mm')).toBe(72);
    expect(svgUnitsConvert(10, 'em')).toBe(0);
  });

  it('rounds a .5 product up: 2px is round(1.5) = 2', () => {
    expect(svgUnitsConvert(2, 'px')).toBe(2);
  });
});

describe('svg_size', () => {
  const size = (text: string): { w: number; h: number } => svgSize(svg(text), 's.svg');

  it('reads width and height with units', () => {
    expect(size('<svg width="1in" height="2pc">')).toEqual({ w: 72, h: 24 });
    expect(size('<svg width="48px" height="10pt">')).toEqual({ w: 36, h: 10 });
    expect(size('<svg width="1cm" height="10mm">')).toEqual({ w: 28, h: 28 });
  });

  it('takes a unitless value as points', () => {
    expect(size('<svg width="100" height="100">')).toEqual({ w: 100, h: 100 });
  });

  it('gives 0 for an unknown unit', () => {
    expect(size('<svg width="10em" height="5">')).toEqual({ w: 0, h: 5 });
  });

  it('leaves a value that does not convert unset', () => {
    expect(size('<svg width="auto" height="5">')).toEqual({ w: 0, h: 5 });
  });

  it('truncates a fractional viewBox when it is the only size', () => {
    expect(size('<svg viewBox="0 0 425.65 413.68">')).toEqual(EDA_VIEWBOX_PX);
  });

  it('stops at the end of the viewBox line, so a later width is not read', () => {
    expect(size('<svg viewBox="10 10 10 10"\n width="300" height="200">')).toEqual({ w: 10, h: 10 });
  });

  it('fills only the missing height from viewBox', () => {
    expect(size('<svg width="30" viewBox="0 0 20 40">')).toEqual({ w: 30, h: 40 });
  });

  it('reads single-quoted values and attributes split across lines', () => {
    expect(size("<svg\n width='62pt'\n height='44pt'>")).toEqual({ w: 62, h: 44 });
  });

  it('keeps a " unit (the other quote character) as points', () => {
    expect(size(`<svg width='10"' height='4'>`)).toEqual({ w: 10, h: 4 });
  });

  it('reads key=value with white space around =, and *-width keys as width (C quirk)', () => {
    expect(size('<svg stroke-width = "3" height="4">')).toEqual({ w: 3, h: 4 });
  });

  it('cuts a line at a NUL byte, as the C string does', () => {
    expect(svgSize(cat(enc('<svg width="5"'), [0], enc(' height="6">')), 's.svg')).toEqual({ w: 5, h: 0 });
  });

  it('gives 0x0 for no size at all', () => {
    expect(size('<svg>\n<g/>\n</svg>\n')).toEqual(ZERO);
  });

  it('throws where C asserts a non-negative size', () => {
    expect(() => size('<svg width="-5" height="4">')).toThrow('svg_size asserts 0 <= w <= INT_MAX');
    expect(() => size('<svg width="4" height="inf">')).toThrow('svg_size asserts 0 <= h <= INT_MAX');
  });
});

describe('find_attribute and %lf', () => {
  it('finds the first key="value" from an offset', () => {
    expect(findAttribute('x a b="1" c=\'2\'')).toEqual({ key: 'b', value: '1', next: 9 });
    expect(findAttribute('x a b="1" c=\'2\'', 9)).toEqual({ key: 'c', value: '2', next: 15 });
  });

  it('finds nothing for an unterminated value or a key without =', () => {
    expect(findAttribute('width="10')).toBeNull();
    expect(findAttribute('width 10 height')).toBeNull();
  });

  it('starts a key at any lowercase letter: Width= matches as idth (C quirk)', () => {
    expect(findAttribute('Width="10"')).toEqual({ key: 'idth', value: '10', next: 10 });
  });

  it('parses decimal, hexadecimal, infinity and nan prefixes as strtod does', () => {
    expect(scanDouble(' 1.5e1px')).toEqual({ value: 15, rest: 'px' });
    expect(scanDouble('0x1.8p1')).toEqual({ value: 3, rest: '' });
    expect(scanDouble('0xg')).toEqual({ value: 0, rest: 'xg' });
    expect(scanDouble('-Infinity')).toEqual({ value: -Infinity, rest: '' });
    expect(Number.isNaN(scanDouble('nan(1)')!.value)).toBe(true);
    expect(scanDouble('1e')).toEqual({ value: 1, rest: 'e' });
    expect(scanDouble('px')).toBeNull();
  });
});

describe('lookup (safefile + findPath)', () => {
  it('splits imagepath as tok does: separator runs collapse after the first token', () => {
    expect(mkDirlist('a:b')).toEqual(['a', 'b']);
    expect(mkDirlist('a::b')).toEqual(['a', 'b']);
    expect(mkDirlist(':a')).toEqual(['', 'a']);
    expect(mkDirlist('a:')).toEqual(['a', '']);
    expect(mkDirlist('a')).toEqual(['a']);
  });

  it('gives null for an empty name', () => {
    const fs = memFs({});
    expect(findImageFile(ROOT, 'a', '', fs.readFile)).toBeNull();
    expect(fs.asked).toEqual([]);
  });

  it('opens an absolute name as is, imagepath or not', () => {
    const fs = memFs({ '/abs/x.png': png(1, 2) });
    expect(findImageFile(ROOT, 'a:b', '/abs/x.png', fs.readFile)?.path).toBe('/abs/x.png');
  });

  it('opens a relative name against the root when there is no imagepath', () => {
    const fs = memFs({ '/corpus/graphs/jcr.gif': gif(1, 1) });
    expect(findImageFile(ROOT, undefined, 'graphs/jcr.gif', fs.readFile)?.path).toBe('/corpus/graphs/jcr.gif');
    expect(findImageFile(ROOT, '', 'graphs/jcr.gif', fs.readFile)?.path).toBe('/corpus/graphs/jcr.gif');
  });

  it('takes the first imagepath directory that has the file', () => {
    const fs = memFs({ '/corpus/b/x.png': png(3, 4) });
    expect(findImageFile(ROOT, 'a:b', 'x.png', fs.readFile)?.path).toBe('/corpus/b/x.png');
    expect(fs.asked).toEqual(['/corpus/a/x.png', '/corpus/b/x.png']);
  });

  it('joins an empty imagepath token as "/name" (absolute), as C does', () => {
    const fs = memFs({ '/x.png': png(3, 4) });
    expect(findImageFile(ROOT, ':a', 'x.png', fs.readFile)?.path).toBe('/x.png');
  });

  it('gives null when imagepath is set and no directory has the file', () => {
    const fs = memFs({ '/corpus/x.png': png(3, 4) });
    expect(findImageFile(ROOT, 'a:b', 'x.png', fs.readFile)).toBeNull();
  });

  it('gives null when the file cannot be read (ENOENT)', () => {
    expect(findImageFile(ROOT, undefined, 'missing.png', memFs({}).readFile)).toBeNull();
  });

  it('gives null for a missing absolute name without searching the imagepath', () => {
    const fs = memFs({ '/corpus/a/abs/x.png': png(1, 1) });
    expect(findImageFile(ROOT, 'a:b', '/abs/x.png', fs.readFile)).toBeNull();
    expect(fs.asked).toEqual(['/abs/x.png']);
  });
});

describe('makeCorpusImageSizer', () => {
  it('sizes a found file by its type', () => {
    const fs = memFs({
      '/corpus/imagepath_test/imagepath_dir/image.jpg': cat(SOI, sof(0xc0, IMAGE_JPG_PX.w, IMAGE_JPG_PX.h), new Array<number>(16).fill(0)),
      '/corpus/EDA.svg': svg('<?xml version="1.0"?>\n<svg viewBox="0 0 425.65 413.68">\n</svg>\n'),
      '/corpus/1879.png': png(PNG_1879_PX.w, PNG_1879_PX.h),
    });
    expect(makeCorpusImageSizer(ROOT, 'imagepath_test/imagepath_dir/', fs.readFile)('image.jpg')).toEqual(IMAGE_JPG_PX);
    expect(makeCorpusImageSizer(ROOT, undefined, fs.readFile)('EDA.svg')).toEqual(EDA_VIEWBOX_PX);
    expect(makeCorpusImageSizer(ROOT, undefined, fs.readFile)('1879.png')).toEqual(PNG_1879_PX);
  });

  it('dispatches gif and png bytes to their readers', () => {
    expect(imageSize(gif(JCR_GIF_PX.w, JCR_GIF_PX.h), 'graphs/jcr.gif')).toEqual(JCR_GIF_PX);
    expect(imageSize(png(PNG_1879_PX.w, PNG_1879_PX.h), '1879.png')).toEqual(PNG_1879_PX);
  });

  it('gives null for a name no lookup finds', () => {
    expect(makeCorpusImageSizer(ROOT, undefined, memFs({}).readFile)('nope.png')).toBeNull();
  });

  it('reads a found file once per name, as ImageDict keeps it, and looks a miss up again', () => {
    const fs = memFs({ '/corpus/x.png': png(3, 4) });
    const sizer = makeCorpusImageSizer(ROOT, undefined, fs.readFile);
    expect(sizer('x.png')).toEqual({ w: 3, h: 4 });
    expect(sizer('x.png')).toEqual({ w: 3, h: 4 });
    expect(sizer('nope.png')).toBeNull();
    expect(sizer('nope.png')).toBeNull();
    expect(fs.asked).toEqual(['/corpus/x.png', '/corpus/nope.png', '/corpus/nope.png']);
  });

  it('throws for a type it does not read, naming the file and the type', () => {
    const bmp = cat(enc('BM'), new Array<number>(30).fill(0));
    expect(() => imageSize(bmp, 'a.bmp')).toThrow('corpus-image-sizer: a.bmp is bmp, which this sizer does not read');
    expect(() => imageSize(new Uint8Array(24), 'z')).toThrow('corpus-image-sizer: z is (lib), which this sizer does not read');
  });
});

describe('registerCorpusImageSizer', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'corpus-image-sizer-'));
  const savedRoot = process.env['CORPUS_ROOT'];
  afterEach(() => {
    setImageSizer(null);
    if (savedRoot === undefined) delete process.env['CORPUS_ROOT'];
    else process.env['CORPUS_ROOT'] = savedRoot;
  });
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));

  it('reads the root graph\'s imagepath', () => {
    expect(rootImagepath('graph G { imagepath="a:b"; n [image="x.png"] }')).toBe('a:b');
    expect(rootImagepath(enc('graph G { graph [imagepath="c"] }'))).toBe('c');
    expect(rootImagepath('graph G { n }')).toBeUndefined();
  });

  it('gives no imagepath for an input that does not parse (the render reports it)', () => {
    expect(rootImagepath('graph G { n [ }')).toBeUndefined();
  });

  it('restores the caller\'s error handler after a good and a bad parse', () => {
    const sentinel = (): number => 0;
    const before = agseterrf(sentinel);
    rootImagepath('graph G { imagepath="a" }');
    rootImagepath('graph G { n [ }');
    expect(agseterrf(before)).toBe(sentinel);
  });

  it('roots at CORPUS_ROOT when set, else at the oracle corpus', () => {
    process.env['CORPUS_ROOT'] = scratch;
    expect(corpusRoot()).toBe(scratch);
    delete process.env['CORPUS_ROOT'];
    expect(corpusRoot()).toBe(ORACLE_CORPUS_ROOT);
  });

  it('registers a global sizer rooted at CORPUS_ROOT that searches the imagepath', () => {
    mkdirSync(join(scratch, 'b'), { recursive: true });
    writeFileSync(join(scratch, 'b', 'x.png'), png(5, 6));
    process.env['CORPUS_ROOT'] = scratch;
    registerCorpusImageSizer('graph G { imagepath="a:b" n [image="x.png"] }');
    expect(findImageSize('x.png')).toEqual({ w: 5, h: 6 });
    expect(findImageSize('y.png')).toBeNull();
  });

  it('gives null from the real reader for a missing file and for a directory', () => {
    mkdirSync(join(scratch, 'dir.png'), { recursive: true });
    process.env['CORPUS_ROOT'] = scratch;
    registerCorpusImageSizer('graph G { n [image="dir.png"] }');
    expect(findImageSize('dir.png')).toBeNull();
    expect(findImageSize('absent.png')).toBeNull();
  });
});

describe('the corpus workers register the sizer (#314)', () => {
  const CORPUS_DIR = fileURLToPath(new URL('./', import.meta.url));
  const WORKER_RE = /^render-one(?:-[a-z]+)?\.ts$/;
  const CALL_RE = /^\s*registerCorpusImageSizer\(src\);/m;
  const workers = readdirSync(CORPUS_DIR).filter((f) => WORKER_RE.test(f)).sort();

  it('finds the six render-one workers', () => {
    expect(workers).toEqual([
      'render-one-dot.ts', 'render-one-json.ts', 'render-one-map.ts',
      'render-one-plain.ts', 'render-one-xdot.ts', 'render-one.ts',
    ]);
  });

  it.each(workers)('%s calls registerCorpusImageSizer on its input', (f) => {
    expect(readFileSync(join(CORPUS_DIR, f), 'utf8')).toMatch(CALL_RE);
  });
});

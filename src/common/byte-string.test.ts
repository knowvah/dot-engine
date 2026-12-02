// SPDX-License-Identifier: EPL-2.0
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  byteLength, decodeBytes, encodeBytes, escapesAsLatin1, isEscapeCode, toWellFormed,
} from './byte-string.js';

const bytes = (...b: number[]): Uint8Array => new Uint8Array(b);
const strictDecode = (b: Uint8Array): string =>
  new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(b);
const utf8 = (s: string): Uint8Array => new TextEncoder().encode(s);

/**
 * Arrays that are not well-formed UTF-8, one per reason, with the string
 * `decodeBytes` must give: one escape per byte that is in no well-formed
 * sequence, and the character for every sequence that is well-formed.
 */
const INVALID_SAMPLES: ReadonlyArray<readonly [string, Uint8Array, string]> = [
  ['overlong 2-byte NUL', bytes(0xc0, 0x80), '\uDCC0\uDC80'],
  ['lead C1', bytes(0xc1, 0xbf), '\uDCC1\uDCBF'],
  ['overlong 3-byte', bytes(0xe0, 0x80, 0x80), '\uDCE0\uDC80\uDC80'],
  ['overlong 3-byte, second byte below A0', bytes(0xe0, 0x9f, 0xbf), '\uDCE0\uDC9F\uDCBF'],
  ['overlong 4-byte', bytes(0xf0, 0x80, 0x80, 0x80), '\uDCF0\uDC80\uDC80\uDC80'],
  ['overlong 4-byte, second byte below 90', bytes(0xf0, 0x8f, 0xbf, 0xbf), '\uDCF0\uDC8F\uDCBF\uDCBF'],
  ['encoded high surrogate', bytes(0xed, 0xa0, 0x80), '\uDCED\uDCA0\uDC80'],
  ['encoded low surrogate U+DC80', bytes(0xed, 0xb2, 0x80), '\uDCED\uDCB2\uDC80'],
  ['above U+10FFFF', bytes(0xf4, 0x90, 0x80, 0x80), '\uDCF4\uDC90\uDC80\uDC80'],
  ['lead F5', bytes(0xf5, 0x80, 0x80, 0x80), '\uDCF5\uDC80\uDC80\uDC80'],
  ['lead F8', bytes(0xf8, 0x88, 0x80, 0x80), '\uDCF8\uDC88\uDC80\uDC80'],
  ['lead FF', bytes(0xff, 0xff, 0xff), '\uDCFF\uDCFF\uDCFF'],
  ['truncated 3-byte', bytes(0xe2, 0x82), '\uDCE2\uDC82'],
  ['truncated 4-byte', bytes(0xf0, 0x9f, 0x98), '\uDCF0\uDC9F\uDC98'],
  ['3-byte cut by ascii', bytes(0xe2, 0x82, 0x78), '\uDCE2\uDC82x'],
  ['4-byte cut by ascii', bytes(0xf0, 0x9f, 0x98, 0x78), '\uDCF0\uDC9F\uDC98x'],
  ['trail bytes only', bytes(0x80, 0xbf, 0x9c), '\uDC80\uDCBF\uDC9C'],
  ['valid then stray', bytes(0xc3, 0xa9, 0x80, 0x41), '\u00E9\uDC80A'],
  ['stray byte between a 3-byte and a 4-byte character',
    bytes(0xe2, 0x82, 0xac, 0x80, 0xf0, 0x9f, 0x98, 0x80), '\u20AC\uDC80\u{1F600}'],
  ['above U+10FFFF between ascii', bytes(0x61, 0xf4, 0x90, 0x80, 0x80, 0x62), 'a\uDCF4\uDC90\uDC80\uDC80b'],
  ['encoded surrogate between 3-byte characters',
    bytes(0xe2, 0x82, 0xac, 0xed, 0xa0, 0x80, 0xe2, 0x82, 0xac), '\u20AC\uDCED\uDCA0\uDC80\u20AC'],
  ['lead F5 between ascii', bytes(0x61, 0xf5, 0x62), 'a\uDCF5b'],
  ['2-byte lead at the end after a 2-byte character', bytes(0xc3, 0xa9, 0xc3), '\u00E9\uDCC3'],
  ['truncated 4-byte after a 4-byte character',
    bytes(0xf0, 0x9f, 0x98, 0x80, 0xf0, 0x9f, 0x98), '\u{1F600}\uDCF0\uDC9F\uDC98'],
  ['byte-order mark then a stray byte', bytes(0xef, 0xbb, 0xbf, 0x80), '\uFEFF\uDC80'],
  ['stray byte then a byte-order mark', bytes(0x80, 0xef, 0xbb, 0xbf, 0x61), '\uDC80\uFEFFa'],
];

/** Well-formed buffers covering every sequence length and each boundary. */
const VALID_SAMPLES: ReadonlyArray<Uint8Array> = [
  bytes(),
  utf8('plain ascii'),
  bytes(0xc2, 0x80),
  bytes(0xdf, 0xbf),
  bytes(0xe0, 0xa0, 0x80),
  bytes(0xed, 0x9f, 0xbf),
  bytes(0xee, 0x80, 0x80),
  bytes(0xef, 0xbb, 0xbf, 0x61), // a BOM is kept: C's scanner decides what it means
  bytes(0xf0, 0x90, 0x80, 0x80),
  bytes(0xf4, 0x8f, 0xbf, 0xbf),
  utf8('é€😀 mixed ÿ text\u0000end'),
];

const RANDOM_SEED = 0x207;
const RANDOM_RUNS = 4000;
const RANDOM_MAX_LENGTH = 16;
/** ASCII, every kind of trail byte, and each lead byte whose second-byte range differs. */
const RANDOM_POOL = [
  0x41, 0x7f, 0x80, 0x8f, 0x90, 0x9f, 0xa0, 0xbf, 0xc0, 0xc1, 0xc2, 0xdf,
  0xe0, 0xe1, 0xec, 0xed, 0xee, 0xef, 0xf0, 0xf1, 0xf3, 0xf4, 0xf5, 0xff,
];
const UNPAIRED_LOW = /(?<![\uD800-\uDBFF])[\uDC80-\uDCFF]/g;

/** mulberry32: `next(n)` is a repeatable integer in [0, n). */
function seededRandom(seed: number): (n: number) => number {
  let a = seed;
  return (n) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 0x100000000) * n);
  };
}

/**
 * The properties of `decodeBytes` on any buffer: the round trip is lossless,
 * each byte counts once, a well-formed buffer decodes as the strict decoder
 * does, and the characters between the escapes are the ones the WHATWG
 * decoder finds between its U+FFFD marks.
 */
function randomBufferHolds(b: Uint8Array): boolean {
  const s = decodeBytes(b);
  const back = encodeBytes(s);
  if (back.length !== b.length || back.some((x, i) => x !== b[i])) return false;
  if (byteLength(s) !== b.length) return false;
  const lenient = new TextDecoder('utf-8', { ignoreBOM: true }).decode(b);
  if (!lenient.includes('\uFFFD')) return s === lenient;
  return s.replace(UNPAIRED_LOW, '') === lenient.replaceAll('\uFFFD', '');
}

describe('decodeBytes / encodeBytes round trip', () => {
  it('returns every 1-byte array unchanged', () => {
    for (let a = 0; a < 256; a++) {
      const b = bytes(a);
      expect(encodeBytes(decodeBytes(b))).toEqual(b);
    }
  });

  it('returns every 2-byte array unchanged', () => {
    const b = new Uint8Array(2);
    let bad = 0;
    for (let a = 0; a < 256; a++) {
      for (let c = 0; c < 256; c++) {
        b[0] = a;
        b[1] = c;
        const back = encodeBytes(decodeBytes(b));
        if (back.length !== 2 || back[0] !== a || back[1] !== c) bad++;
      }
    }
    expect(bad).toBe(0);
  });

  it.each(INVALID_SAMPLES)('returns %s unchanged', (_name, b) => {
    expect(encodeBytes(decodeBytes(b))).toEqual(b);
  });

  it.each(INVALID_SAMPLES)('escapes every byte of %s that is in no well-formed sequence', (_name, b, text) => {
    const s = decodeBytes(b);
    expect(s).toBe(text);
    expect(byteLength(s)).toBe(b.length);
    expect(() => strictDecode(b)).toThrow(TypeError);
  });

  // A seeded run over short buffers drawn from the bytes that decide validity.
  it('holds for 4000 seeded random buffers of 1 to 16 bytes', () => {
    const next = seededRandom(RANDOM_SEED);
    let bad = 0;
    for (let n = 0; n < RANDOM_RUNS; n++) {
      const b = Uint8Array.from({ length: 1 + next(RANDOM_MAX_LENGTH) }, () => RANDOM_POOL[next(RANDOM_POOL.length)]!);
      if (!randomBufferHolds(b)) bad++;
    }
    expect(bad).toBe(0);
  });
});

describe('decodeBytes', () => {
  it.each(VALID_SAMPLES.map((b) => [Array.from(b).map((x) => x.toString(16)).join(' '), b] as const))(
    'equals strict TextDecoder output for the well-formed buffer [%s]',
    (_hex, b) => {
      expect(decodeBytes(b)).toBe(strictDecode(b));
    },
  );

  it('writes a naked trail byte as U+DC00 + byte', () => {
    expect(decodeBytes(bytes(0x78, 0x80, 0x79))).toBe('x\uDC80y');
    expect(decodeBytes(bytes(0xbf))).toBe('\uDCBF');
  });

  it('escapes a stray lead byte and keeps the well-formed text around it', () => {
    expect(decodeBytes(bytes(0x72, 0xd2, 0x78))).toBe('r\uDCD2x');
    expect(decodeBytes(bytes(0xff, 0xc3, 0xa9))).toBe('\uDCFFé');
  });

  it('escapes each byte of a truncated sequence separately', () => {
    expect(decodeBytes(bytes(0xe2, 0x82, 0x78))).toBe('\uDCE2\uDC82x');
    expect(decodeBytes(bytes(0xf0, 0x9f, 0x98))).toBe('\uDCF0\uDC9F\uDC98');
  });

  it('escapes the three bytes of an encoded surrogate', () => {
    expect(decodeBytes(bytes(0xed, 0xb2, 0x80))).toBe('\uDCED\uDCB2\uDC80');
  });

  it('decodes a well-formed sequence that follows an invalid lead', () => {
    expect(decodeBytes(bytes(0xe2, 0xc3, 0xa9))).toBe('\uDCE2é');
  });

  it('reads a view from its own offset and length, not the whole buffer', () => {
    const whole = bytes(0x41, 0x80, 0x42, 0xc3, 0xa9, 0x43);
    expect(decodeBytes(whole.subarray(1, 3))).toBe('\uDC80B');
    expect(decodeBytes(whole.subarray(3, 5))).toBe('é');
    // A view that cuts the 2-byte character: its lead is the view's last byte.
    expect(decodeBytes(whole.subarray(2, 4))).toBe('B\uDCC3');
  });
});

describe('decodeBytes when the strict decoder fails for another reason', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rethrows an error that is not the TypeError of ill-formed UTF-8', () => {
    vi.spyOn(TextDecoder.prototype, 'decode').mockImplementationOnce(() => {
      throw new RangeError('Invalid string length');
    });
    expect(() => decodeBytes(bytes(0x61))).toThrow(new RangeError('Invalid string length'));
  });
});

describe('encodeBytes', () => {
  it.each(VALID_SAMPLES.map(strictDecode))('equals TextEncoder for the well-formed string %j', (s) => {
    expect(encodeBytes(s)).toEqual(utf8(s));
    expect(byteLength(s)).toBe(utf8(s).length);
  });

  it('writes an escape as its one raw byte', () => {
    expect(encodeBytes('\uDC80')).toEqual(bytes(0x80));
    expect(encodeBytes('a\uDCFFé\uDC9C')).toEqual(bytes(0x61, 0xff, 0xc3, 0xa9, 0x9c));
  });

  it('writes an unpaired high surrogate as EF BF BD, as TextEncoder does', () => {
    expect(encodeBytes('a\uD800b')).toEqual(bytes(0x61, 0xef, 0xbf, 0xbd, 0x62));
    expect(encodeBytes('a\uD800b')).toEqual(utf8('a\uD800b'));
  });

  it('writes an unpaired low surrogate below U+DC80 as EF BF BD', () => {
    expect(encodeBytes('\uDC7F')).toEqual(bytes(0xef, 0xbf, 0xbd));
    expect(encodeBytes('\uDC00x')).toEqual(utf8('\uDC00x'));
  });

  it('keeps a surrogate pair whose low half is in the escape range', () => {
    const s = '💀'; // U+1F480
    expect(encodeBytes(s)).toEqual(utf8(s));
    expect(encodeBytes(`${s}\uDC80`)).toEqual(bytes(0xf0, 0x9f, 0x92, 0x80, 0x80));
  });

  it('writes a high surrogate followed by an escape-range low as the pair they are', () => {
    // U+D800 U+DC80 is the well-formed pair U+10080, never a lone half and an escape.
    expect(encodeBytes('\uD800\uDC80')).toEqual(bytes(0xf0, 0x90, 0x82, 0x80));
    expect(encodeBytes('\uD800\uDC80')).toEqual(utf8('\u{10080}'));
  });

  it('writes an unpaired high surrogate and an escape in one string each in its own way', () => {
    expect(encodeBytes('\uD800x\uDC80')).toEqual(bytes(0xef, 0xbf, 0xbd, 0x78, 0x80));
    expect(encodeBytes('\uDC80\uD800')).toEqual(bytes(0x80, 0xef, 0xbf, 0xbd));
  });
});

describe('byteLength', () => {
  it.each([
    ['', 0],
    ['abc', 3],
    ['é', 2],
    ['€', 3],
    ['😀', 4],
    ['\uDC80', 1],
    ['x\uDC80\uDCBFy', 4],
    ['a\uD800b', 5],
    ['\uDC00', 3],
    ['💀\uDC80', 5],
  ] as const)('counts %j as %d bytes', (s, n) => {
    expect(byteLength(s)).toBe(n);
    expect(encodeBytes(s).length).toBe(n);
  });
});

describe('toWellFormed', () => {
  it('returns a well-formed string unchanged', () => {
    for (const s of ['', 'abc', 'é€', '😀 and 💀', '�']) {
      expect(toWellFormed(s)).toBe(s);
    }
  });

  it('replaces every unpaired surrogate with U+FFFD', () => {
    expect(toWellFormed('a\uDC80b')).toBe('a�b');
    expect(toWellFormed('\uD800')).toBe('�');
    expect(toWellFormed('\uD800x\uDFFF')).toBe('�x�');
    expect(toWellFormed('\uDC80😀\uD83D')).toBe('�😀�');
  });

  it('replaces an unpaired surrogate beside a pair and keeps the pair', () => {
    expect(toWellFormed('\u{1F600}\uDE00')).toBe('\u{1F600}\uFFFD');
    expect(toWellFormed('\uD83D\u{1F600}')).toBe('\uFFFD\u{1F600}');
    expect(toWellFormed('\uDBFF\uDBFF\uDC00')).toBe('\uFFFD\uDBFF\uDC00');
  });

  it('copies the runs between unpaired surrogates unchanged', () => {
    expect(toWellFormed('ab\u{1F600}cd\uD800ef\u{1F480}\uDFFFgh')).toBe('ab\u{1F600}cd\uFFFDef\u{1F480}\uFFFDgh');
  });

  const native = (String.prototype as { toWellFormed?: (this: string) => string }).toWellFormed;
  it.runIf(native !== undefined)('equals the runtime\'s String.prototype.toWellFormed', () => {
    const samples = [
      '', 'abc', '\u{1F600} and \u{1F480}', 'a\uDC80b', '\uD800', '\uD800x\uDFFF', '\uDC80\u{1F600}\uD83D',
      'x\uDBFF\uDBFFy', '\u{1F600}\uDE00', '\uD83D\u{1F600}', '\uDBFF\uDBFF\uDC00', '\uDC00\uD800',
    ];
    for (const s of samples) {
      expect(toWellFormed(s)).toBe(native!.call(s));
    }
  });

  it('gives the bytes TextEncoder writes for the ill-formed string', () => {
    for (const s of ['a\uDC80b', '\uD800', 'x\uDBFF\uDBFFy', '\uDC80😀\uD83D']) {
      expect(utf8(toWellFormed(s))).toEqual(utf8(s));
      expect(encodeBytes(toWellFormed(s))).toEqual(utf8(s));
    }
  });
});

describe('escapesAsLatin1', () => {
  it('reads each escaped byte as the Latin-1 character with that value', () => {
    expect(escapesAsLatin1('\uDCB0')).toBe('°');
    expect(escapesAsLatin1('a\uDC80b\uDCFF')).toBe('a\u0080bÿ');
  });

  it('leaves a string with no escape, and a pair whose low half is in range, alone', () => {
    expect(escapesAsLatin1('é plain')).toBe('é plain');
    expect(escapesAsLatin1('💀')).toBe('💀');
  });
});

describe('isEscapeCode', () => {
  it('is true for U+DC80 to U+DCFF only', () => {
    expect([0xdc7f, 0xdc80, 0xdcff, 0xdd00, 0x80].map(isEscapeCode)).toEqual([false, true, true, false, false]);
  });
});

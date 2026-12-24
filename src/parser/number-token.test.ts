// SPDX-License-Identifier: EPL-2.0

/**
 * scan.l NUMBER: `[-]?(({DIGIT}+(\.{DIGIT}*)?)|(\.{DIGIT}+))(\.|{LETTER})?` —
 * no exponent. The optional trailing '.' or letter lets chkNum catch a number
 * run into a name (`00splines`, `1e5`) or a second dot (`1.2.3`): it warns
 * "syntax ambiguity - badly delimited number" and yyless() returns the last
 * character to the input, splitting the text into two tokens.
 *
 * Expected values are native graphviz 16.1.0 (`dot -Tplain`) on the same
 * inputs; native names the file, the port parses a string, which C's agmemread
 * path reports as "input" (ctx->InputFile == NULL).
 *
 * @see lib/cgraph/scan.l:109 (NUMBER), :135 ({NUMBER} rule), chkNum
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { encodeBytes } from '../common/byte-string.js';
import { parse, ParseError } from './index.js';

function ambiguity(text: string, line: number): string {
  return `Warning: syntax ambiguity - badly delimited number '${text}' in line ${line} of input splits into two tokens`;
}

interface Outcome {
  /** The node names, or none when the parse threw. */
  names: string[];
  /** Every warning and error, in order. */
  messages: string[];
  /** Whether the parse threw a ParseError. */
  failed: boolean;
}

/** Parse `src` and record what it printed. */
function outcome(src: string | Uint8Array): Outcome {
  const messages: string[] = [];
  const record = (m: unknown): void => void messages.push(String(m));
  vi.spyOn(console, 'warn').mockImplementation(record);
  vi.spyOn(console, 'error').mockImplementation(record);
  try {
    return { names: [...parse(src).nodes.keys()], messages, failed: false };
  } catch (err: unknown) {
    if (!(err instanceof ParseError)) throw err;
    return { names: [], messages, failed: true };
  }
}

/** Messages as the bytes native prints (agseterrf hands the escapes). */
const asBytes = (messages: string[]): number[][] => messages.map((m) => [...encodeBytes(m)]);

describe('scan.l NUMBER / chkNum', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns for each number run into a name (corpus 2784)', () => {
    const src = 'graph{00splines="ortho"0e[0=""]2[0=""height="30000000000000000"]1[0=0]6[0=0]}';
    const { names, messages } = outcome(src);
    expect(names).toEqual(['00', '0', 'e', '2', '1', '6']);
    expect(messages).toEqual([ambiguity('00s', 1), ambiguity('0e', 1)]);
  });

  it('has no exponent: 1e5 is the two atoms 1 and e5', () => {
    const { names, messages } = outcome('graph { 1e5 -- x1.2.3 ; 5. -- -7q }');
    expect(names).toEqual(['1', 'e5', 'x1', '.2', '.3', '5.', '-7', 'q']);
    expect(messages).toEqual([ambiguity('1e', 1), ambiguity('.2.', 1), ambiguity('-7q', 1)]);
  });

  it('reports the line of the number and ignores strings and comments', () => {
    const src = 'graph {\n  a [label="1e5"] // 2x\n  /* 3y */ # 4z\n  b -- 5w\n}';
    const { names, messages } = outcome(src);
    expect(names).toEqual(['a', 'b', '5', 'w']);
    expect(messages).toEqual([ambiguity('5w', 4)]);
  });

  it('counts newlines inside comments and strings, as scan.l does', () => {
    const src = 'graph {\n/* a\nb */ "x\ny" <p\nq>\n 7z }';
    const { names, messages } = outcome(src);
    expect(names.length).toBe(4);
    expect(names.slice(2)).toEqual(['7', 'z']);
    expect(messages).toEqual([ambiguity('7z', 6)]);
  });

  it('an exponent value is a syntax error, after the warning', () => {
    const { messages, failed } = outcome('graph { a [width=1e1] }');
    expect(failed).toBe(true);
    expect(messages).toEqual([
      ambiguity('1e', 1),
      "Error: syntax error in line 1 near ']'",
    ]);
  });

  it('does not warn for well-delimited numbers', () => {
    const { names, messages } = outcome('digraph { 1 -> -2 -> .5 -> 3. ; a->b }');
    expect(names).toEqual(['1', '-2', '.5', '3.', 'a', 'b']);
    expect(messages).toEqual([]);
  });

  it('lexes -- as an edge operator before a negative number', () => {
    const { names, messages } = outcome('graph { x--5 -- -.5w }');
    expect(names).toEqual(['x', '5', '-.5', 'w']);
    expect(messages).toEqual([ambiguity('-.5w', 1)]);
  });

  const latin1 = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));

  // #342: the NUMBER rule takes one LETTER byte, so yytext ends in the trailing
  // character's first byte. Native (carried 16.1.3): probes n01, n02, n04, n05
  // of plans/issue-404-scan-refstr-audit, i01 to i03 of
  // plans/issue-415-chknum-string-input.
  it.each([
    ['n01: a two-byte character', [0xc3, 0xa9], 0xc3, ']'],
    ['n02: an invalid byte, already one', [0xc0], 0xc0, ']'],
    ['n04: a four-byte character', [0xf0, 0x9f, 0x98, 0x80], 0xf0, ']'],
    ['i01: the lowest invalid byte', [0x80], 0x80, ']'],
    ['i02: the highest invalid byte', [0xff], 0xff, ']'],
    ['i03: a truncated character, two invalid bytes', [0xe2, 0x82], 0xe2, ']'],
    ['b05: a BOM after the number', [0xef, 0xbb, 0xbf], 0xef, null],
  ])('byte input: %s gives its first byte', (_name, trail, lead, near) => {
    const input = new Uint8Array([...latin1('digraph G { a [width=2'), ...trail, ...latin1('] }')]);
    const { messages, failed } = outcome(input);
    const lines = asBytes(messages);
    expect(failed).toBe(near !== null);
    expect(lines).toHaveLength(near === null ? 1 : 2);
    const [before, after] = ambiguity('2@', 1).split('@') as [string, string];
    expect(lines[0]).toEqual([...latin1(before), lead, ...latin1(after)]);
    if (near !== null) expect(lines[1]).toEqual(latin1(`Error: syntax error in line 1 near '${near}'`));
  });

  it('n05: byte input, after a dot, cuts the character to its first byte', () => {
    const src = encodeBytes('digraph G { a [width=2.\u00e9 height=1] }');
    const { messages, failed } = outcome(src);
    expect(failed).toBe(true);
    expect(messages).toEqual([ambiguity('2.\udcc3', 1), "Error: syntax error in line 1 near 'height'"]);
    expect(asBytes(messages)[0]).toContain(0xc3);
  });

  const nearBracket = "Error: syntax error in line 1 near ']'";

  // #415: C has one path, so a string gives the messages its UTF-8 bytes give.
  // Native (carried 16.1.3): the n, r and b probes of
  // plans/issue-404-scan-refstr-audit, the s probes of
  // plans/issue-415-chknum-string-input.
  it.each([
    ['n01: a two-byte character', '2\u00e9', '2\udcc3', [nearBracket]],
    ['s01: a three-byte character', '2\u20ac', '2\udce2', [nearBracket]],
    ['n04: an astral character', '2\u{1F600}', '2\udcf0', [nearBracket]],
    ['n05: a character after a dot', '2.\u00e9', '2.\udcc3', [nearBracket]],
    ['s02: a replacement character', '2\ufffd', '2\udcef', [nearBracket]],
    ['s06: the lowest lead byte', '2\u0080', '2\udcc2', [nearBracket]],
    ['s07: the highest lead byte', '2\u{10FFFF}', '2\udcf4', [nearBracket]],
    ['b05: a BOM', '2\ufeff', '2\udcef', []],
  ])('string input names the first byte of %s', (_name, value, yytext, errors) => {
    const src = `digraph G { a [width=${value}] }`;
    const fromString = outcome(src);
    expect(fromString.messages).toEqual([ambiguity(yytext, 1), ...errors]);
    expect(fromString.failed).toBe(errors.length > 0);
    expect(outcome(encodeBytes(src))).toEqual(fromString);
  });

  // U+DCC3 is what byte input makes of a lone C3: only toWellFormed tells them apart.
  it.each([
    ['high', '\ud83d'],
    ['low, in the range of the escapes', '\udcc3'],
  ])('string input reads an unpaired surrogate as U+FFFD, then names its first byte: %s', (_name, c) => {
    const { messages } = outcome(`digraph G { a [width=2${c}] }`);
    expect(messages).toEqual([ambiguity('2\udcef', 1), nearBracket]);
  });

  it('s03: string input splits the names whole and warns with the first byte', () => {
    const src = 'graph { 1\u00e9 -- 2\u{1F600} ; -.5\u00f1 }';
    const { names, messages } = outcome(src);
    expect(names).toEqual(['1', '\u00e9', '2', '\u{1F600}', '-.5', '\u00f1']);
    expect(messages).toEqual([ambiguity('1\udcc3', 1), ambiguity('2\udcf0', 1), ambiguity('-.5\udcc3', 1)]);
    expect(outcome(encodeBytes(src)).messages).toEqual(messages);
  });

  it('s04: the file a #line names stays whole', () => {
    const src = '#line 5 "f\u00e9.gv"\ngraph { 7\u00e9 }\n';
    const { messages, failed } = outcome(src);
    expect(failed).toBe(false);
    expect(messages).toEqual([ambiguity('7\udcc3', 5).replace('of input', 'of f\u00e9.gv')]);
    expect(outcome(encodeBytes(src)).messages).toEqual(messages);
  });
});

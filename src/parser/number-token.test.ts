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
import { decodeBytes, encodeBytes } from '../common/byte-string.js';
import { parse, ParseError } from './index.js';

function ambiguity(text: string, line: number): string {
  return `Warning: syntax ambiguity - badly delimited number '${text}' in line ${line} of input splits into two tokens`;
}

function parseWithWarnings(src: string): { names: string[]; warnings: unknown[] } {
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const g = parse(src);
  return { names: [...g.nodes.keys()], warnings: spy.mock.calls.map((c) => c[0]) };
}

describe('scan.l NUMBER / chkNum', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns for each number run into a name (corpus 2784)', () => {
    const src = 'graph{00splines="ortho"0e[0=""]2[0=""height="30000000000000000"]1[0=0]6[0=0]}';
    const { names, warnings } = parseWithWarnings(src);
    expect(names).toEqual(['00', '0', 'e', '2', '1', '6']);
    expect(warnings).toEqual([ambiguity('00s', 1), ambiguity('0e', 1)]);
  });

  it('has no exponent: 1e5 is the two atoms 1 and e5', () => {
    const { names, warnings } = parseWithWarnings('graph { 1e5 -- x1.2.3 ; 5. -- -7q }');
    expect(names).toEqual(['1', 'e5', 'x1', '.2', '.3', '5.', '-7', 'q']);
    expect(warnings).toEqual([ambiguity('1e', 1), ambiguity('.2.', 1), ambiguity('-7q', 1)]);
  });

  it('reports the line of the number and ignores strings and comments', () => {
    const src = 'graph {\n  a [label="1e5"] // 2x\n  /* 3y */ # 4z\n  b -- 5w\n}';
    const { names, warnings } = parseWithWarnings(src);
    expect(names).toEqual(['a', 'b', '5', 'w']);
    expect(warnings).toEqual([ambiguity('5w', 4)]);
  });

  it('counts newlines inside comments and strings, as scan.l does', () => {
    const src = 'graph {\n/* a\nb */ "x\ny" <p\nq>\n 7z }';
    const { names, warnings } = parseWithWarnings(src);
    expect(names.length).toBe(4);
    expect(names.slice(2)).toEqual(['7', 'z']);
    expect(warnings).toEqual([ambiguity('7z', 6)]);
  });

  it('an exponent value is a syntax error, after the warning', () => {
    const lines: unknown[] = [];
    vi.spyOn(console, 'warn').mockImplementation((m) => void lines.push(m));
    vi.spyOn(console, 'error').mockImplementation((m) => void lines.push(m));
    expect(() => parse('graph { a [width=1e1] }')).toThrow(ParseError);
    expect(lines).toEqual([
      ambiguity('1e', 1),
      "Error: syntax error in line 1 near ']'",
    ]);
  });

  it('does not warn for well-delimited numbers', () => {
    const { names, warnings } = parseWithWarnings('digraph { 1 -> -2 -> .5 -> 3. ; a->b }');
    expect(names).toEqual(['1', '-2', '.5', '3.', 'a', 'b']);
    expect(warnings).toEqual([]);
  });

  it('lexes -- as an edge operator before a negative number', () => {
    const { names, warnings } = parseWithWarnings('graph { x--5 -- -.5w }');
    expect(names).toEqual(['x', '5', '-.5', 'w']);
    expect(warnings).toEqual([ambiguity('-.5w', 1)]);
  });

  /** The messages of a parse that fails, as bytes (agseterrf hands the escape). */
  function messageBytes(src: string | Uint8Array): number[][] {
    const lines: string[] = [];
    vi.spyOn(console, 'warn').mockImplementation((m: string) => void lines.push(m));
    vi.spyOn(console, 'error').mockImplementation((m: string) => void lines.push(m));
    expect(() => parse(src)).toThrow(ParseError);
    return lines.map((l) => [...encodeBytes(l)]);
  }

  const latin1 = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));

  // #342: the NUMBER rule takes one LETTER byte, so yytext ends in the trailing
  // character's first byte. Native (carried 16.1.3): probes n01, n02, n04, n05
  // of plans/issue-404-scan-refstr-audit.
  it.each([
    ['n01: a two-byte character', [0xc3, 0xa9], 0xc3, ']'],
    ['n02: an invalid byte, already one', [0xc0], 0xc0, ']'],
    ['n04: a four-byte character', [0xf0, 0x9f, 0x98, 0x80], 0xf0, ']'],
    ['b05: a BOM after the number', [0xef, 0xbb, 0xbf], 0xef, null],
  ])('byte input: %s gives its first byte', (_name, trail, lead, near) => {
    const input = new Uint8Array([...latin1('digraph G { a [width=2'), ...trail, ...latin1('] }')]);
    const lines = near === null ? captureWarnings(input) : messageBytes(input);
    const [before, after] = ambiguity('2@', 1).split('@') as [string, string];
    expect(lines[0]).toEqual([...latin1(before), lead, ...latin1(after)]);
    if (near !== null) expect(lines[1]).toEqual(latin1(`Error: syntax error in line 1 near '${near}'`));
  });

  /** The warnings of a parse that succeeds, as bytes. */
  function captureWarnings(src: Uint8Array): number[][] {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    parse(src);
    return spy.mock.calls.map((c) => [...encodeBytes(c[0] as string)]);
  }

  it('n05: byte input, after a dot, cuts the character to its first byte', () => {
    const src = encodeBytes('digraph G { a [width=2.\u00e9 height=1] }');
    const lines = messageBytes(src);
    expect(decodeBytes(new Uint8Array(lines[0]!))).toBe(ambiguity('2.\udcc3', 1));
    expect(lines[1]).toEqual(latin1("Error: syntax error in line 1 near 'height'"));
  });

  it.each([
    ['a two-byte character', '\u00e9'],
    ['an astral character, both halves of its pair', '\u{1F600}'],
  ])('string input keeps the whole character (#415 waits for a ruling): %s', (_name, c) => {
    const lines: unknown[] = [];
    vi.spyOn(console, 'warn').mockImplementation((m) => void lines.push(m));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => parse(`digraph G { a [width=2${c}] }`)).toThrow(ParseError);
    expect(lines).toEqual([ambiguity(`2${c}`, 1)]);
  });
});

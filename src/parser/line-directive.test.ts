// SPDX-License-Identifier: EPL-2.0

/**
 * scan.l's `#line` directives: ppDirective's branches, storeFileName, and the
 * line and file both re-lexers print. The parse cases are probes l01, l12 and
 * l16..l18 of plans/issue-404-scan-refstr-audit: native's stderr (carried
 * 16.1.3, input on stdin) with `<stdin>` read as the port's "input" and no
 * prefix.
 *
 * @see lib/cgraph/scan.l:ppDirective, storeFileName, chkNum, aagerror
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { parse, ParseError } from './index.js';
import { LineModel, ppDirective } from './line-directive.js';
import { scanDirectives } from './scan-token.js';

describe('ppDirective', () => {
  it.each([
    ['#line N "file"', '#line 5 "foo.gv"', { line: 4, file: 'foo.gv' }],
    ['# N "file"', '# 3 "x.gv"', { line: 2, file: 'x.gv' }],
    ['a number only', '# 4', { line: 3 }],
    ['a sign', '#line +6', { line: 5 }],
    ['whitespace before the quote', '#line 2\t "a b"', { line: 1, file: 'a b' }],
    ['an empty name', '#line 3 ""', { line: 2 }],
    ['an unclosed quote', '#line 3 "unterm', { line: 2 }],
    ['text after the number', '#line 8x "f"', { line: 7 }],
    ['no space after line', '#line5 "g"', { line: 4, file: 'g' }],
    ['a CR before the end of the line', '#line 3 "f.gv"\r', { line: 2, file: 'f.gv' }],
  ])('%s', (_name, text, expected) => {
    expect(ppDirective(text)).toEqual(expected);
  });

  it.each([
    ['no number', '#line "f"'],
    ['a word', '# define x'],
    ['N = 0, its file ignored too', '#line 0 "z"'],
    ['N < 0', '# -3 "z"'],
    ['a Unicode space before N (not isspace)', '#line\u00A05'],
    ['a word glued to line', '#linefoo 5 "g"'],
    ['a sign with no digits', '#line + "g"'],
  ])('changes nothing for %s', (_name, text) => {
    expect(ppDirective(text)).toBeUndefined();
  });
});

// sscanf's %d on the carried 16.1.3 oracle (macOS libc): the value saturates
// to intmax_t, then the int keeps its low 32 bits; N <= 0 after that is
// ignored. Each case is `#line N "f"` then a badly delimited number on line 2.
describe('ppDirective: N past int range, as the oracle reads it', () => {
  it.each([
    ['99999999999', { line: 1215752190, file: 'f' }],
    ['4294967297', { line: 0, file: 'f' }],
    ['2147483647', { line: 2147483646, file: 'f' }],
    ['-4294967295', { line: 0, file: 'f' }],
  ])('#line %s', (n, expected) => {
    expect(ppDirective(`#line ${n} "f"`)).toEqual(expected);
  });

  it.each([
    '2147483648', '99999999999999999999999', '9223372036854775807',
    '9223372036854775808', '18446744073709551617', '-9223372036854775809',
  ])('#line %s is ignored', (n) => {
    expect(ppDirective(`#line ${n} "f"`)).toBeUndefined();
  });
});

describe('LineModel and scanDirectives', () => {
  it('answers an earlier offset after a later one', () => {
    const src = 'a\n#line 5 "b.gv"\nc\nd';
    const lines = new LineModel(src, scanDirectives(src));
    expect(lines.at(src.indexOf('d'))).toEqual({ line: 6, file: 'b.gv' });
    expect(lines.at(src.indexOf('a'))).toEqual({ line: 1, file: null });
    expect(lines.at(src.indexOf('c'))).toEqual({ line: 5, file: 'b.gv' });
    expect(lines.at(src.indexOf('c'))).toEqual({ line: 5, file: 'b.gv' });
  });


  it('counts every newline from the last directive and keeps the file', () => {
    const src = '#line 2 "a.gv"\n#line 7\nx\ny';
    const lines = new LineModel(src, scanDirectives(src));
    expect(lines.at(0)).toEqual({ line: 1, file: null });
    expect(lines.at(src.indexOf('#line 7'))).toEqual({ line: 2, file: 'a.gv' });
    expect(lines.at(src.indexOf('x'))).toEqual({ line: 7, file: 'a.gv' });
    expect(lines.at(src.indexOf('y'))).toEqual({ line: 8, file: 'a.gv' });
  });

  it('obeys only a # at the start of a line, outside strings and comments', () => {
    const src = 'a #line 9\n"x\n#line 4"\n/*\n#line 5 */\n  #line 6\n#line 3 "f"\n';
    expect(scanDirectives(src)).toEqual([{ at: src.lastIndexOf('#line 3'), line: 2, file: 'f' }]);
  });

  it('stops at an unterminated string', () => {
    expect(scanDirectives('"x\n#line 4\n')).toEqual([]);
  });
});

describe('#line in messages', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function messages(src: string): unknown[] {
    const out: unknown[] = [];
    vi.spyOn(console, 'warn').mockImplementation((m) => void out.push(m));
    vi.spyOn(console, 'error').mockImplementation((m) => void out.push(m));
    expect(() => parse(src)).toThrow(ParseError);
    return out;
  }

  const ambiguity = (text: string, line: number, file: string): string =>
    `Warning: syntax ambiguity - badly delimited number '${text}' in line ${line} of ${file} splits into two tokens`;

  it('l01: the file names chkNum\'s input and prefixes aagerror', () => {
    expect(messages('#line 5 "foo.gv"\ndigraph { a [width=1x] ] }')).toEqual([
      ambiguity('1x', 5, 'foo.gv'),
      "Error: foo.gv: syntax error in line 5 near ']'",
    ]);
  });

  it('l12: # N "file" prefixes aagerror', () => {
    expect(messages('# 3 "x.gv"\n\ndigraph { a ] }')).toEqual(["Error: x.gv: syntax error in line 4 near ']'"]);
  });

  it('l16: chkNum\'s line follows a directive without a file', () => {
    expect(messages('# 4\ndigraph { a [width=1x] ] }')).toEqual([
      ambiguity('1x', 4, 'input'),
      "Error: syntax error in line 4 near ']'",
    ]);
  });

  it('l17: a directive inside a body, a newline in a string after it', () => {
    expect(messages('digraph {\n#line 9 "m.gv"\n a [label="x\n" width=1x] ] }')).toEqual([
      ambiguity('1x', 10, 'm.gv'),
      "Error: m.gv: syntax error in line 10 near ']'",
    ]);
  });

  it('a CRLF directive names the file and counts its line', () => {
    expect(messages('#line 3 "f.gv"\r\ndigraph { a [w=1x] ] }\r\n')).toEqual([
      ambiguity('1x', 3, 'f.gv'),
      "Error: f.gv: syntax error in line 3 near ']'",
    ]);
  });

  it('a line number past int range prints as the oracle truncates it', () => {
    expect(messages('#line 99999999999 "f"\ndigraph { a [w=1x] ] }')).toEqual([
      ambiguity('1x', 1215752191, 'f'),
      "Error: f: syntax error in line 1215752191 near ']'",
    ]);
  });

  it('l18: the name persists past a later directive without one', () => {
    expect(messages('#line 2 "a.gv"\n#line 7\ndigraph { a ] }')).toEqual([
      "Error: a.gv: syntax error in line 7 near ']'",
    ]);
  });
});

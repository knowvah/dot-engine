// SPDX-License-Identifier: EPL-2.0

/**
 * scan.l's BOM rule (#341): `EF BB BF` is ignored only when NAME's match is
 * no longer, i.e. when no LETTER or DIGIT follows; otherwise the BOM starts a
 * NAME. The expected node names are native's (carried 16.1.3, `-Tplain`, input
 * on stdin), and the same text as a string gives the same graph.
 *
 * @see lib/cgraph/scan.l:125 ("\xEF\xBB\xBF"), :134 ({NAME}), :135 ({NUMBER})
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { encodeBytes } from '../common/byte-string.js';
import { parse, ParseError } from './index.js';
import { BYTE_ORDER_MARK, isIgnoredBom } from './scan-chars.js';
import { scanAtError } from './scan-token.js';

const BOM = BYTE_ORDER_MARK;

/** UTF-8 bytes of `s`, as a file holds them. */
const bytes = (s: string): Uint8Array => encodeBytes(s);

function nodeNames(src: string | Uint8Array): string[] {
  return [...parse(src).nodes.keys()];
}

function edgeEnds(src: string): string[] {
  return [...parse(src).edges].map((e) => `${e.tail.name}-${e.head.name}`);
}

describe('scan.l BOM rule', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['at the start, before a space', `${BOM} graph { a }`, ['a']],
    ['at the start, before a newline', `${BOM}\ngraph { a }`, ['a']],
    ['between tokens, before a space', `graph { a ${BOM} b }`, ['a', 'b']],
    ['before an edge operator', `graph { a ${BOM}-- b }`, ['a', 'b']],
    ['before a number that starts with a dot', `graph { a -- ${BOM}.5 }`, ['a', '.5']],
    ['inside a quoted string, as text', `graph { "${BOM}" }`, [BOM]],
  ])('is ignored %s', (_name, src, names) => {
    expect(nodeNames(src)).toEqual(names);
    expect(nodeNames(bytes(src))).toEqual(names);
  });

  it.each([
    ['before a letter', `graph { ${BOM}a }`, [`${BOM}a`]],
    ['before a digit', `graph { ${BOM}2 }`, [`${BOM}2`]],
    ['after a name', `graph { a${BOM} -- b }`, [`a${BOM}`, 'b']],
    ['twice', `graph { ${BOM}${BOM} }`, [`${BOM}${BOM}`]],
  ])('starts or continues a NAME %s', (_name, src, names) => {
    expect(nodeNames(src)).toEqual(names);
    expect(nodeNames(bytes(src))).toEqual(names);
  });

  it('makes the header keyword a NAME when glued to it (a syntax error)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => parse(`${BOM}graph { a }`)).toThrow(ParseError);
  });

  it('is skipped after a number: the number warns, then the BOM is ignored', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const g = parse(`graph { a [width=2${BOM}] }`);
    expect(g.nodes.get('a')!.attrs.get('width')).toBe('2');
    expect(warn.mock.calls.map((c) => c[0])).toEqual([
      `Warning: syntax ambiguity - badly delimited number '2${BOM}' in line 1 of input splits into two tokens`,
    ]);
  });

  it('starts a NAME after a number when a letter follows it', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(nodeNames(`graph { 2${BOM}x }`)).toEqual(['2', `${BOM}x`]);
  });

  it('keeps an edge between the nodes it separates', () => {
    expect(edgeEnds(`digraph { a -> b ${BOM} -> c }`)).toEqual(['a-b', 'b-c']);
  });

  it('is skipped by the aagerror re-lexer under the same rule', () => {
    expect(scanAtError(`${BOM} ]`, 0).text).toBe(']');
    expect(scanAtError(`${BOM}x ]`, 0).text).toBe(`${BOM}x`);
  });

  it("adds nothing to a parse error's expected list (the base's message)", () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const messageOf = (src: string): string => {
      try { parse(src); } catch (e) { return (e as ParseError).message; }
      return '';
    };
    expect(messageOf('digraph G 3')).toBe('Expected "#", "/*", "//", "{", or [ \\t\\r\\n] but "3" found.');
    expect(messageOf('graph { a [b ] }')).toBe('Expected "#", "/*", "//", "=", or [ \\t\\r\\n] but "]" found.');
  });

  it('isIgnoredBom: a BOM with no LETTER or DIGIT after it', () => {
    expect(isIgnoredBom(BOM, 0)).toBe(true);
    expect(isIgnoredBom(`${BOM}]`, 0)).toBe(true);
    expect(isIgnoredBom(`${BOM}_`, 0)).toBe(false);
    expect(isIgnoredBom(`${BOM}7`, 0)).toBe(false);
    expect(isIgnoredBom(`${BOM}é`, 0)).toBe(false);
    expect(isIgnoredBom('a', 0)).toBe(false);
  });
});

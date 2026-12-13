// SPDX-License-Identifier: EPL-2.0
/**
 * Attribute names in dot and xdot output (#205, #320): each goes through
 * `write_canonstr` like a value (quoted, escaped, wrapped, html in brackets),
 * and the entries sort by `strcmp` of the raw name.
 * @see lib/cgraph/write.c:write_dict, write_nondefault_attrs
 */
import { describe, expect, it } from 'vitest';
import { nativeProbe, portProbe, TEXT_FORMATS } from '../../../test/helpers/audit-320.js';
import { entryText, sortEntries, strcmp } from './dict-entry.js';

const NAME_PROBES = [
  'dot-c205-names', 'dot-c205-sub', 'dot-x18-sortnames', 'dot-x19-linelen',
  'dot-y05-htmlname', 'dot-y10-bmp', 'dot-y14-keyescape',
];

describe.each(NAME_PROBES)('%s', (id) => {
  it.each(TEXT_FORMATS)('-T%s equals native', (fmt) => {
    expect(portProbe(id, fmt).out).toBe(nativeProbe(id, fmt));
  });
});

describe('strcmp', () => {
  it('orders by code unit when no surrogate is involved', () => {
    expect(strcmp('a', 'b')).toBe(-1);
    expect(strcmp('b', 'a')).toBe(1);
    expect(strcmp('a', 'a')).toBe(0);
    expect(strcmp('a', 'a=')).toBe(-1);
  });

  it('orders a name outside the BMP after U+FFxx, as its bytes do', () => {
    // UTF-16 puts D83D before FF21; UTF-8 puts F0 after EF.
    expect(strcmp('\u{1F600}', 'Ａ')).toBeGreaterThan(0);
    expect(strcmp('Ａ', '\u{1F600}')).toBeLessThan(0);
    expect(strcmp('\u{1F600}', '\u{1F600}a')).toBeLessThan(0);
    expect(strcmp('\u{1F600}', '\u{1F600}')).toBe(0);
  });
});

describe('entries', () => {
  it('sort by name', () => {
    const names = sortEntries([{ name: 'c', value: '' }, { name: 'b c', value: '' }, { name: 'a', value: '' }]);
    expect(names.map((e) => e.name)).toEqual(['a', 'b c', 'c']);
  });

  it('keep their order when two names are equal', () => {
    const two = [{ name: 'a', value: '1' }, { name: 'a', value: '2' }];
    expect(sortEntries(two)).toEqual(two);
  });

  it('canonicalize the name and the value', () => {
    expect(entryText({ name: 'b c', value: '1' }, true)).toBe('<b c>=1');
    expect(entryText({ name: 'node', value: 'a b' })).toBe('"node"="a b"');
    expect(entryText({ name: 'x', value: '' })).toBe('x=""');
  });
});

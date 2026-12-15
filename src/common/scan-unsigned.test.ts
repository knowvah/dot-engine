// SPDX-License-Identifier: EPL-2.0
/**
 * scanfUnsigned against macOS libc's sscanf(s, "%u", &v). Every expectation
 * was measured with plans/issue-365-sortv-unsigned/harness/sscanf-u.c (macOS
 * cc, 2026-12-14): `null` where sscanf returned 0 or EOF and left `v` unset.
 * The cap rows are where glibc differs (it has no 512-character field limit);
 * the oracle is the macOS build, so they follow macOS.
 */

import { describe, it, expect } from 'vitest';
import { scanfUnsigned } from './scan-unsigned.js';

describe('scanfUnsigned (sscanf "%u", macOS libc)', () => {
  it.each([
    ['-1', 4294967295],
    ['-2', 4294967294],
    ['4294967295', 4294967295],
    ['4294967296', 0],
    ['4294967303', 7],
    ['18446744073709551615', 4294967295],
    ['18446744073709551616', 4294967295],
    ['-18446744073709551615', 1],
    ['-18446744073709551616', 4294967295],
    ['-4294967296', 0],
    [' 7', 7],
    ['+7', 7],
    ['7x', 7],
    ['1e3', 1],
    ['3.9', 3],
    ['0x10', 0],
    [' \t\n-3', 4294967293],
    [`${'0'.repeat(28)}4294967297`, 1],
    ['\v\f\r5', 5],
    [`-${'9'.repeat(26)}`, 4294967295],
  ])('reads %j as %d', (s, v) => {
    expect(scanfUnsigned(s)).toBe(v);
  });

  it.each([['x'], ['-'], ['+'], ['- 3'], ['']])('matches nothing in %j', (s) => {
    expect(scanfUnsigned(s)).toBeNull();
  });

  it('skips leading white space without counting it toward the field', () => {
    expect(scanfUnsigned(' '.repeat(600) + '5')).toBe(5);
    expect(scanfUnsigned(' '.repeat(600) + '0'.repeat(511) + '78')).toBe(7);
  });

  it('returns null (EOF) on white space alone', () => {
    expect(scanfUnsigned(' \t\n')).toBeNull();
  });

  describe('the 512-character field (Darwin vfscanf; glibc reads it all)', () => {
    it('drops a digit past 512 leading zeros', () => {
      expect(scanfUnsigned('0'.repeat(512) + '9')).toBe(0);
      expect(scanfUnsigned('0'.repeat(600) + '5')).toBe(0);
    });

    it('keeps the 512th character and drops the 513th', () => {
      expect(scanfUnsigned('0'.repeat(511) + '78')).toBe(7);
    });

    it('counts the sign toward the field', () => {
      expect(scanfUnsigned('-' + '0'.repeat(510) + '12')).toBe(4294967295);
      expect(scanfUnsigned('+' + '0'.repeat(510) + '12')).toBe(1);
    });

    it('cuts a number that straddles the limit', () => {
      expect(scanfUnsigned('0'.repeat(505) + '4294967297')).toBe(4294967);
      expect(scanfUnsigned('0'.repeat(502) + '4294967297')).toBe(1);
    });

    it('saturates a long run of non-zero digits', () => {
      expect(scanfUnsigned('1'.repeat(510) + 'x')).toBe(4294967295);
      expect(scanfUnsigned('1'.repeat(600))).toBe(4294967295);
    });
  });
});

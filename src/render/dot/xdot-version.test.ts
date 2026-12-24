// SPDX-License-Identifier: EPL-2.0
import { describe, expect, it, vi } from 'vitest';
import { captureAgerr } from '../../../test/helpers/stderr.js';
import { parse } from '../../parser/index.js';
import { render } from '../public.js';
import { LATEST_XDOT, xdotVersionOf } from './xdot-version.js';

const of = (text: string): ReturnType<typeof xdotVersionOf> => xdotVersionOf(parse(`graph { xdotversion="${text}" }`));

describe('xdotVersionOf', () => {
  it.each([
    ['1.2', null, false],
    ['1.4', null, true],
    ['1.5', 0x1f, true],
    ['1.6', 0x3f, true],
    ['1.7', 0x7f, true],
    ['1.8', null, true],
    ['v1-5', 0x1f, true],
  ])('reads the digits of %s', (text, flagMask, gradients) => {
    expect(of(text)).toEqual({ text, flagMask, gradients });
  });

  it.each(['', '1.0', '9', 'new'])('writes the latest version for "%s"', (text) => {
    expect(of(text)).toBe(LATEST_XDOT);
    expect(xdotVersionOf(parse('graph { a }'))).toBe(LATEST_XDOT);
  });

  it('warns about more digits than C can hold, and keeps those before', () => {
    const { result, stderr } = captureAgerr(() => of('123456'));
    expect(stderr).toBe('Warning: xdot version "123456" too long');
    expect(result).toEqual({ text: '123456', flagMask: null, gradients: true });
    expect(captureAgerr(() => of('65535')).stderr).toBe('');
    expect(captureAgerr(() => of('65536')).stderr).toBe('Warning: xdot version "65536" too long');
  });

  it('prints that warning by the end of the render', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    render(parse('graph { xdotversion="123456" }'), 'xdot');
    expect(warn.mock.calls).toEqual([['Warning: xdot version "123456" too long']]);
    warn.mockRestore();
  });
});

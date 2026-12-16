// SPDX-License-Identifier: EPL-2.0

/**
 * AttrMap's contract: `get` is agxget (the text), `getRaw` the stored string
 * (the refstr, for aghtmlstr), and everything else is Map's, raw.
 * @see lib/cgraph/attr.c:agxget ; lib/cgraph/refstr.c:aghtmlstr
 */

import { describe, expect, it } from 'vitest';
import { HTML_STRING_MARK } from '../common/html-string.js';
import { AttrMap } from './attr-map.js';
import { EMPTY_ATTRS, ownAttrs } from './lazy-attrs.js';

const HTML = `${HTML_STRING_MARK}<b>x</b>`;

describe('AttrMap', () => {
  it('get gives the text of an html value, getRaw the stored string', () => {
    const m = new AttrMap([['label', HTML], ['color', 'red']]);
    expect(m.get('label')).toBe('<b>x</b>');
    expect(m.getRaw('label')).toBe(HTML);
    expect(m.get('color')).toBe('red');
    expect(m.getRaw('color')).toBe('red');
  });

  it('gives undefined for a missing key, from both', () => {
    const m = new AttrMap();
    expect(m.get('label')).toBeUndefined();
    expect(m.getRaw('label')).toBeUndefined();
  });

  it('gives the empty text of an empty html value', () => {
    const m = new AttrMap([['label', HTML_STRING_MARK]]);
    expect(m.get('label')).toBe('');
    expect(m.has('label')).toBe(true);
  });

  it('iterates the stored strings', () => {
    const m = new AttrMap([['label', HTML], ['shape', 'box']]);
    expect([...m]).toEqual([['label', HTML], ['shape', 'box']]);
    expect([...m.values()]).toEqual([HTML, 'box']);
    const seen: string[] = [];
    m.forEach((v) => seen.push(v));
    expect(seen).toEqual([HTML, 'box']);
  });

  it('keeps the html flag in a copy', () => {
    const copy = new AttrMap(new AttrMap([['label', HTML]]));
    expect(copy.getRaw('label')).toBe(HTML);
    expect(copy.get('label')).toBe('<b>x</b>');
  });


  it('the shared empty map is an AttrMap, and ownAttrs makes a private one', () => {
    const o = { attrs: EMPTY_ATTRS };
    expect(o.attrs.get('x')).toBeUndefined();
    const own = ownAttrs(o);
    expect(own).toBeInstanceOf(AttrMap);
    expect(own).not.toBe(EMPTY_ATTRS);
    own.set('label', HTML);
    expect(o.attrs.get('label')).toBe('<b>x</b>');
    expect(() => EMPTY_ATTRS.set('a', 'b')).toThrow();
  });
});

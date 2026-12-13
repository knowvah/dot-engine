// SPDX-License-Identifier: EPL-2.0
/**
 * gvLayout's own `bb` on a subgraph that is laid out by itself (#320): `agxset`
 * gives the subgraph a local symbol, so the value stops being an inherited one.
 * @see lib/gvc/gvc.c:gvLayout
 * @see lib/cgraph/attr.c:agxset_
 */
import { describe, expect, it } from 'vitest';
import { localGraphAttrs } from '../model/cgraph-ops.js';
import { parse } from '../parser/index.js';
import { attrsWithoutLayoutBb, writeLayoutBb } from './layout-bb.js';

describe('writeLayoutBb', () => {
  it('makes an inherited bb a local one, and can be taken back', () => {
    const s = parse('digraph { bb="1,1,1,1"; subgraph s { a } }').subgraphs.get('s')!;
    expect(s.seededAttrs).toEqual(new Set(['bb']));
    s.info.bb = { ll: { x: 0, y: 0 }, ur: { x: 54, y: 36 } };
    writeLayoutBb(s);
    expect([...localGraphAttrs(s)]).toEqual([['bb', '0 0 54 36']]);
    expect(attrsWithoutLayoutBb(s).get('bb')).toBe('1,1,1,1');
  });
});

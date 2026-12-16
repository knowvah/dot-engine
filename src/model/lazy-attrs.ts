// SPDX-License-Identifier: EPL-2.0

/**
 * Shared empty attribute map for dot virtual nodes/edges (AD-12) and for
 * auxiliary edges (make_aux_edge, issue #145).
 *
 * C virtual nodes/edges carry no attribute record; allocating an empty `AttrMap`
 * per object cost ~372 B per virtual pair. Virtual objects start with this
 * single shared map instead; reads see an empty map, and the first write goes
 * through {@link ownAttrs}, which materialises a private `AttrMap`. A direct
 * mutation of the shared map throws rather than leaking into every virtual.
 * @see lib/dotgen/fastgr.c:virtual_node
 * @see lib/dotgen/position.c:make_aux_edge
 */

import { AttrMap } from './attr-map.js';

class SharedEmptyAttrs extends AttrMap {
  override set(key: string, _value: string): never {
    throw new Error(`attrs.set("${key}") on a shared empty map; use ownAttrs()`);
  }
  override delete(key: string): never {
    throw new Error(`attrs.delete("${key}") on a shared empty map; use ownAttrs()`);
  }
  override clear(): never {
    throw new Error('attrs.clear() on a shared empty map; use ownAttrs()');
  }
}

/** The one shared empty attribute map (read-only by construction). */
export const EMPTY_ATTRS: AttrMap = new SharedEmptyAttrs();

/**
 * Return the object's private attribute map, materialising it on first write
 * when the object still holds {@link EMPTY_ATTRS}.
 */
export function ownAttrs(o: { attrs: AttrMap }): AttrMap {
  if (o.attrs === EMPTY_ATTRS) o.attrs = new AttrMap();
  return o.attrs;
}

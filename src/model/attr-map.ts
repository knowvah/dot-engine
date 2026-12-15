// SPDX-License-Identifier: EPL-2.0

/**
 * An object's attribute values, as cgraph's attribute record holds them.
 *
 * cgraph stores each value as a refstr whose html flag only `aghtmlstr` reads;
 * `agxget` hands every other reader the string's text. The port stores the
 * flag in the string (a leading `HTML_STRING_MARK`), so `get` returns the text,
 * as `agxget` does, and `getRaw` the stored string, for the sites C asks
 * `aghtmlstr` of a value (label init, the dot and plain writers) and for
 * copies, which keep the flag as `attr.c` copies a refstr. Iteration
 * (`entries`, `values`, `forEach`, `for..of`) is the stored strings too: the
 * writers walk it and print an html value in brackets.
 *
 * @internal `Graph` is an opaque handle (docs-site/guide/types.md), so no
 * entry exports this type: a caller reads values through `readGraph`, whose
 * `AttributeView.html` carries the flag.
 * @see lib/cgraph/attr.c:agxget
 * @see lib/cgraph/refstr.c:aghtmlstr
 */

import { textOf } from '../common/html-string.js';

export class AttrMap extends Map<string, string> {
  /** The value's text, without the html mark (agxget). */
  override get(key: string): string | undefined {
    const v = super.get(key);
    return v === undefined ? undefined : textOf(v);
  }

  /**
   * The stored value, the html mark included (the refstr, for aghtmlstr). A
   * copy made from it keeps the flag, as `agstrdup`/`agstrbind` of an html
   * refstr find the html one.
   * @see lib/cgraph/refstr.c:agstrdup, agstrbind
   */
  getRaw(key: string): string | undefined {
    return super.get(key);
  }
}

